import json
import pathlib
import types
import unittest

from pre import db, engine, guard, jobs, profit, report, researcher, scoring, states

ROOT = pathlib.Path(__file__).resolve().parent.parent


def load(con, name):
    for candidate in json.loads((ROOT / name).read_text())["candidates"]:
        engine.upsert(con, candidate)


class Base(unittest.TestCase):
    def setUp(self):
        self.con = db.connect(":memory:")


class Selection(Base):
    def test_sandbox_end_to_end(self):
        load(self.con, "data/sandbox.json")
        load(self.con, "data/sandbox.json")  # idempotent
        self.assertEqual(self.con.execute("SELECT COUNT(*) FROM evidence").fetchone()[0], 6)
        self.assertEqual(engine.select(self.con, synthetic_ok=True)["name"], "SYNTHETIC niche A")
        self.assertIn("SYNTHETIC SANDBOX DATA", report.daily(self.con, synthetic_ok=True))

    def test_synthetic_never_counts_in_production(self):
        load(self.con, "data/sandbox.json")
        self.assertIsNone(engine.select(self.con))

    def test_unverified_seed_research_selects_nothing(self):
        for path in (ROOT / "data/research").glob("*.json"):
            load(self.con, path.relative_to(ROOT))
        self.assertIsNone(engine.select(self.con))


class Rules(Base):
    def test_rating_without_evidence_is_unknown(self):
        result = scoring.score({"demand": {"value": 10, "evidence": ["nope"]}}, [], [])
        self.assertEqual((result["low"], result["high"], result["complete"]), (0, 100, False))

    def test_profit_formula(self):
        out = profit.project(dict(impressions=100000, outbound_ctr=0.01, merchant_ctr=0.5,
                                  conversion_rate=0.02, commission_usd=10, reversal_rate=0,
                                  fee_rate=0, content_cost_usd=40, infra_cost_usd=10))
        self.assertAlmostEqual(out["gross_usd"], 100)
        self.assertAlmostEqual(out["net_usd"], 50)
        self.assertAlmostEqual(out["breakeven_impressions"], 50000)

    def test_invalid_transition(self):
        oid = engine.upsert(self.con, {"name": "x"})
        with self.assertRaises(states.InvalidTransition):
            states.move_opportunity(self.con, oid, "ACTIVE", "skip")

    def test_permissions(self):
        with self.assertRaises(guard.Blocked):
            guard.authorize(self.con, "publish_pin")
        guard.put(self.con, "mode", "autonomous")
        guard.authorize(self.con, "publish_pin")
        with self.assertRaises(guard.Blocked):
            guard.authorize(self.con, "buy_domain", approved=True)

    def test_budget_defaults_to_zero(self):
        with self.assertRaises(guard.Blocked):
            guard.require_budget(self.con, 0.01)


class Queue(Base):
    def test_retry_dead_and_duplicate(self):
        self.assertTrue(jobs.enqueue(self.con, "boom", {}, "k", run_after=0))
        self.assertFalse(jobs.enqueue(self.con, "boom", {}, "k", run_after=0))
        results = [jobs.run_one(self.con, {"boom": lambda c, p: 1 / 0}, at=10**6 * n)
                   for n in range(1, jobs.MAX_ATTEMPTS + 2)]
        self.assertEqual(results, ["queued"] * 4 + ["dead", None])

    def test_crashed_worker_is_recovered(self):
        jobs.enqueue(self.con, "ok", {}, "k", run_after=0)
        jobs.claim(self.con, at=100)  # worker dies here
        self.assertIsNone(jobs.run_one(self.con, {}, at=101))
        self.assertEqual(jobs.run_one(self.con, {"ok": lambda c, p: None}, at=10**6), "done")

    def test_emergency_stop(self):
        jobs.enqueue(self.con, "ok", {}, "k", run_after=0)
        guard.put(self.con, "emergency_stop", 1)
        self.assertIsNone(jobs.run_one(self.con, {}))


class FakeStream:
    def __init__(self, response):
        self.response = response

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False

    def get_final_message(self):
        return self.response


def fake_client(*responses):
    queue = list(responses)
    ns = types.SimpleNamespace
    return ns(beta=ns(messages=ns(stream=lambda **kw: FakeStream(queue.pop(0)))))


def reply(*content):
    ns = types.SimpleNamespace
    usage = ns(input_tokens=1000, output_tokens=1000, cache_read_input_tokens=None,
               cache_creation_input_tokens=None, server_tool_use=ns(web_search_requests=2))
    return ns(content=list(content), stop_reason="end_turn", usage=usage)


class Researcher(Base):
    def test_rejects_invented_urls_and_records_spend(self):
        ns = types.SimpleNamespace
        guard.put(self.con, "budget_daily_usd", 5)
        guard.put(self.con, "budget_monthly_usd", 5)
        found = ns(type="web_search_tool_result", content=[ns(url="https://real.example/a")])
        data = {"candidates": [{"name": "n", "evidence": [
            {"topic": "demand", "claim": "c", "url": "https://real.example/a"},
            {"topic": "program_terms", "claim": "c", "url": "https://invented.example/b"}]}]}
        client = fake_client(reply(found, ns(type="text", text="notes")),
                             reply(ns(type="text", text=json.dumps(data))))
        self.assertEqual(researcher.research(self.con, "f", client), (1, 1))
        self.assertAlmostEqual(guard.spent(self.con, guard.today()), 2 * (0.024 + 0.02))


if __name__ == "__main__":
    unittest.main()
