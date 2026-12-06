# Urbano (1926) Coordinated Translation & Restoration Plan

Generated from repository files (`data/sandbox/restructure/`, `data/urbano_phases.json`, `data/sources/urbano1926/audit.json` as of `2026-12-06T17:35:26Z`, and `data/sandbox/proposals/`). Machine-readable source: `data/recertification/translation_plan.json`.

## Roles (never do another role's step)

- **agy / Gemini:** repairs and translates drafts against the 1926 scan; restores missing printed text.
- **Local Colibri worker** (runs independently; never start, stop, or kill it): verifies every finished draft item automatically and writes `data/sandbox/restructure/verify/<SID>.json`.
- **Claude:** checks each verified draft against the page images, certifies it, and builds the apply step into `data/book_data.json`.
- **Daniel:** approves and merges.

## Stages (forward only)

`code_done` -> `agent_done` (Gemini) -> `verified` (Colibri) -> `certified` (Claude) -> `applied` (Claude PR, Daniel merges)

## Summary

- **Lane A (Restructure):** 12 sections — 3 `agent_done` (`C2P`, `C2A1`, `C3P`), 9 `queued` (235 `agent` tasks remaining across drafts).
- **Lane B (Restore):** 19 sound sections with 182 `lead` entries in `audit.json` (plus 2 clean sound sections with 0 missing runs: `APENDICE` p. 219, `AP9` p. 232).
- **Lane C (Polish):** 14 `proposed` items in `data/sandbox/proposals/` (6 `keep`, 8 `change`), waiting for Daniel's approval — no action taken.

## Lane A — Restructure (12 sections)

Queued sections will be worked in book order (`C2A2` through `C3A4`), one section per branch (`recertify/<phase>-<ID>`) and PR, after this plan is merged.

