# Fonts used by the treatise build

All are free fonts, vendored here so that the PDFs build identically on any machine and in GitHub Actions.

| File(s) | Family | Licence |
|---|---|---|
| `eb-garamond-*.ttf` | EB Garamond (Georg Duffner, Octavio Pardo) | SIL Open Font License 1.1 |
| `im-fell-english-*.ttf` | IM FELL English and English SC (Igino Marini) | SIL Open Font License 1.1 |
| `unifrakturmaguntia-400-normal.ttf` | UnifrakturMaguntia (J. "Mach" Wust) | SIL Open Font License 1.1 |
| `GFSPorson.otf` | GFS Porson (Greek Font Society) | SIL Open Font License 1.1 |
| `DejaVuSans.ttf` | DejaVu Sans | Bitstream Vera / DejaVu free licence |

The preamble loads them with fontspec from `fonts/` (relative to `treatise/`).
