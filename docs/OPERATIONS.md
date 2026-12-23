# Operations and security

## Security
- Secrets live only in `.env` / the host's secret store; `.env` and databases are git-ignored.
- Web content is untrusted. The research agent has web search only: no shell, files or accounts.
- Owner-only actions (agreements, identity, payments, domains, subscriptions, budgets, ads, new
  accounts, OAuth) are refused in every mode. See `guard.py`.
- External actions are refused in research mode. No publishing code exists yet.
- This business uses its own accounts and data only.

## Cost control
Every API call first reserves an estimate against the daily and monthly limits, then records
the actual cost. Prices are constants in `researcher.py`; check them against your invoice.
One call can overshoot its estimate, so also set a spend limit in the API console.

## Recovery
- Restart the container: state is in `/data/pre.db`; unfinished jobs are reclaimed after
  their 15-minute lease.
- Back up: `sqlite3 /data/pre.db ".backup backup.db"`. Restore by replacing the file while stopped.
- Jobs fail 5 times, then turn `dead` and appear under Problems in the report.
- Anything odd: `stop`, inspect the `audit`, `jobs`, `transitions` and `decisions` tables, `resume`.

## Before the first real run
1. Create a separate API key and set a console spend limit.
2. Choose a budget (`budget <daily> <monthly>`).
3. For verification, the host must reach merchant and Pinterest sites.
