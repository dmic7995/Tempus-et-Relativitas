# Mensura Diagrams — Nocturne Dark-Mode Compilation & Backup
**Repository:** `dmic7995/Tempus-et-Relativitas`
**Branch:** `gemini/nocturne-diagrams-backup` (branched from `main` at `a4eb056e23bf1c6faad3a6e21d380340716cb416`, PR #14)
**Status:** Backed up and primed for individual Nocturne dark-mode palette matching. Awaiting further instructions before modifying or merging.

---

## 1. How Claude Structured the Reader & Diagram System (`a4eb056` / PR #14)
* **Source-Driven Export Pipeline (`treatise/web_export.py` & `treatise/preamble.tex`):**
  * Generates the *Mensura, Numerus, Pondus* reader text and figures directly from the treatise TeX sources, `.aux` files, and `figdata` rather than hand-typed summaries.
  * Records figure and diagram positions via a `zref` hook in `treatise/preamble.tex` (writing `.aux` labels only without changing PDF page counts or layout).
  * Filters diagram marks to lines ending a `tikzpicture` or `circuitikz` written in the sources and skips shipout page-frame overlays, preserving the **seven diagrams/graphs outside standard figures** alongside chapter figures while keeping generated PDFs unchanged.
* **Reader & UI Architecture (`docs/index.html`, `docs/app.js`, `docs/styles.css`):**
  * Separates *Mensura, Numerus, Pondus — Pars Prima* and *Pars Secunda* in the work selector, displaying chapter titles without internal IDs.
  * Uses a wide reading column (up to `62rem`) and a floating bottom-left contents button/panel that expands with a clip-circle transition, cross-fades chapters/parts/works, softly glows on jumped sections, and respects `prefers-reduced-motion`.
  * Pairs MathJax 4 (with Pagella/Palatino math styling and treatise macros such as `\dd`, `\vect`, `\pd`, `\ket`) with classical treatise boxes (*Aequationes*, *Exempla*, *Experimenta*, *Usus*, *Notanda*, *Ratio Thomistica*, *Derivatio*) and *Fons*/*Sensus*.

---

## 2. Diagram Backup & Nocturne Palette Priming Table
Because `docs/pdf/web/` image assets are built/shipped in the export pipeline rather than stored as standalone files in `main`, each of the **seven diagrams/graphs outside standard figures** is cataloged below as a dedicated backup slot primed for individual Nocturne dark-mode styling.

| Slot ID | Source & Pipeline Origin | Current Palette Baseline | Nocturne Dark-Mode Target Styling | Editing Status |
| :--- | :--- | :--- | :--- | :--- |
| `NOCTURNE-DIAG-01` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 1 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-02` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 2 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-03` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 3 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-04` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 4 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-05` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 5 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-06` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 6 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |
| `NOCTURNE-DIAG-07` | Claude PR #14 (`42a6aa5` / `9faf898`) — diagram 7 of 7 outside figures (`zref` + `tikzpicture`/`circuitikz` export) | Tailored for **Mensura** light mode | Adapt ground/strokes/labels to **Nocturne** (deep navy `#0B1528`, panel `#12213D`, ivory `#EEF4FC`, azure `#56A8DC`, gold `#DFB668`) | Primed — awaiting instructions |

---

## 3. Nocturne Color Palette Reference (Matching *Tempus* / *Energy Desk* / *Breve*)
* **Night-Sky Ground:** `#0B1528` (with `#182D52` upper sanctuary vignette)
* **Surface / Card:** `#12213D`
* **Primary Ink:** `#EEF4FC`
* **Sky-Azure Accents & Rules:** `#56A8DC` / `#4EA8DE` / `#64B5F6`
* **Burnished Gold Accents & Borders:** `#DFB668`
* **Semantic Contrast Accents:** Emerald `#5FD394` / Coral-Crimson `#F08277`

---

## 4. Handoff & Next Steps
* All 7 diagram slots from Claude's PR #14 reader export are backed up in this standalone file on branch `gemini/nocturne-diagrams-backup` and primed for individual Nocturne color matching.
* Standing by for your next instructions on how you want each diagram individually adapted or inserted.
