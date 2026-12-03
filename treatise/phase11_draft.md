**Status:** DRAFT, awaiting Claude review
**Prepared by:** Gemini
**Target:** `treatise/ch07.tex`, Caput IX, `\label{ch:qm}`

## 0. What the chapter has and lacks
* `\section{The Crisis of Classical Mechanics: Blackbody Radiation and Atomic Stability}` (`\label{sec:qm-crisis}`)
* `\section{Planck's Quantum of Action and Einstein's Light Quanta}` (`\label{sec:planck-einstein}`)
* `\section{The Bohr Model and de Broglie Matter Waves}` (`\label{sec:bohr-debroglie}`)
* `\section{The Schr\"{o}dinger Wave Equation and Born's Probability Interpretation}` (`\label{sec:schrodinger-born}`)
* `\section{Heisenberg's Uncertainty Principle and the Copenhagen Interpretation}` (`\label{sec:uncertainty-copenhagen}`)
* `\section{Philosophical Debates: Determinism, Causality, and Reality in Quantum Mechanics}` (`\label{sec:qm-philosophy}`)
* Boxes in `treatise/ch07.tex`:
  * `\begin{aeq}[a:planck-distribution]`
  * `\begin{aeq}[a:photoelectric-compton]`
  * `\begin{aeq}[a:debroglie-schrodinger]`
  * `\begin{aeq}[a:heisenberg-uncertainty]`
  * `\begin{ratio}[r:potentia-probability]`
  * `\begin{scholion}[s:quantum-causality]`
  * `\begin{experimentum}[e:blackbody-photoelectric]`
  * `\begin{experimentum}[e:double-slit-interference]`
  * `\begin{exemplum}[x:electron-diffraction]`

Although the chapter includes `\section{Philosophical Debates: Determinism, Causality, and Reality in Quantum Mechanics}` (`\label{sec:qm-philosophy}`), `\begin{ratio}[r:potentia-probability]`, and `\begin{scholion}[s:quantum-causality]`, it contains no citations to or passages from St. Thomas Aquinas (or Aristotle as text commented) and no passages from Fr. Luis Urbano's *Einstein y Santo Tomás* (1926). In addition, `\begin{experimentum}[e:blackbody-photoelectric]` and `\begin{experimentum}[e:double-slit-interference]` lack printed experimental table citations (author, journal, volume, page, year), and any historical notes on early quantum theory or interpretive debates need verified source places.

## 1. Thomist and Urbano material (sources checked)
Source rule (one line): Use only pre-1955 Catholic or Scholastic sources (St. Thomas Aquinas, Aristotle as text commented, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with no study questions and no commercial/buy-sell language.

* **Urbano — *Einstein y Santo Tomás* (1926), Cap. II, Art. 3 (`book_data.json` section `C2A3`) [to verify exact paragraph number and `seq` index in `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{Philosophical Debates: Determinism, Causality, and Reality in Quantum Mechanics}` (`\label{sec:qm-philosophy}`) or `\begin{scholion}[s:quantum-causality]`.
  * Question answered: How physical laws, probability/statistical regularity, and determinism are treated in pre-1955 Thomistic commentary on modern physics.
* **Urbano — *Einstein y Santo Tomás* (1926), Cap. I, Art. 2 (`book_data.json` section `C1A2`) [to verify exact paragraph number and `seq` index in `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{Planck's Quantum of Action and Einstein's Light Quanta}` (`\label{sec:planck-einstein}`).
  * Question answered: How physical concepts and empirical measurements relate to the philosophical notion of physical reality.
* **St. Thomas Aquinas — *Summa Theologiae*, I, q. 19, a. 8, resp. (Leonine / Marietti manual numbering) [to verify exact Latin text and Marietti/Leonine section number on `https://isidore.co/aquinas/summa/SS/SS019.html`]:**
  * Latin: `[to verify exact Latin passage on page]`
  * Placement: After `\begin{scholion}[s:quantum-causality]` (`\label{sec:qm-philosophy}`).
  * Question answered: How contingent and necessary causes operate in relation to divine providence and the order of things.
  * Objection and reply: `[to verify exact objection and ad responsum in S. Th. I, q. 19, a. 8]`
* **St. Thomas Aquinas — *In duodecim libros Metaphysicorum*, lib. 6, lect. 3 (Marietti ed., lib. 6, lect. 3) [to verify exact Marietti paragraph number and Latin text on `https://isidore.co/aquinas/Metaphysics.htm`]:**
  * Latin: `[to verify exact Latin passage on page]`
  * Placement: After `\begin{ratio}[r:potentia-probability]` (`\label{sec:qm-philosophy}`).
  * Question answered: How *per accidens* occurrences and contingency arise in nature and why they are not simply reducible to necessary first principles.

## 2. Proposed additions (only what the chapter does not already have)
* **Blackbody & Photoelectric Experimental Table (`\begin{experimentum}[e:blackbody-photoelectric]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Double-Slit / Interference Table (`\begin{experimentum}[e:double-slit-interference]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Historical Corrections:** Any historical claims about early quantum models, wave-particle experiments, or pre-1955 debates require verified source citations `[to verify]`.

## 3. Checklist before "Done"
* [ ] Add verified Thomist and Urbano source entries to `treatise/ch07.tex` (and apparatus notes if required) without altering existing physics derivations.
* [ ] Run `./build.sh 3` in `treatise/` and verify PDF build cleanly.
* [ ] Run `python3 check.py` in `treatise/` and confirm zero warnings/errors.
* [ ] Record the run and changes in `treatise/WORKLOG.md`.
* [ ] Update Phase 11 status in `data/mensura_phases.json` (and mirror files if applicable) only after Claude completes review and augmentation.
