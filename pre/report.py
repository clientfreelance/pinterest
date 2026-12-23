"""Daily owner report. Reports only what the database holds."""
from . import engine, guard


def daily(con, synthetic_ok=False):
    ranked = engine.rank(con, synthetic_ok)
    lines = [f"# Daily report {guard.today()}", ""]
    if synthetic_ok:
        lines += ["**SYNTHETIC SANDBOX DATA. None of this is real.**", ""]
    lines += [f"Mode: {guard.get(con, 'mode', 'research')}. "
              f"Emergency stop: {'ON' if guard.stopped(con) else 'off'}. "
              f"API spend today: ${guard.spent(con, guard.today()):.2f}.",
              "Revenue tracking is not built yet, so no traffic or revenue figures are reported.", "",
              "## Ranking", "",
              "| Opportunity | Score (min-max) | Evidence items | Status |", "|---|---|---|---|"]
    for r in ranked:
        status = "passes gate" if not r["blockers"] else f"blocked ({len(r['blockers'])})"
        lines.append(f"| {r['name']} | {r['score']['low']:.0f}-{r['score']['high']:.0f} "
                     f"| {r['evidence']} | {status} |")
    lines += ["", "## Blockers", ""]
    for r in ranked:
        if r["blockers"]:
            lines.append(f"- **{r['name']}**: " + "; ".join(r["blockers"]))
    dead = con.execute("SELECT kind,last_error FROM jobs WHERE status='dead'").fetchall()
    if dead:
        lines += ["", "## Problems", ""] + [f"- {j['kind']}: {j['last_error']}" for j in dead]
    return "\n".join(lines) + "\n"
