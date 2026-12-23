"""Permission modes, emergency stop and budgets. Defaults: research mode, zero spend."""
from datetime import datetime, timezone

from .db import audit

MODES = ("research", "supervised", "autonomous")
# Only the owner does these; no mode or approval flag lets an agent run them.
OWNER_ONLY = {"accept_agreement", "identity_verification", "payment_setup", "buy_domain",
              "start_subscription", "raise_budget", "paid_ads", "open_account", "grant_oauth"}
EXTERNAL = {"publish_pin", "deploy_site", "submit_application"}


class Blocked(Exception):
    pass


def get(con, key, default):
    row = con.execute("SELECT value FROM settings WHERE key=?", (key,)).fetchone()
    return row["value"] if row else default


def put(con, key, value, actor="owner"):
    con.execute("INSERT INTO settings VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (key, str(value)))
    audit(con, actor, "setting", f"{key}={value}")


def stopped(con):
    return get(con, "emergency_stop", "0") == "1"


def authorize(con, action, approved=False):
    if stopped(con):
        raise Blocked("emergency stop is active")
    if action in OWNER_ONLY:
        raise Blocked(f"{action} must be done by the owner")
    mode = get(con, "mode", "research")
    if action in EXTERNAL:
        if mode == "research":
            raise Blocked(f"{action} is not allowed in research mode")
        if mode == "supervised" and not approved:
            raise Blocked(f"{action} needs owner approval")


def today():
    return datetime.now(timezone.utc).date().isoformat()


def spent(con, prefix):
    return con.execute("SELECT COALESCE(SUM(usd),0) FROM spend WHERE day LIKE ?",
                       (prefix + "%",)).fetchone()[0]


def require_budget(con, estimate_usd):
    if stopped(con):
        raise Blocked("emergency stop is active")
    day = today()
    for label, prefix in (("daily", day), ("monthly", day[:7])):
        limit = float(get(con, f"budget_{label}_usd", "0"))
        if spent(con, prefix) + estimate_usd > limit:
            raise Blocked(f"{label} budget ${limit:.2f} would be exceeded")


def record_spend(con, usd, detail):
    con.execute("INSERT INTO spend(day,usd,detail) VALUES(?,?,?)", (today(), usd, detail))
