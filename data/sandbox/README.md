# Translation sandbox (Urbano edition)

Proposed corrections to the English of `data/book_data.json` live here until they are checked.
Nothing in this folder changes the edition until `python3 tools/sandbox.py apply` writes the
approved proposals, in a pull request that Daniel merges.

## Files
- `queue.json`: the items the local triage worker set aside (FLAG, LONG, UNPARSED), each with its
  Spanish, English, page and the model's reason. Rebuilt on the Mac with `python3 tools/sandbox.py queue`
  (it reads the worker's local `triage_state.json`) and committed, so Claude and Gemini can read it.
- `proposals/<KEY>.json`: one file per item, e.g. `proposals/INTRO_21.json`. It holds the Spanish,
  the English the proposal was written against (and its hash), the proposed English, the reason,
  what it was checked against, who proposed and approved it, and its status:
  `proposed` → `approved` or `rejected` → `applied`.

## Who does what
1. **Local model (colibri):** flags only. A FLAG is a lead, an OK is weak evidence.
2. **Gemini (agy) or Claude:** reads the item in `queue.json`, checks it against the 1926 text, and
   writes a proposal (`propose`), or records that the English is right (`propose --verdict keep`).
   Gaps in the Spanish itself (a missing or truncated note) need the scan, not a guess.
3. **Claude:** reviews each proposal (`show` gives a word-level diff) and approves or rejects it.
4. **`apply`:** writes approved proposals into `book_data.json`, skipping any whose English has
   changed since, then runs `scan_recertify.py`. Commit the result with the proposals in one pull request.

## Commands
```
python3 tools/sandbox.py queue
python3 tools/sandbox.py propose INTRO:21 --en-file new.txt --note "note 13 restored from the scan" --by claude --checked "1926 scan p. xvi"
python3 tools/sandbox.py propose INTRO:31 --en-file en.txt --es-file es.txt ...   # when the Spanish itself is damaged (from the scan)
python3 tools/sandbox.py show INTRO:21
python3 tools/sandbox.py approve INTRO:21 --by claude
python3 tools/sandbox.py list
python3 tools/sandbox.py apply --dry-run
python3 tools/sandbox.py apply
```
