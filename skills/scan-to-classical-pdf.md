---
name: "scan-to-classical-pdf"
description: "Typeset treatises and digitized documents in the Mensura, Numerus, Pondus US Letter house style (XeLaTeX + Pandoc)."
---

# Mensura, Numerus, Pondus — House Style Specification

- **Page:** US Letter, `8.5 x 11 in` (`612 x 792 pt`), margins ~1 in, crimson double-rule frame `0.4 in` from edge with corner diamonds.
- **Palette:** Cream paper `#F7F0DE`, dark brown ink `#22190F`, accent crimson `#A11A1E`, Exemplum tint `#F1E3CF`.
- **Fonts:**
  - Body: `EB Garamond` (oldstyle figures, 11 pt)
  - Display & drop caps: `UnifrakturMaguntia` (crimson on title page and chapter drop caps)
  - Small caps & running heads: `IM FELL English SC`
  - Math: `mathpazo`; Greek: `GFS Porson`
- **Structures:** Booktabs tables (crimson first column), double-ruled `tcolorbox` named equations (`Fons.` and `Sensus.`), tinted `Exemplum` boxes, `Nota pro Philosophia` asides, faint RCI seal watermark (6–8% opacity on interior pages).
- **Build:** `pandoc` -> `xelatex` only; verify `612 x 792 pts (letter)` via `pdfinfo`.
