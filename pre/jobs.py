"""Durable job queue: idempotent enqueue, leases, bounded retries with backoff."""
import json
import time

from .guard import Blocked, stopped

MAX_ATTEMPTS = 5
LEASE_SECONDS = 900


def enqueue(con, kind, payload, key, run_after=None):
    cur = con.execute(
        "INSERT OR IGNORE INTO jobs(kind,payload,idempotency_key,run_after) VALUES(?,?,?,?)",
        (kind, json.dumps(payload), key, time.time() if run_after is None else run_after))
    return cur.rowcount == 1


def claim(con, at=None):
    at = time.time() if at is None else at
    if stopped(con):
        return None
    con.execute("BEGIN IMMEDIATE")
    # A job whose worker died keeps its attempt count, so a crashing job cannot loop forever.
    con.execute("UPDATE jobs SET status='dead', last_error='lease expired' WHERE status='running'"
                " AND lease_until<? AND attempts>=?", (at, MAX_ATTEMPTS))
    row = con.execute(
        "SELECT * FROM jobs WHERE (status='queued' AND run_after<=?) OR (status='running' AND lease_until<?)"
        " ORDER BY run_after LIMIT 1", (at, at)).fetchone()
    if row:
        con.execute("UPDATE jobs SET status='running', attempts=attempts+1, lease_until=? WHERE id=?",
                    (at + LEASE_SECONDS, row["id"]))
    con.execute("COMMIT")
    return row


def run_one(con, handlers, at=None):
    at = time.time() if at is None else at
    job = claim(con, at)
    if not job:
        return None
    try:
        handlers[job["kind"]](con, json.loads(job["payload"]))
    except Blocked as exc:  # budget or permission: wait, and do not use up a retry
        con.execute("UPDATE jobs SET status='queued', attempts=attempts-1, run_after=?, last_error=?"
                    " WHERE id=?", (at + 3600, str(exc), job["id"]))
        return "blocked"
    except Exception as exc:
        attempts = job["attempts"] + 1
        status = "dead" if attempts >= MAX_ATTEMPTS else "queued"
        con.execute("UPDATE jobs SET status=?, run_after=?, last_error=? WHERE id=?",
                    (status, at + 60 * 2 ** attempts, repr(exc)[:500], job["id"]))
        return status
    con.execute("UPDATE jobs SET status='done', last_error=NULL WHERE id=?", (job["id"],))
    return "done"
