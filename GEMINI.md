# GEMINI.md — Tempus et Relativitas Workspace Rules

This repository hosts the modular **Tempus et Relativitas** project (*Mensura, Numerus, Pondus* + Fr. Luis Urbano's *Einstein y Santo Tomás*, 1926 + *Divus Thomas* treatises).

## STOP — read first: how changes reach `main`
`main` is protected. Direct pushes are rejected for everyone, including the owner's account. Every change goes through a pull request, and the pull request can merge only after the **Treatise and site** check passes.

1. **Always work on a branch.** Before any edit run `git checkout -b gemini/<short-topic>` (with the GitHub MCP, `create_branch` first, then `create_or_update_file` / `push_files` **with `branch` set to that branch, never `main`**). Then open a pull request into `main`.
2. **Never delete, replace or rewrite finished work.** Finished means: any chapter or file whose phase is `Done` in `data/mensura_phases.json` (Prolegomena, Chapters I–III and every file they `\input`), `treatise/epilogus.tex`, `treatise/bib.tex`, `treatise/pars1.tex`, `treatise/pars2.tex`, `treatise/preamble.tex`, `treatise/apptheorems.tex`, the site files `docs/index.html` and `docs/app.js`, and `data/book_data.json`.
   - **Add, don't overwrite.** Put new material in a **new file** and add a single `\input{newfile}` line at the right place (for example `\input{chnewton_lagrangian_hamiltonian}` inside a section), or append a new section. Never write a whole file you have not first read in full from the current `main`. With the GitHub MCP, `create_or_update_file` **replaces the entire file**: fetch the current content with `get_file_contents`, change only what you mean to change, and send the whole file back.
   - **Never replace a `\caput{...}` chapter with `\chapter{...}`**, and never put an appendix inside the Epilogue. Appendices are `\caput` files input in `pars2.tex`, or `\section`s inside an existing appendix.
   - **Site:** edit `docs/app.js` and `docs/index.html` in place, starting from the current `main`. Never rebuild them from an older copy or from memory. Every `render…` function and every element `id` must survive.
3. **Symmetric finished-work guard.** CI runs `python3 tools/guard_finished.py` first. It fails if a finished file loses more than 5 % of its words, any `\label`, or its opening `\caput`; or if `data/book_data.json` loses sections or words. If a deliberate refactor triggers the guard, verify the diff carefully and run `python3 tools/guard_finished.py --update` in the same PR with a clear explanation.
4. **Before opening the pull request, run** `cd treatise && ./build.sh 3 && python3 check.py` (must print `HARD FAILURES: none`) and `python3 tools/guard_finished.py` (must print `GUARD: ok`). If you cannot run them, open the pull request as a draft and say so; never merge a red pull request.
5. **The treatise text on the site is generated, not written.** The reader's *Mensura, Numerus, Pondus* chapters come from `treatise/web_export.py`, which converts the LaTeX sources after each build (figures cut from the typeset PDF). Never type chapter summaries, equations or text for the treatise into `docs/app.js`; change the `.tex` sources and the site follows.
6. **Drafts for Claude** (e.g. `treatise/phaseNN_draft.md`) go on a branch and in a pull request like everything else. They never change the chapter files themselves.

## Where Gemini works: local `agy`
- **Use the Antigravity CLI (`agy`) for repository work** (in `~/Tempus-et-Relativitas` or `~/Tempus-gemini`). Avoid the Gemini web app's GitHub tool (`create_or_update_file` replaces whole files without reading local diffs).
- **Start each session from the latest `main`:** `git fetch origin`, then `git checkout -b gemini/<topic> origin/main`.
- **Quote only what you have read in the repo.** Every section title, label, quotation and page given in a draft must come directly from the files on disk, not from memory.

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

## Local models (agy)

agy can call the `local-models` MCP server: GLM-OCR (`ocr`), Qwen3-Embedding (`semantic_rank`, `embed_file`) and FinBERT (`sentiment`), running locally on the Mac's CPU. Read **docs/local-models.md** before using them; its rules apply here.

<!-- skills:start (generated from .agents/skills/manifest.yml) -->
## Skills

This repo's skills are listed in `.agents/skills/manifest.yml`; agy and Gemini load them from `.agents/skills/`. Shared skills come from `dmic7995/ai-skills-library` and are installed by its `sync-to-mac.sh`.

**This repo's skills.** Use the one whose job matches; each says what it is not for.

- `urbano-recertify` _(not written yet)_: Translate, certify, or apply Urbano 1926 phases via urbano_scan.py, restructure_apply.py, and translation_checks.py. Do not use for Hugon Cursus mapping or PDF builds.
- `scan-to-classical-pdf` _(not written yet)_: Run OCR (run_ocr.sh) and format LaTeX treatise builds, classical pagination, or bilingual PDFs. Do not use for phase recertification checks, web CSS, or Breve PDFs.
- `tempus-anatomy-3d` _(not written yet)_: Build or adjust Nocturne/Mensura 3D apparatus and isometric Anatomy figures in Tempus docs. Do not use for energy charts, Cursus UI bugs, or general SVG icons.
- `tempus-worker-check` _(not written yet)_: Operate coli_background_worker.py, guard_finished.py, and second-model verify_dir/verify_sections runs. Do not use for drafting prose or GitHub Pages CI retries. **Not for Gemini/agy; leave it to Claude.**

**Shared skills named for this repo:** `chicago-ish`.

**Order for every request except quick questions:**
0. Resolve the 3-layer Matryoshka packet first (see `~/ai-skills-library/AGENTS.md`): `python3 ~/ai-skills-library/tools/resolve_chain.py --repo . --model gemini --task "<task>"`. It logs the route for the probe, so do it even when you expect no skill to fit. Skip it for quick questions. Say in one line which skill you use; if none fits, run `python3 ~/ai-skills-library/tools/route_log.py used <route id> none`. If the library isn't on this machine, say so and carry on.
1. This repo's own skill comes first when its job matches, and the repo's `DESIGN.md` (if any) overrides every skill on palette, fonts and tone.
2. For anything it doesn't cover, run `skill-router`, which picks one shared design or drawing skill (for example `impeccable`, `anatomy`, `seecode`) to work under the local skill.
3. Finish page changes with `axe-accessibility`.

**UI, motion and interaction options:** use `ui-motion-catalog` only when Daniel asks or a pattern clearly fits. When two or more options fit, show its menu (saved config in `.agents/ui-motion.yml` if any, suggested preset, fitting IDs) and wait for his pick before coding.

**Limit:** load at most 5 skills in one session.

_After writing a skill or editing the manifest, regenerate this section and the Claude Code entries with `python3 ~/ai-skills-library/tools/wire_repo_skills.py .` from the repo root._

<!-- skills:end -->
