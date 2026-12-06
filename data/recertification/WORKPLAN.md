# Urbano edition: work plan for the remaining phases

This file is shared by Claude and Gemini. It explains how to take the next phase of the Urbano edition (*Einstein y Santo Tomás*, 1926, and the three *Divus Thomas* articles, 1925–1927) from open to done. The ledger is the authority on what is open:

| File | What it holds | Who edits it |
|---|---|---|
| `data/urbano_phases.json` | Phases U0–U21, weights, % complete, runs | `status`, `claimed_by`, `branch`, `runs` by hand; every other field by the tool |
| `data/recertification/worklist.json` | Every open item, grouped by phase (section, index, page, kind, first words of the Spanish) | The tool only |
| `data/recertification/accepted_flags.json` | Flags checked by hand and found not to be defects | By hand, with a reason |
| `tools/urbano_ledger.py` | Measures the data and rewrites the two files above | — |

```
python3 tools/urbano_ledger.py               # measure, rewrite the ledger and the worklist
python3 tools/urbano_ledger.py --phase U4    # list the open items of one phase
python3 tools/urbano_ledger.py --check       # what CI runs
```

## Taking a phase

1. **Check that nobody else has it.** Look at `claimed_by` in `data/urbano_phases.json` on `main` and at the open pull requests. Take the phase named in `next_phase` unless there is a reason not to.
2. **Claim it.** Create the branch `recertify/U<n>-<section>` (Gemini) or `claude/U<n>-<section>` (Claude). In the branch's first commit, set `claimed_by` (`"claude"` or `"gemini"`) and `branch`. Open the pull request as a draft at once, so the claim is visible.
3. **One phase per pull request.** Don't touch sections that belong to another phase.

## Doing a restructure phase (U4–U15)

Follow `skills/search-identify-translate.md`, Stages 2–5, on the sections in the phase's `scope`:

0. **Start from the markers**: `data/recertification/markers/<ID>.json` lists, item by item, what to do and who does it
   (`code`: set_pg, join_word, merge_next; `agent`: restore_from_scan, extract_note, delete_junk, retranslate, check_by_eye;
   `local`: verify; `claude`: certify), in that order. Regenerate with `python3 tools/restructure_markers.py` after any change.
   Every article here has lost its first line or two under the heading; `restore_from_scan` carries the scan's text for them.
0. **Work from the 1926 scan** (`data/sources/urbano1926/README.md`). `python3 tools/urbano_scan.py check <ID>` lists
   every item whose page is wrong; `find "<words>"` gives the printed page of a passage and `render <page>` the page
   image. The paragraphing, the notes and every `pg` follow the printed page. In the restructure sections every `pg`
   is currently wrong (shifted 19–43 pages).
   **Misprints are kept, not silently corrected.** The Spanish (and any Latin, French or Greek quoted verbatim in
   the English) gives the printed reading, followed by the likely reading in brackets: `Acellerari [<i>sic</i>; prob.
   Accelerari]`, `lib. II [<i>sic</i>; prob. XI]`. The English translates the likely sense. Record each one in the
   item's `done` list (op `mark_emendation`, with the page and the printed reading). OCR errors that the page image
   shows are not in the print (e.g. `agitaran` where the page reads `agitaban`) are simply fixed.

1. **Repair the Spanish first** (Stage 2):
   - merge the orphan fragments and split sentences across page breaks;
   - rejoin split words;
   - take embedded notes out as `fn` items;
   - drop running heads and page-number junk (`SHORT_JUNK`);
   - set the correct `pg` on every item;
   - remove `[cite: N]` tags.
2. **Use the parallel text.** Most of Cap. II is a reprint of the journal articles, so the module named in the phase's `reference` holds the same passage, usually cleaner. Compare against it, and if the book text is lost or garbled, recover it from there. Two known cases:
   - Cap. II, Prologue (U15) starts in the middle of a word ("tadamente cuando escribió…"). A01 has the complete opening.
   - Divus Thomas II, B05–B14, are copies of the book pages (Cap. II, Arts. 4–6). Repair the book text first, then copy it into the modules.
3. **Translate again** wherever the English was made from the broken text (Stages 3–4). If an item is flagged `MISALIGNED_EN`, its English renders a different passage: translate that item afresh from the repaired Spanish; don't edit the old English. Latin and Greek quotations stay verbatim in both columns.
4. **Add the bracketed English** after each foreign title in the notes you touch (Stage 5).
5. **Check by hand any flag that is not a defect.** If the item is right as it stands (for example, a paragraph that really ends in a formula), add it to `accepted_flags.json`:
   ```json
   {"key": "C2A4|TRUNCATED_OR_SPLIT_ES|<first 48 characters of the Spanish>", "reason": "ends in a display formula", "by": "gemini", "date": "2026-11-29"}
   ```
   The exact key is printed by `--phase` (the section, the kind and the first words of the Spanish).

## The other phases

- **U16, hand check:** go through each flag in the minor sections. Fix it, or accept it with a reason.
- **U17, index:** give each entry of `back_matter.indice` an English field next to the Spanish one, using the same key with `_en` (`label_en`, `sub_en`, `desc_en`, `heading_en`, `title_en`). Also translate the heading of Divus Thomas I, A01.
- **U18, foreign titles:** add `[English translation]` after the first occurrence of each foreign title in the English. Never translate the title itself in place.
- **U19, U20, collation:** these are blocked until the journal pages are in the repository. Don't reconstruct journal text from memory.
- **U21, final recertification:** comes after every other phase is Done. It needs:
  - a whole scan with no open items;
  - `manifest.json` and `urbano_status.json` closed;
  - the edition PDF regenerated.

## Finishing

1. Run `python3 tools/scan_recertify.py data/book_data.json --article <ID>` for each section, then `python3 tools/urbano_ledger.py`.
2. A phase is **Done** when `--phase U<n>` lists nothing. Set its `status` to `"Done"` and its `run` to the new run number. Clear `claimed_by`, and add a line to `runs`:
   ```json
   {"run": 6, "date": "2026-11-29", "by": "Gemini", "phases": "U4", "delivered": "…"}
   ```
   If items remain, leave the status alone; the tool shows the partial %.
3. Update `data/urbano_status.json` (the section's `en_status` and `recert_status`) and `data/recertification/scan_report.json` (`python3 tools/scan_recertify.py data/book_data.json --json`).
4. Commit the data files together with `urbano_phases.json` and `worklist.json`, then mark the pull request ready. CI runs `urbano_ledger.py --check`, and it fails if a phase marked Done still has open items.

## Rules carried over

- Catholic sources before 1955 only.
- Never invent a citation, page number or Latin text. If a passage can't be recovered from the scan or the parallel text, leave the Spanish as it is, add a `note` field on the item saying what is missing, and accept the flag with that reason.
- Edit `data/book_data.json` and `data/divus_thomas.json` per section. Never re-export the whole file from another copy.
