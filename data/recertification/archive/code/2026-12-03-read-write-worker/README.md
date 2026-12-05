# Retired: the read-write colibri worker (to 3 December 2026)

`coli_background_worker.py` here is the first local worker, kept on Daniel's Mac as
`tools/coli_background_worker.replaced-2026-12-03.py` until it was archived on 5 December 2026.
It was never committed before, so this is its only copy in the repository.

## What it did
For each paragraph of `data/book_data.json` not yet marked `recertified_by`, it:
1. started the Inkling-2-Mini model server itself, killing any `openai_server|qwen36|qwen38|inkling` process first;
2. marked the item `claimed_by: coli-local` and saved `book_data.json`;
3. asked the model to return a "verified/refined" English text (up to 900 tokens) and **wrote it over the
   item's `en`**, with `recertified_by` and `recertified_at`;
4. every few items (`commit_every_n`), committed `book_data.json` (and `docs/data/book_data.json`) to the branch
   `local/coli-worker`, pulled with rebase and pushed.

## Why it was retired
The audit of 3 December 2026 found that it let an unverified 2-bit model rewrite the edition's English and push it,
with no check against the 1926 text or `scan_recertify.py`; that it ran git and killed model servers on its own;
and that at roughly 5–10 minutes per paragraph a full rewrite would take weeks. Daniel approved pausing it and
rebuilding it as a read-only triage worker.

## What replaced it
`tools/coli_background_worker.py` (PRs #16 and #17, later #45): it only asks OK/FLAG per paragraph, never writes
`book_data.json`, never runs git and never starts or kills servers. Corrections go through the translation sandbox
(`tools/sandbox.py`) and Claude's check.

Do not run this file: it would overwrite translations in `data/book_data.json`.
