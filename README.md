# Pinterest Revenue Engine (PRE)

An independent, evidence-gated system for finding and validating Pinterest-driven businesses.

**Status: increment 1 of the brief.** Opportunity discovery and validation only. It does not
publish, build websites or track revenue yet. No niche is selected, and no money has been earned.

## Run

    python3 -m unittest                 # tests use synthetic data and a fake API client
    python3 -m pre.cli import data/research/2026-12-23-seed.json
    python3 -m pre.cli report
    python3 -m pre.cli select           # picks a niche only if one passes the gate

Sandbox (synthetic data, keep it in its own database):

    python3 -m pre.cli --db sandbox.db import data/sandbox.json
    python3 -m pre.cli --db sandbox.db select --sandbox

## Always-on research

    pip install -r requirements.txt
    cp .env.example .env                # add the API key
    docker compose up -d --build
    docker compose exec worker python -m pre.cli --db /data/pre.db budget 2 30

The budget starts at $0, so nothing is spent until you run the last command (USD per day, per month).

## Control

    python -m pre.cli --db /data/pre.db stop      # emergency stop
    python -m pre.cli --db /data/pre.db resume
    python -m pre.cli --db /data/pre.db mode research|supervised|autonomous

See `docs/ARCHITECTURE.md` and `docs/OPERATIONS.md`.
