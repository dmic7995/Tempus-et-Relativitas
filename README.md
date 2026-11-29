# Tempus et Relativitas

Modular scholarly workspace and GitHub Pages site collating:

1. ***Mensura, Numerus, Pondus*** — Theological and physical treatise on the development of relativity and quantum theory (1600–1935), tracked across 27 weighted phases (Pars Prima & Pars Secunda).
2. ***Einstein y Santo Tomás* (Fr. Luis Urbano, O.P., 1926)** — Bilingual Spanish–English critical edition and recertification pipeline (33 book sections + 3 *Divus Thomas* treatises).
3. **Dual-Model Workflow** — Shared `GEMINI.md` and `CLAUDE.md` rules so both Gemini (`agy` / GitHub MCP / Scheduled Tasks) and Claude can edit, translate, recertify, and verify modules without conflicts.

## Repository Structure

```text
Tempus-et-Relativitas/
├── index.html                      # Root redirect to docs/ so GitHub Pages works at the repo root
├── docs/                           # GitHub Pages static site (Mensura & Nocturne themes)
│   ├── index.html                  # Main SPA (Overview, Mensura Tracker, Urbano Reader, Recertification)
│   ├── styles.css                  # Mensura parchment + Nocturne candlelit styles
│   └── app.js                      # Interactive phase tracker, recertification matrix, bilingual reader
├── data/
│   ├── mensura_phases.json         # 27-phase Mensura implementation ledger & run history
│   ├── urbano_status.json          # 33-section book coverage & Divus Thomas module manifest
│   └── recertification/
│       └── manifest.json           # Per-section recertification status (disjointed/abrupt paragraph QA)
├── tools/
│   └── scan_recertify.py           # Stage 2 & 4 structural/semantic recertification scanner
├── skills/
│   ├── search-identify-translate.md # 9-stage Urbano OCR, cleanup, translation & rebuild pipeline
│   └── scan-to-classical-pdf.md    # US Letter XeLaTeX/Pandoc Mensura house style specification
├── GEMINI.md                       # Instructions for Gemini / Antigravity CLI (agy)
└── CLAUDE.md                       # Instructions for Claude Code / Claude Projects
```

## Enabling GitHub Pages

1. Open **Settings → Pages** in `dmic7995/Tempus-et-Relativitas`.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`** (or **`/docs`**), then click **Save**.
4. Your site will publish at **`https://dmic7995.github.io/Tempus-et-Relativitas/`** (root `index.html` forwards seamlessly to `docs/index.html`).

## Importing `book_data.json` & Daily Recertification Files

- Place the exported `book_data.json` into `data/book_data.json` (the Bilingual Reader tab loads it automatically).
- Place recertified section JSON/Markdown outputs from Gemini's daily recertification task into `data/recertification/` (e.g., `INTRO.json`, `C1A1.json`, ...) and update `data/recertification/manifest.json`.
- Run the automated structural & paragraph-continuity scanner before pushing:

```bash
python3 tools/scan_recertify.py data/book_data.json --article INTRO
```