| Section | Phase | Lane | Pages | Stage | Agent Tasks | Task Breakdown | Audit Missing | Next Owner | Branch / PR |
|---|---|---|---|---|---:|---|---:|---|---|
| `C2P` | U15 | A | 54 | `agent_done` | 0 | — | 2 | colibri | `recertify/U15-C2P` (#49) |
| `C2A1` | U12 | A | 55-59 | `agent_done` | 0 | — | 6 | colibri | `recertify/U12-C2A1` (#51, #53) |
| `C2A2` | U11 | A | 59-66 | `queued` | 8 | check_by_eye: 6, retranslate: 2 | 14 | gemini | — |
| `C2A3` | U5 | A | 63-83 | `queued` | 53 | check_by_eye: 21, delete_junk: 2, extract_note: 9, restore_from_scan: 1, retranslate: 20 | 15 | gemini | — |
| `C2A4` | U4 | A | 84-106 | `queued` | 37 | check_by_eye: 6, delete_junk: 3, restore_from_scan: 1, retranslate: 27 | 19 | gemini | — |
| `C2A5` | U13 | A | 106-111 | `queued` | 4 | check_by_eye: 1, restore_from_scan: 1, retranslate: 2 | 29 | gemini | — |
| `C2A6` | U9 | A | 111-121 | `queued` | 6 | check_by_eye: 3, restore_from_scan: 1, retranslate: 2 | 7 | gemini | — |
| `C3P` | U14 | A | 122-124 | `agent_done` | 0 | — | 3 | colibri | `recertify/U14-C3P` (#50, #53) |
| `C3A1` | U7 | A | 125-144 | `queued` | 52 | check_by_eye: 22, delete_junk: 1, extract_note: 7, restore_from_scan: 1, retranslate: 21 | 12 | gemini | — |
| `C3A2` | U8 | A | 144-157 | `queued` | 20 | check_by_eye: 9, delete_junk: 1, restore_from_scan: 1, retranslate: 9 | 20 | gemini | — |
| `C3A3` | U10 | A | 158-163 | `queued` | 13 | check_by_eye: 5, restore_from_scan: 1, retranslate: 7 | 5 | gemini | — |
| `C3A4` | U6 | A | 163-188 | `queued` | 42 | check_by_eye: 19, delete_junk: 1, restore_from_scan: 1, retranslate: 21 | 25 | gemini | — |

## Lane B — Restore (Sound Sections with Audit Leads)

> **Leads, not verdicts:** entries come from `data/sources/urbano1926/audit.json` (`missing` runs >= 5 words). Some are OCR noise or neighbouring section text on a shared page. All 182 individual leads (with `approx_page` and opening words) are listed in `translation_plan.json` and will be checked against page images after Lane A, one section per PR (`restore/<ID>`).

| Section | Lane | Pages | Stage | Leads | Missing Words | Next Owner | Branch / PR |
|---|---|---|---|---:|---:|---|---|
| `INTRO` | B | IX-XXXI | `lead` | 25 | 422 | gemini | — |
| `C1P` | B | 1-3 | `lead` | 5 | 114 | gemini | — |
| `C1A1` | B | 3-4 | `lead` | 6 | 279 | gemini | — |
| `C1A2` | B | 5-12 | `lead` | 9 | 212 | gemini | — |
| `C1A3` | B | 12-25 | `lead` | 15 | 185 | gemini | — |
| `C1A4` | B | 25-43 | `lead` | 16 | 307 | gemini | — |
| `C1A5` | B | 44-47 | `lead` | 7 | 184 | gemini | — |
| `C1A6` | B | 47-53 | `lead` | 6 | 150 | gemini | — |
| `C3A5` | B | 189-197 | `lead` | 9 | 88 | gemini | — |
| `C3A5b` | B | 198-204 | `lead` | 1 | 6 | gemini | — |
| `C3A6` | B | 208-218 | `lead` | 7 | 66 | gemini | — |
| `AP1` | B | 220-221 | `lead` | 8 | 372 | gemini | — |
| `AP2` | B | 221-222 | `lead` | 6 | 274 | gemini | — |
| `AP3` | B | 222-223 | `lead` | 9 | 223 | gemini | — |
| `AP4` | B | 224-226 | `lead` | 17 | 590 | gemini | — |
| `AP5` | B | 225-226 | `lead` | 10 | 305 | gemini | — |
| `AP6` | B | 227-228 | `lead` | 6 | 297 | gemini | — |
| `AP7` | B | 228-229 | `lead` | 10 | 356 | gemini | — |
| `AP8` | B | 229-231 | `lead` | 10 | 273 | gemini | — |

Sound sections with 0 missing runs in `audit.json`: `APENDICE` (p. 219), `AP9` (p. 232).

## Lane C — Polish (14 Proposals)

Waiting for Daniel's approval (`data/sandbox/proposals/`); **take no action on them**.

| Key | Lane | Page | Verdict | Stage | Proposed By | Next Owner | Branch / PR | Note |
|---|---|---|---|---|---|---|---|---|
| `INTRO:21` | C | xv | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | Note 12 (printed note 3) lost its page, and all of note 13 (printed note 4, Wien) was missin... |
| `INTRO:31` | C | xxi | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | The end of note 19 (journal, date, pages, and the comparison with Scientia) and the opening... |
| `INTRO:33` | C | xix | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | Note call 22 (printed note 2, Maritain) was missing in the English after 'para que le alumbr... |
| `INTRO:41` | C | xxiii | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | The flag is half right: note 30 is in the right place, but the print has two Maritain quotat... |
| `C1P:8` | C | 3 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'España y América' is the name of a review (italic in the print) and stays as is; 'Chapters'... |
| `C1A1:4` | C | 4 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | The bracketed English after a foreign title in a note is the edition's convention. |
| `C1A3:54` | C | 21 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | Complete and faithful; 'en que' is rendered by 'in which'. |
| `C1A4:90` | C | 43 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | The Spanish item itself ends at 'de modo que' (the sentence continues in the formula that fo... |
| `C1A5:25` | C | 47 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'at bottom' is good English for 'en el fondo' (fundamentally). |
| `C3A5:9` | C | 191 | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'there are nothing but' is ungrammatical; 'no hay más que' = 'there are only'. |
| `C3A6:3` | C | 208 | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'valor' here is worth or merit, not courage (English 'valor'). |
| `C3A6:11` | C | 209 | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | Cross-reference to the subheading of Cap. I, Art. IV ('Definición propia del lugar', p. 29),... |
| `C3A6:24` | C | 212 | `change` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'alta metafísica' inside Gaudillot's quotation left in Spanish; the reply after it already s... |
| `AP9:4` | C | 232 | `keep` | `proposed` | claude | daniel | `claude/sandbox-14` (#56) | 'lamentable' is the right English word. |
