# CLAUDE.md — Tempus et Relativitas Workspace Rules

Shared dual-model contract for `dmic7995/Tempus-et-Relativitas` (co-maintained with Gemini via GitHub MCP and Antigravity CLI `agy`).

## Modular Responsibilities
- **Treatise (*Mensura, Numerus, Pondus*):** Store chapter sources under `treatise/`, update `data/mensura_phases.json` on every phase completion, and compile US Letter PDFs per `skills/scan-to-classical-pdf.md`.
- **Urbano Edition (*Einstein y Santo Tomás*):** Store canonical structured data in `data/book_data.json` and per-article recertification logs in `data/recertification/`. Follow `skills/search-identify-translate.md` verbatim.
- **Verification:** Before pushing any update to `data/book_data.json`, run `python3 tools/scan_recertify.py data/book_data.json` and confirm zero unflagged orphan fragments, split sentences, or untranslated Spanish stopwords in `en`.
- **No Duplication:** Update `data/mensura_phases.json`, `data/urbano_status.json`, and `data/recertification/manifest.json` directly so the GitHub Pages site (`docs/`) reflects live progress automatically.

## Running a Mensura phase from this repository (Claude)
1. Work on a branch (`claude/phase-N-...`). Sources are in `treatise/` (see `treatise/README.md`); the chapter for each phase is listed in `data/mensura_phases.json`.
2. Gather and verify sources first; log every quotation and checked fact in `treatise/SOURCES.csv` with what it was checked against. Catholic sources before 1955 only. Fitted numbers come from `regfit.py` (`\regval`), never typed by hand; laboratory readings come from `specimen.py` and are labelled as specimen readings.
3. Build and check locally (`./build.sh 3`, `python3 check.py` → `HARD FAILURES: none`), and look at every new page.
4. Append the run to `treatise/WORKLOG.md`; update the phase and the run history in `data/mensura_phases.json` (status, complete, deliverable, `completed_phases`, `overall_complete_pct`, `next_phase`).
5. Open a pull request. The workflow rebuilds both Parts and runs the checks; merging to `main` republishes the site with the new PDFs.

## Urbano recertification from this repository
- `data/book_data.json` is the full edition (intro / caps[].arts[] / apendice) exported from the Tempus et Relativitas artifact; `data/divus_thomas.json` holds the Divus Thomas modules and `data/book_apparatus.json` the per-section QA, glossary and syllogisms.
- `data/recertification/scan_report.json` grades each section *clean*, *minor* (check by hand) or *restructure*. Restructure sections from the scan following Stage 2 of `skills/search-identify-translate.md`, one section per pull request, then re-run the scanner and update `scan_report.json`, `manifest.json` and `urbano_status.json`.

## Urbano work queue (shared with Gemini)
- `data/urbano_phases.json` is the Urbano ledger (U0–U21), `data/recertification/worklist.json` the item-level queue, `data/recertification/WORKPLAN.md` the procedure. `python3 tools/urbano_ledger.py` re-measures both; CI runs it with `--check`. `python3 tools/recert_analytics.py` regenerates `data/recertification/analytics.json` for the site's Recertification Analytics tab; CI fails if it is stale.
- Claim a phase before starting (`claimed_by`, `branch`, draft PR) and check that Gemini has not claimed it.

## Protected main and the finished-work guard
- `main` accepts only pull requests that pass the *Treatise and site* check; its first step is `python3 tools/guard_finished.py`, which fails if finished treatise files, site elements or Urbano data are removed or replaced.
- When a phase is marked `Done`, or a reviewed change deliberately removes finished text, run `python3 tools/guard_finished.py --update` in the same pull request so the new state is protected, and say so in the description.
- Review Gemini pull requests for whole-file rewrites (`create_or_update_file` replaces entire files) before merging.

<!-- skills:start (generated from .agents/skills/manifest.yml) -->
## Skills

This repo's skills are listed in `.agents/skills/manifest.yml`; Claude Code loads them from `.claude/skills/`, which points at `.agents/skills/`. Shared skills come from `dmic7995/ai-skills-library` and are installed by its `sync-to-mac.sh`.

**This repo's skills.** Use the one whose job matches; each says what it is not for.

- `urbano-recertify` _(not written yet)_: Translate, certify, or apply Urbano 1926 phases via urbano_scan.py, restructure_apply.py, and translation_checks.py. Do not use for Hugon Cursus mapping or PDF builds.
- `scan-to-classical-pdf` _(not written yet)_: Run OCR (run_ocr.sh) and format LaTeX treatise builds, classical pagination, or bilingual PDFs. Do not use for phase recertification checks, web CSS, or Breve PDFs.
- `tempus-anatomy-3d` _(not written yet)_: Build or adjust Nocturne/Mensura 3D apparatus and isometric Anatomy figures in Tempus docs. Do not use for energy charts, Cursus UI bugs, or general SVG icons. **Claude: only when Daniel names it.**
- `tempus-worker-check` _(not written yet)_: Operate coli_background_worker.py, guard_finished.py, and second-model verify_dir/verify_sections runs. Do not use for drafting prose or GitHub Pages CI retries.

**Shared skills named for this repo:** `chicago-ish`.

**Order for every request except quick questions:**
0. Resolve the 3-layer Matryoshka packet first (see `~/ai-skills-library/AGENTS.md`): `python3 ~/ai-skills-library/tools/resolve_chain.py --repo . --model claude --task "<task>"`. It logs the route for the probe, so do it even when you expect no skill to fit. Skip it for quick questions. Say in one line which skill you use; if none fits, run `python3 ~/ai-skills-library/tools/route_log.py used <route id> none`. If the library isn't on this machine, say so and carry on.
1. This repo's own skill comes first when its job matches, and the repo's `DESIGN.md` (if any) overrides every skill on palette, fonts and tone.
2. For anything it doesn't cover, run `skill-router`, which picks one shared design or drawing skill (for example `impeccable`, `anatomy`, `seecode`) to work under the local skill.
3. Finish page changes with `axe-accessibility`.

**UI, motion and interaction options:** use `ui-motion-catalog` only when Daniel asks or a pattern clearly fits. When two or more options fit, show its menu (saved config in `.agents/ui-motion.yml` if any, suggested preset, fitting IDs) and wait for his pick before coding.

**Limit:** load at most 5 skills in one session.

_After writing a skill or editing the manifest, regenerate this section and the Claude Code entries with `python3 ~/ai-skills-library/tools/wire_repo_skills.py .` from the repo root._

<!-- skills:end -->
