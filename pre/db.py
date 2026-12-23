"""SQLite persistence. Schema changes are appended to MIGRATIONS, never edited."""
import sqlite3
from datetime import datetime, timezone

MIGRATIONS = [
    """
    CREATE TABLE opportunities(
        id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
        state TEXT NOT NULL DEFAULT 'DISCOVERED', ratings TEXT NOT NULL DEFAULT '{}',
        risks TEXT NOT NULL DEFAULT '[]', economics TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL);
    CREATE TABLE evidence(
        id INTEGER PRIMARY KEY, opportunity_id INTEGER REFERENCES opportunities(id),
        ref TEXT, topic TEXT NOT NULL, claim TEXT NOT NULL, url TEXT NOT NULL,
        source_type TEXT NOT NULL, confidence REAL NOT NULL, retrieved_on TEXT NOT NULL,
        UNIQUE(opportunity_id, url, claim));
    CREATE TABLE transitions(
        id INTEGER PRIMARY KEY, entity TEXT NOT NULL, entity_id INTEGER NOT NULL,
        from_state TEXT, to_state TEXT NOT NULL, reason TEXT NOT NULL, at TEXT NOT NULL);
    CREATE TABLE decisions(id INTEGER PRIMARY KEY, body TEXT NOT NULL, at TEXT NOT NULL);
    CREATE TABLE jobs(
        id INTEGER PRIMARY KEY, kind TEXT NOT NULL, payload TEXT NOT NULL,
        idempotency_key TEXT UNIQUE NOT NULL, status TEXT NOT NULL DEFAULT 'queued',
        attempts INTEGER NOT NULL DEFAULT 0, run_after REAL NOT NULL, lease_until REAL,
        last_error TEXT);
    CREATE TABLE spend(
        id INTEGER PRIMARY KEY, day TEXT NOT NULL, usd REAL NOT NULL, detail TEXT NOT NULL);
    CREATE TABLE settings(key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE audit(id INTEGER PRIMARY KEY, actor TEXT, action TEXT, detail TEXT, at TEXT);
    """,
]


def now():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def connect(path="pre.db"):
    con = sqlite3.connect(path, timeout=30, isolation_level=None)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys=ON")
    con.execute("PRAGMA journal_mode=WAL")
    version = con.execute("PRAGMA user_version").fetchone()[0]
    for number, sql in enumerate(MIGRATIONS[version:], start=version + 1):
        con.executescript(f"BEGIN; {sql}; PRAGMA user_version={number}; COMMIT;")
    return con


def audit(con, actor, action, detail=""):
    con.execute("INSERT INTO audit(actor,action,detail,at) VALUES(?,?,?,?)",
                (actor, action, detail, now()))
