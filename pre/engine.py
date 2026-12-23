"""Discovery import, ranking and the selection gate."""
import json
import re

from . import profit, scoring, states
from .db import now

SOURCE_TYPES = {"official", "third_party", "search_summary", "synthetic"}
# Claims that must rest on the merchant's or network's own documentation.
REQUIRED_OFFICIAL = ("program_terms", "payout_eligibility_india")
MIN_SCORE = 60


def slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def upsert(con, candidate):
    """Idempotent. Evidence ratings refer to the candidate's own evidence 'ref' strings."""
    slug = slugify(candidate["name"])
    con.execute("INSERT OR IGNORE INTO opportunities(slug,name,created_at) VALUES(?,?,?)",
                (slug, candidate["name"], now()))
    oid = con.execute("SELECT id FROM opportunities WHERE slug=?", (slug,)).fetchone()["id"]
    for item in candidate.get("evidence", []):
        if item["source_type"] not in SOURCE_TYPES:
            raise ValueError(f"bad source_type {item['source_type']}")
        if not 0 <= item["confidence"] <= 1:
            raise ValueError("confidence must be 0-1")
        con.execute("INSERT OR IGNORE INTO evidence(opportunity_id,ref,topic,claim,url,source_type,"
                    "confidence,retrieved_on) VALUES(?,?,?,?,?,?,?,?)",
                    (oid, item.get("ref"), item["topic"], item["claim"], item["url"],
                     item["source_type"], item["confidence"], item["retrieved_on"]))
    for field, empty in (("ratings", {}), ("risks", []), ("economics", {})):
        if field in candidate:
            con.execute(f"UPDATE opportunities SET {field}=? WHERE id=?",
                        (json.dumps(candidate[field] or empty), oid))
    return oid


def evaluate(con, row, synthetic_ok=False):
    evidence = con.execute("SELECT * FROM evidence WHERE opportunity_id=?", (row["id"],)).fetchall()
    usable = [e for e in evidence if synthetic_ok or e["source_type"] != "synthetic"]
    ratings = json.loads(row["ratings"])
    risks = set(json.loads(row["risks"]))
    economics = json.loads(row["economics"])
    official = {e["topic"] for e in usable
                if e["source_type"] == "official" or (synthetic_ok and e["source_type"] == "synthetic")}
    if "program_terms" not in official:
        risks.add("unverified_program")
    result = scoring.score(ratings, risks, [e["ref"] for e in usable if e["ref"]])

    blockers = []
    if not result["complete"]:
        missing = [k for k, v in result["breakdown"].items() if v is None]
        blockers.append("no evidence-backed rating for: " + ", ".join(missing))
    for topic in REQUIRED_OFFICIAL:
        if topic not in official:
            blockers.append(f"{topic} not verified from an official source")
    if result["low"] < MIN_SCORE:
        blockers.append(f"guaranteed score {result['low']:.0f} is below {MIN_SCORE}")
    money = None
    if profit.complete(economics):
        money = {"scenarios": profit.scenarios(economics), "sensitivity": profit.sensitivity(economics)}
        if money["scenarios"]["base"]["net_usd"] <= 0:
            blockers.append("base scenario is not profitable")
        fragile = [k for k, v in money["sensitivity"].items() if v <= 0]
        if fragile:
            blockers.append("unprofitable if this assumption is 50% worse: " + ", ".join(fragile))
    else:
        blockers.append("unit economics not defined")
    return {"id": row["id"], "name": row["name"], "state": row["state"], "evidence": len(usable),
            "score": result, "economics": money, "blockers": blockers}


def rank(con, synthetic_ok=False):
    rows = con.execute("SELECT * FROM opportunities").fetchall()
    results = [evaluate(con, r, synthetic_ok) for r in rows]
    return sorted(results, key=lambda r: (not r["blockers"], r["score"]["low"], r["score"]["high"]),
                  reverse=True)


def select(con, synthetic_ok=False):
    """Pick the best unblocked candidate and log the decision; None if nothing qualifies."""
    ranked = rank(con, synthetic_ok)
    winner = next((r for r in ranked if not r["blockers"]), None)
    if winner and winner["state"] != "SELECTED":
        for target in ("RESEARCHING", "SCORED", "VALIDATING", "SELECTED"):
            current = con.execute("SELECT state FROM opportunities WHERE id=?",
                                  (winner["id"],)).fetchone()["state"]
            if target in states.OPPORTUNITY[current]:
                states.move_opportunity(con, winner["id"], target, "selection gate")
        winner["state"] = "SELECTED"
    decision = {
        "objective": "choose the launch opportunity",
        "alternatives": [r["name"] for r in ranked],
        "evidence": winner["evidence"] if winner else 0,
        "expected_benefit": winner["economics"]["scenarios"]["base"]["net_usd"] if winner else None,
        "estimated_cost": 0,
        "risk": winner["score"]["penalty"] if winner else "no candidate passed the gate",
        "confidence": "synthetic" if synthetic_ok else ("evidence-gated" if winner else "insufficient"),
        "action": f"select {winner['name']}" if winner else "keep researching",
        "success_criteria": "positive net profit from confirmed commissions",
        "reassess_after_days": 7,
    }
    con.execute("INSERT INTO decisions(body,at) VALUES(?,?)", (json.dumps(decision), now()))
    return winner
