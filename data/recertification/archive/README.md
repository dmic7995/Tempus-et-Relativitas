# Recertification archive

Finished and retired material from the local colibri worker, kept for the record. Nothing here is
read by the worker or changes the edition. Live work stays outside: the current run in
`data/recertification/runs/`, verdicts in `triage_state.json`, the rate log in `rate_log.jsonl`.

## Categories

### `runs/` — finished worker runs
One folder per run, moved here by `python3 tools/worker_runs.py archive ID`:

| File | What it holds |
|---|---|
| `summary.json` | counts, dates, model time (and repeated calls), the items set aside — **the only file committed to GitHub** |
| `run.json` | the run's items in order, start and finish |
| `state.json` | the verdicts of the run's items at archive time |
| `rate_log.jsonl` | the run's model calls, one JSON line each |
| `progress.json`, `control.json`, `plan.json` | the worker's progress, settings and queue at archive time |
| `chunks/` | the run's result chunks |
| `code/` | the worker code that produced the run |

| Run | Dates | Items | Result |
|---|---|---|---|
| `2026-12-03-triage-584` | 3–5 Dec 2026 | 584 paragraphs (minor and clean sections) | 539 OK, 19 FLAG, 26 LONG; 65.1 model hours, 23.3 of them repeated calls (up to three workers at once on 4 Dec) |

### `code/` — retired code
One folder per retired version, named by the date it was retired, with a README on what it did,
why it was retired and what replaced it. Kept here, not in `tools/`, so nothing runs it by accident.

| Folder | Retired | Replaced by |
|---|---|---|
| `2026-12-03-read-write-worker/` | 3 Dec 2026 | the read-only triage worker (`tools/coli_background_worker.py`, PRs #16–#17) |
