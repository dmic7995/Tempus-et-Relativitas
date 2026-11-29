# *Mensura, Numerus, Pondus* — treatise sources

The LaTeX sources of the two Parts, the data and tools that generate their numbers, and the fonts they are set in.

| Path | What it is |
|---|---|
| `pars1.tex`, `pars2.tex` | Master files: Pars Prima (*Doctrina*: Proœmium, Prolegomena, Chapters I–XIV, Fontes) and Pars Secunda (*Fructus et Instrumenta*: Epilogue, Appendices A–G) |
| `preamble.tex`, `parts.tex` | Page design, boxes (aeq, Exemplum, Experimentum, Usus, Opus, Notanda, Thomistica), the two-Part machinery (cross-references via xr-hyper, continuous page numbers) |
| `chnewton.tex`, `ch00*.tex` … `ch12.tex` | Chapters I–XIV (`chnewton` = I, `ch00` = II, … `ch12` = XIV; chapter numbers are automatic, cite `\ref{ch:...}`) |
| `prolog.tex`, `epilogus.tex`, `app*.tex`, `primer*.tex`, `theoremsX.tex` | Prolegomena, Epilogue and appendices |
| `bib.tex` | The *Fontes* (numbered bibliography) |
| `data/regress/`, `regfit.py` | Regression examples: real historical data (`# status: verified`) fitted by least squares; LaTeX reads every fitted number as `\regval{id}{key}` from `figdata/` |
| `data/specimen/`, `specimen.py` | Specimen (illustrative) laboratory readings, fixed seeds, always labelled as such in the book |
| `check.py` | Automated checks: logs, page continuity between the Parts, gaps, frame clearance (`--figures`: figure centring) |
| `site_manifest.py` | Writes `build.json` (pages, chapters) for the site's Treatise tab |
| `WORKLOG.md`, `SOURCES.csv` | Working log of every phase; ledger of every quotation and fact checked, with what it was checked against |
| `fonts/` | The fonts, vendored (all free; see `fonts/README.md`) |

## Building

Requires XeLaTeX with a full TeX Live (the workflow uses the `texlive/texlive` image) and `poppler-utils`.

```bash
cd treatise
./build.sh 3          # three alternating passes over both Parts -> Mensura_Numerus_Pondus_Pars_{Prima,Secunda}.pdf
python3 check.py      # must report HARD FAILURES: none
python3 regfit.py     # after changing data/regress/*.csv or data/specimen/registry.json (with specimen.py first)
```

The *Treatise and site* workflow (`.github/workflows/site.yml`) does the same on every push and pull request,
and on `main` publishes the PDFs to the site.

## Page size

The book is set at 7 × 10 in, the size it has had since Phase 0. `skills/scan-to-classical-pdf.md` specifies US Letter for
digitized documents in the house style; the treatise has not been changed to it. Changing the treatise to US Letter is a
one-line change in `preamble.tex` (geometry), but it reflows every page and would need a full layout review.
