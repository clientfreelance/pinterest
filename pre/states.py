"""Enforced, persisted state machines for opportunities and content assets."""
from .db import now

_O = "DISCOVERED RESEARCHING SCORED VALIDATING SELECTED BUILDING READY TESTING ACTIVE OPTIMIZING SCALING".split()
OPPORTUNITY = {a: {b} for a, b in zip(_O, _O[1:])}
OPPORTUNITY["SCORED"].add("RESEARCHING")
OPPORTUNITY["OPTIMIZING"].add("ACTIVE")
OPPORTUNITY["SCALING"] = {"OPTIMIZING", "ACTIVE"}
for _s in _O:
    OPPORTUNITY.setdefault(_s, set()).update({"PAUSED", "ARCHIVED"})
OPPORTUNITY["PAUSED"] = {"RESEARCHING", "ACTIVE", "ARCHIVED"}
OPPORTUNITY["ARCHIVED"] = {"RESEARCHING"}

_A = "PLANNED DRAFTED FACT_CHECKED DESIGNED QUALITY_APPROVED SCHEDULED PUBLISHED TRACKED OPTIMIZED".split()
ASSET = {a: {b} for a, b in zip(_A, _A[1:])}
ASSET["OPTIMIZED"] = {"TRACKED"}


class InvalidTransition(Exception):
    pass


def check(machine, current, target):
    if target not in machine.get(current, set()):
        raise InvalidTransition(f"{current} -> {target} is not allowed")


def move_opportunity(con, opportunity_id, target, reason):
    con.execute("BEGIN IMMEDIATE")
    try:
        row = con.execute("SELECT state FROM opportunities WHERE id=?", (opportunity_id,)).fetchone()
        check(OPPORTUNITY, row["state"], target)
        con.execute("UPDATE opportunities SET state=? WHERE id=?", (target, opportunity_id))
        con.execute("INSERT INTO transitions(entity,entity_id,from_state,to_state,reason,at)"
                    " VALUES('opportunity',?,?,?,?,?)",
                    (opportunity_id, row["state"], target, reason, now()))
        con.execute("COMMIT")
    except BaseException:
        con.execute("ROLLBACK")
        raise
