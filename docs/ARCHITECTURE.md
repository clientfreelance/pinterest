# Architecture

## Stack decision

| Option in the brief | Decision for now | Revisit when |
|---|---|---|
| LangGraph | Not used. The loop is a few fixed stages with code-enforced gates. | Agents need branching multi-step plans |
| Temporal / n8n | Not used. SQLite job queue with leases, retries and idempotency keys. | More than one worker host |
| PostgreSQL / Supabase | SQLite (WAL), versioned migrations. | A dashboard or second host writes concurrently |
| Redis | Not used; the jobs table is the queue. | Queue throughput matters |
| Next.js dashboard | Not built. CLI report only. | There is live data worth showing |
| Claude API | Used for the research agent, with server-side web search. | |

Python standard library plus the `anthropic` SDK. One container on an always-on host.

## Flow

    scheduler -> jobs -> research agent -> evidence -> scoring -> selection gate -> decision log

The model proposes; code decides:

- A URL the search did not return is discarded.
- Model findings are stored as `search_summary` and carry no ratings.
- A rating without evidence is unknown, so scores are a min-max range.
- Selection needs every dimension rated, program terms and India payout eligibility from
  official sources, a profitable base case that survives each driver being 50% worse, and a
  guaranteed score of 60.

So the research agent alone can never select a niche. Verification (reading official terms,
rating dimensions, entering assumptions) is a separate step, currently done by importing a
reviewed JSON file. An agent for that step is next.

## The 19 agents

| Agents | State |
|---|---|
| 2 Discovery, 3 Market intelligence | One research agent |
| 4 Scoring | `scoring.py`, `engine.py` |
| 17 Revenue formulas | `profit.py` (projections only) |
| 19 Reliability | `jobs.py`, `guard.py` (partial) |
| 1 CEO | Selection gate and decision log only |
| 5-16, 18 | Not built |

Separate agents get added where they need separate tools or permissions, not one per title.

## Roadmap

1. (done) Evidence store, scoring, gate, queue, budget, research agent.
2. Verification agent with web fetch of official terms; unit-economics assumptions; 30+ candidates.
3. Outcome-based weight updates need real outcomes, so they come after 6.
4. Brand, website, content and compliance pipeline for the selected niche.
5. Pinterest publishing through the official API (needs the owner's app approval).
6. Analytics, revenue reconciliation, experiments, dashboard.
