# Tempus et Relativitas

Modular scholarly workspace and GitHub Pages site collating:

1. ***Mensura, Numerus, Pondus*** — Theological and physical treatise on the development of relativity and quantum theory (1600–1935), tracked across 27 weighted phases (Pars Prima & Pars Secunda).
2. ***Einstein y Santo Tomás* (Fr. Luis Urbano, O.P., 1926)** — Bilingual Spanish–English critical edition and recertification pipeline (33 book sections + 3 *Divus Thomas* treatises).
3. **Dual-Model Workflow** — Shared `GEMINI.md` and `CLAUDE.md` rules so both Gemini (`agy` / GitHub MCP / Scheduled Tasks) and Claude can edit, translate, recertify, and verify modules without conflicts.

## Repository Structure

```text
Tempus-et-Relativitas/
├── docs/                           # GitHub Pages static site (Mensura & Nocturne themes)
│   ├── index.html                  # Main SPA (Domus, Tracking & Progress Analytics, Treatises/Articles/Books)
│   ├── styles.css                  # Mensura parchment + Nocturne candlelit styles
│   └── app.js                      # Nested tabs, phase tracker, recertification matrix, bilingual reader
├── data/
│   ├── book_data.json              # Full bilingual edition (intro / caps / apendice), from the artifact
│   ├── divus_thomas.json           # The three Divus Thomas articles in modules
│   ├── book_apparatus.json         # Per-section QA, glossary, syllogisms
│   ├── divus_thomas_collation.json # Collation extracts (formerly book_data.json)
│   ├── mensura_phases.json         # 27-phase Mensura implementation ledger & run history
│   ├── urbano_status.json          # 33-section book coverage & Divus Thomas module manifest
│   └── recertification/
│       └── manifest.json           # Per-section recertification status (disjointed/abrupt paragraph QA)
├── treatise/                       # Mensura LaTeX sources, data, tools and fonts (see treatise/README.md)
├── .github/workflows/site.yml      # Builds both Parts, runs the checks, deploys docs/ + data/ + PDFs to Pages
├── tools/
│   └── scan_recertify.py           # Stage 2 & 4 structural/semantic recertification scanner
├── skills/
│   ├── search-identify-translate.md # 9-stage Urbano OCR, cleanup, translation & rebuild pipeline
│   └── scan-to-classical-pdf.md    # US Letter XeLaTeX/Pandoc Mensura house style specification
├── GEMINI.md                       # Instructions for Gemini / Antigravity CLI (agy)
└── CLAUDE.md                       # Instructions for Claude Code / Claude Projects
```

## Enabling GitHub Pages

The site is deployed by the *Treatise and site* workflow, which adds `data/` and the freshly built PDFs to `docs/`
(Pages serving `/docs` from a branch cannot reach `data/`, which lies outside it).

1. Open **Settings → Pages** in `dmic7995/Tempus-et-Relativitas`.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow by hand from the Actions tab).
4. The site publishes at **`https://dmic7995.github.io/Tempus-et-Relativitas/`**.

## Importing `book_data.json` & Daily Recertification Files

- Place the exported `book_data.json` into `data/book_data.json` (the Bilingual Reader tab loads it automatically).
- Place recertified section JSON/Markdown outputs from Gemini's daily recertification task into `data/recertification/` (e.g., `INTRO.json`, `C1A1.json`, ...) and update `data/recertification/manifest.json`.
- Run the automated structural & paragraph-continuity scanner before pushing:

```bash
python3 tools/scan_recertify.py data/book_data.json --article INTRO
```
