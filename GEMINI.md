# GEMINI.md — Tempus et Relativitas Workspace Rules

This repository hosts the modular **Tempus et Relativitas** project (*Mensura, Numerus, Pondus* + Fr. Luis Urbano's *Einstein y Santo Tomás*, 1926 + *Divus Thomas* treatises).

## Ground Rules
1. **Catholic Sources:** Use pre-1955 editions and traditional Thomist sources only. Never invent citations, page numbers, or Latin quotations.
2. **Modular Edits Only:** Never rewrite the entire `book_data.json` or full site HTML by hand. Work per-article (`INTRO`, `C1P`, `C1A1–C1A6`, `C2P`, `C2A1–C2A6`, `C3P`, `C3A1–C3A6`, `APENDICE`, `AP1–AP9`) or per-phase (`Phase 0–26`).
3. **Recertification Standard (Paragraph Continuity):**
   - When recertifying completed sections, prioritize fixing **disjointed or abrupt paragraph openings** caused by OCR page-break splits, orphan fragments, embedded footnotes, and split sentences.
   - Run `python3 tools/scan_recertify.py data/book_data.json --article <ID>` before and after every recertification pass.
   - Update `data/recertification/manifest.json` and `data/urbano_status.json` with the recertification date, pass count, and fixed item count.
4. **Mensura Treatise Updates:**
   - Update `data/mensura_phases.json` after each phase run (incrementing run history and weighted completion).
   - Follow `skills/scan-to-classical-pdf.md` for all US Letter XeLaTeX/Pandoc PDF builds (`#F7F0DE`, `#22190F`, `#A11A1E`, EB Garamond, UnifrakturMaguntia, IM FELL English SC).
5. **Urbano Pipeline:** Follow all 9 stages in `skills/search-identify-translate.md` (preserve verbatim Latin/Greek quotes, MathJax `$...$` delimiters, natural English word order, superlatives, and `[English translation]` brackets for foreign titles).

## Urbano work queue (shared with Claude)
- The remaining Urbano work is in `data/urbano_phases.json` (phases U0–U21, weighted ledger) and `data/recertification/worklist.json` (every open item, by phase). Read `data/recertification/WORKPLAN.md` before starting.
- Take the phase in `next_phase`, claim it (`claimed_by`, `branch`, draft PR), work only on its sections, and run `python3 tools/urbano_ledger.py` before committing. One phase per pull request; never merge straight into `main`.
