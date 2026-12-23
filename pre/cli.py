import argparse
import json
import time
from datetime import date

from . import db, engine, guard, jobs, report, researcher

FOCUSES = (
    "underserved evergreen problems where people buy tools or software",
    "recurring-commission programs open to publishers in India",
    "upcoming seasonal purchasing opportunities with low competition",
    "digital downloads and templates with clear purchase intent",
)


def schedule(con):
    """One research job per six-hour slot; the key makes repeat calls harmless."""
    slot = int(time.time() // 21600)
    jobs.enqueue(con, "research", {"focus": FOCUSES[slot % len(FOCUSES)]}, f"research:{slot}")
    jobs.enqueue(con, "report", {}, f"report:{date.today().isoformat()}")


HANDLERS = {
    "research": lambda con, p: researcher.research(con, p["focus"]),
    "report": lambda con, p: print(report.daily(con), flush=True),
}


def main(argv=None):
    parser = argparse.ArgumentParser(prog="pre")
    parser.add_argument("--db", default="pre.db")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("import").add_argument("file")
    sub.add_parser("report").add_argument("--sandbox", action="store_true")
    sub.add_parser("select").add_argument("--sandbox", action="store_true")
    sub.add_parser("research").add_argument("focus")
    sub.add_parser("worker")
    sub.add_parser("stop")
    sub.add_parser("resume")
    sub.add_parser("mode").add_argument("value", choices=guard.MODES)
    budget = sub.add_parser("budget")
    budget.add_argument("daily", type=float)
    budget.add_argument("monthly", type=float)
    args = parser.parse_args(argv)
    con = db.connect(args.db)

    if args.cmd == "import":
        with open(args.file) as handle:
            candidates = json.load(handle)["candidates"]
        for candidate in candidates:
            engine.upsert(con, candidate)
        print(f"imported {len(candidates)} candidates")
    elif args.cmd == "report":
        print(report.daily(con, args.sandbox))
    elif args.cmd == "select":
        winner = engine.select(con, args.sandbox)
        print(winner["name"] if winner else "No candidate passes the selection gate. See: report")
    elif args.cmd == "research":
        try:
            added, rejected = researcher.research(con, args.focus)
        except guard.Blocked as exc:
            raise SystemExit(f"blocked: {exc}")
        print(f"added {added}, rejected {rejected} unsupported URLs")
    elif args.cmd == "worker":
        while True:
            if not guard.stopped(con):
                schedule(con)
            status = jobs.run_one(con, HANDLERS)
            if status:
                print(f"job {status}", flush=True)
            else:
                time.sleep(30)
    elif args.cmd in ("stop", "resume"):
        guard.put(con, "emergency_stop", int(args.cmd == "stop"))
    elif args.cmd == "mode":
        guard.put(con, "mode", args.value)
    elif args.cmd == "budget":
        guard.put(con, "budget_daily_usd", args.daily)
        guard.put(con, "budget_monthly_usd", args.monthly)


if __name__ == "__main__":
    main()
