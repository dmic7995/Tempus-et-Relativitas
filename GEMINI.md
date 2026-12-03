# GEMINI.md — Tempus et Relativitas Workspace Rules

This repository hosts the modular **Tempus et Relativitas** project (*Mensura, Numerus, Pondus* + Fr. Luis Urbano's *Einstein y Santo Tomás*, 1926 + *Divus Thomas* treatises).

## STOP — read first: how changes reach `main`
`main` is protected. Direct pushes are rejected for everyone, including the owner's account. Every change goes through a pull request, and the pull request can merge only after the **Treatise and site** check passes.

1. **Always work on a branch.** Before any edit run `git checkout -b gemini/<short-topic>` (with the GitHub MCP, `create_branch` first, then `create_or_update_file` / `push_files` **with `branch` set to that branch, never `main`**). Then open a pull request into `main`.
2. **Never delete, replace or rewrite finished work.** Finished means: any chapter or file whose phase is `Done` in `data/mensura_phases.json` (Prolegomena, Chapters I–III and every file they `\input`), `treatise/epilogus.tex`, `treatise/bib.tex`, `treatise/pars1.tex`, `treatise/pars2.tex`, `treatise/preamble.tex`, `treatise/apptheorems.tex`, the site files `docs/index.html` and `docs/app.js`, and `data/book_data.json`.
   - **Add, don't overwrite.** Put new material in a **new file** and add a single `\input{newfile}` line at the right place (for example `\input{chnewton_lagrangian_hamiltonian}` inside a section), or append a new section. Never write a whole file you have not first read in full from the current `main`. With the GitHub MCP, `create_or_update_file` **replaces the entire file**: fetch the current content with `get_file_contents`, change only what you mean to change, and send the whole file back.
   - **Never replace a `\caput{...}` chapter with `\chapter{...}`**, and never put an appendix inside the Epilogue. Appendices are `\caput` files input in `pars2.tex`, or `\section`s inside an existing appendix.
   - **Site:** edit `docs/app.js` and `docs/index.html` in place, starting from the current `main`. Never rebuild them from an older copy or from memory. Every `render…` function and every element `id` must survive.
3. **The guard will stop you.** CI runs `python3 tools/guard_finished.py` first. It fails if a finished file loses more than 5 % of its words, any `\label`, or its opening `\caput`; if a site element id or `render…` function disappears; or if `data/book_data.json` loses sections or words. **Do not run `--update` to get past it.** A failed guard means the change removed finished work. Fix the change, or stop and ask Daniel.
4. **Before opening the pull request, run** `cd treatise && ./build.sh 3 && python3 check.py` (must print `HARD FAILURES: none`) and `python3 tools/guard_finished.py` (must print `GUARD: ok`). If you cannot run them, open the pull request as a draft and say so; never merge a red pull request.
5. **The treatise text on the site is generated, not written.** The reader's *Mensura, Numerus, Pondus* chapters come from `treatise/web_export.py`, which converts the LaTeX sources after each build (figures cut from the typeset PDF). Never type chapter summaries, equations or text for the treatise into `docs/app.js`; change the `.tex` sources and the site follows.
6. **Drafts for Claude** (e.g. `treatise/phaseNN_draft.md`) go on a branch and in a pull request like everything else. They never change the chapter files themselves.

## Where Gemini works: agy, in its own folder
- **Use the Antigravity CLI (`agy`) for all repository work, started in `~/Tempus-gemini`** (a git worktree of this repository on Daniel's Mac). The Gemini web app's GitHub tool returns only a file's ID, not its text, so work done through it describes files it has not read. It is not to be used for reading or changing this repository.
- **Never work in `~/Tempus-et-Relativitas`.** That folder belongs to the local triage worker (`tools/coli_background_worker.py`), which reads `data/book_data.json` and the ledger files there while it runs; switching branches or editing files there changes its queue under it.
- **Start each session from the latest `main`:** `git fetch origin`, then `git checkout -b gemini/<topic> origin/main`.
- **Check access before a task:** print the first lines of `treatise/ch05.tex` and `git log -1 --oneline`. The file opens with `\caput{The General Theory of Relativity}`; if anything else comes back, stop.
- **Quote only what you have read in this folder.** Every section title, label, quotation and page given in a draft must be copied from the files, not from memory.
- If git cannot write from inside `agy` (the worktree's git data lives in `~/Tempus-et-Relativitas/.git`), say so and leave the commit and push to Daniel.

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
- Take the phase in `next_phase`, claim it (`claimed_by`, `branch`, draft PR), work only on its sections, and run `python3 tools/urbano_ledger.py` and `python3 tools/recert_analytics.py` before committing (CI fails if `data/recertification/analytics.json` is out of date). One phase per pull request; never merge straight into `main`.
