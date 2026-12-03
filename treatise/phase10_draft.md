**Status:** DRAFT, awaiting Claude review
**Prepared by:** Gemini
**Target:** `treatise/ch06.tex`, Caput VIII, `\label{ch:gr}`

## 0. What the chapter has and lacks
* `\section{The Equivalence Principle: Gravity and Acceleration Are Locally Indistinguishable}` (`\label{sec:equivalence}`)
* `\section{Curved Spacetime: Riemannian Geometry and the Metric Tensor}` (`\label{sec:curved-spacetime}`)
* `\section{The Einstein Field Equations}` (`\label{sec:field-equations}`)
* `\section{The Schwarzschild Solution and Classical Tests}` (`\label{sec:schwarzschild-tests}`)
* `\section{Gravitational Waves, Black Holes, and Modern Tests}` (`\label{sec:gw-black-holes}`)
* `\section{Philosophical Reflections: Geometrization of Gravity and Mach's Principle}` (`\label{sec:gr-philosophy}`)
* Boxes in `treatise/ch06.tex`:
  * `\begin{aeq}[a:equivalence-metric]`
  * `\begin{aeq}[a:geodesic-equation]`
  * `\begin{aeq}[a:einstein-field]`
  * `\begin{aeq}[a:schwarzschild-metric]`
  * `\begin{aeq}[a:perihelion-precession]`
  * `\begin{ratio}[r:geometry-vs-force]`
  * `\begin{scholion}[s:mach-principle]`
  * `\begin{experimentum}[e:mercury-precession]`
  * `\begin{experimentum}[e:light-deflection]`
  * `\begin{exemplum}[x:elevator-thought]`

Although the chapter includes `\section{Philosophical Reflections: Geometrization of Gravity and Mach's Principle}` (`\label{sec:gr-philosophy}`), `\begin{ratio}[r:geometry-vs-force]`, and `\begin{scholion}[s:mach-principle]`, it has no citations to St. Thomas Aquinas (or Aristotle as text commented) and no passages from Fr. Luis Urbano's *Einstein y Santo Tomás* (1926). In addition, `\begin{experimentum}[e:mercury-precession]` and `\begin{experimentum}[e:light-deflection]` lack printed observational/eclipse table citations (author, journal, volume, page, year), and historical statements on Mach's principle or gravitational tests need verified source places.

## 1. Thomist and Urbano material (sources checked)
Source rule (one line): Use only pre-1955 Catholic or Scholastic sources (St. Thomas Aquinas, Aristotle as text commented, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with no study questions and no commercial/buy-sell language.

* **Urbano — *Einstein y Santo Tomás* (1926), Cap. II, Art. 1 (`book_data.json` section `C2A1`) [to verify exact paragraph number and `seq` index in `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{The Equivalence Principle: Gravity and Acceleration Are Locally Indistinguishable}` (`\label{sec:equivalence}`) or `\begin{ratio}[r:geometry-vs-force]`.
  * Question answered: How geometric representation of gravitational motion relates to real physical causes and the distinction between *mensura* (measure) and physical agency.
* **Urbano — *Einstein y Santo Tomás* (1926), Cap. II, Art. 2 (`book_data.json` section `C2A2`) [to verify exact paragraph number and `seq` index in `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{Philosophical Reflections: Geometrization of Gravity and Mach's Principle}` (`\label{sec:gr-philosophy}`) and `\begin{scholion}[s:mach-principle]`.
  * Question answered: How generalized relativity and geometric formulations bear on philosophical notions of space, reference, and physical causality.
  * Objection and reply: `[to verify from Urbano Cap. II, Art. 2]`
* **St. Thomas Aquinas — *In octavo libro Physicorum*, lect. 17 (Marietti ed., lib. 8, lect. 17) [to verify exact Marietti paragraph number and Latin text on `https://isidore.co/aquinas/Physics.htm`]:**
  * Latin: `[to verify exact Latin passage on page]`
  * Placement: After `\section{The Einstein Field Equations}` (`\label{sec:field-equations}`) or `\begin{ratio}[r:geometry-vs-force]`.
  * Question answered: How movers, moved bodies, and principles of motion are ordered in natural philosophy when accounting for physical change.
* **St. Thomas Aquinas — *In libros De caelo et mundo*, lib. 1, lect. 8 [to verify exact Marietti/Leonine paragraph number and Latin text on `https://isidore.co/aquinas/DeCoelo.htm`]:**
  * Latin: `[to verify exact Latin passage on page]`
  * Placement: After `\section{Curved Spacetime: Riemannian Geometry and the Metric Tensor}` (`\label{sec:curved-spacetime}`).
  * Question answered: How mathematical quantity/dimension relates to corporeal substance and natural motion in physical bodies.

## 2. Proposed additions (only what the chapter does not already have)
* **Mercury Perihelion Precession Table (`\begin{experimentum}[e:mercury-precession]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Gravitational Light Deflection Table (`\begin{experimentum}[e:light-deflection]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Historical Corrections:** Any historical claims regarding Mach's principle, early general relativity reception, or eclipse observations require exact pre-1955 source citations `[to verify]`.

## 3. Checklist before "Done"
* [ ] Add verified Thomist and Urbano source entries to `treatise/ch06.tex` (and apparatus notes if required) without altering existing physics derivations.
* [ ] Run `./build.sh 3` in `treatise/` and verify PDF build cleanly.
* [ ] Run `python3 check.py` in `treatise/` and confirm zero warnings/errors.
* [ ] Record the run and changes in `treatise/WORKLOG.md`.
* [ ] Update Phase 10 status in `data/mensura_phases.json` (and mirror files if applicable) only after Claude completes review and augmentation.
