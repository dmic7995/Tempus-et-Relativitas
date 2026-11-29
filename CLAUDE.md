# CLAUDE.md — Tempus et Relativitas Workspace Rules

Shared dual-model contract for `dmic7995/Tempus-et-Relativitas` (co-maintained with Gemini via GitHub MCP and Antigravity CLI `agy`).

## Modular Responsibilities
- **Treatise (*Mensura, Numerus, Pondus*):** Store chapter sources under `treatise/`, update `data/mensura_phases.json` on every phase completion, and compile US Letter PDFs per `skills/scan-to-classical-pdf.md`.
- **Urbano Edition (*Einstein y Santo Tomás*):** Store canonical structured data in `data/book_data.json` and per-article recertification logs in `data/recertification/`. Follow `skills/search-identify-translate.md` verbatim.
- **Verification:** Before pushing any update to `data/book_data.json`, run `python3 tools/scan_recertify.py data/book_data.json` and confirm zero unflagged orphan fragments, split sentences, or untranslated Spanish stopwords in `en`.
- **No Duplication:** Update `data/mensura_phases.json`, `data/urbano_status.json`, and `data/recertification/manifest.json` directly so the GitHub Pages site (`docs/`) reflects live progress automatically.
