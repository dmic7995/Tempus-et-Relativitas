**Status:** DRAFT, awaiting Claude review
**Prepared by:** Gemini
**Target:** `treatise/ch05.tex`, Caput VII, `\label{ch:cosmology}`

## 0. What the chapter has and lacks
* `\section{A World in Flux: Why the Universe Is Not Static}` (`\label{sec:world-flux}`)
* `\section{The Expanding Universe: Hubble's Law and Redshift}` (`\label{sec:hubble-redshift}`)
* `\section{Big Bang Cosmology: Friedmann-Lema\^{i}tre Models and the Hot Early Universe}` (`\label{sec:big-bang}`)
* `\section{The Cosmic Microwave Background and Primordial Nucleosynthesis}` (`\label{sec:cmb-bbn}`)
* `\section{Dark Matter, Dark Energy, and the Concordance Model}` (`\label{sec:concordance}`)
* `\section{Cosmology and Metaphysics: Beginning in Time, Fine-Tuning, and Contingency}` (`\label{sec:cosmology-metaphysics}`)
* Boxes in `treatise/ch05.tex`:
  * `\begin{aeq}[a:cosmological-redshift]`
  * `\begin{aeq}[a:friedmann-equations]`
  * `\begin{aeq}[a:cmb-temperature]`
  * `\begin{aeq}[a:bbn-abundances]`
  * `\begin{aeq}[a:concordance-density]`
  * `\begin{ratio}[r:contingency-cosmology]`
  * `\begin{scholion}[s:beginnings-of-time]`
  * `\begin{experimentum}[e:hubble-distance]`
  * `\begin{experimentum}[e:cmb-anisotropy]`
  * `\begin{exemplum}[x:clock-horizon]`

Despite having `\section{Cosmology and Metaphysics: Beginning in Time, Fine-Tuning, and Contingency}` (`\label{sec:cosmology-metaphysics}`), `\begin{ratio}[r:contingency-cosmology]`, and `\begin{scholion}[s:beginnings-of-time]`, the chapter contains zero citations to or text from St. Thomas Aquinas (or Aristotle as text commented) and zero passages from Fr. Luis Urbano's *Einstein y Santo Tomás* (1926). In addition, `\begin{experimentum}[e:hubble-distance]` and `\begin{experimentum}[e:cmb-anisotropy]` lack printed observational table citations (author, journal, volume, page, year), and any historical claims about cosmological models or pre-1955 reception require explicit source places.

## 1. Thomist and Urbano material (sources checked)
Source rule (one line): Use only pre-1955 Catholic or Scholastic sources (St. Thomas Aquinas, Aristotle as text commented, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with no study questions and no commercial/buy-sell language.

* **Urbano — *Einstein y Santo Tomás* (1926), Cap. II, Art. 1, par. 6 (`book_data.json` section `C2A1`, `seq` item 6) [to verify exact printed paragraph index against `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{The Expanding Universe: Hubble's Law and Redshift}` (`\label{sec:hubble-redshift}`) or `\begin{scholion}[s:beginnings-of-time]`.
  * Question answered: How a relativistic or cosmological metric model of cosmic change differs from an ontological account of temporal succession and motion.
* **Urbano — *Einstein y Santo Tomás* (1926), Cap. II, Art. 3, par. 1 (`book_data.json` section `C2A3`, `seq` item 1) [to verify exact printed paragraph index against `data/book_data.json`]:**
  * Spanish: `[to verify exact quote in data/book_data.json]`
  * English: `[to verify exact quote in data/book_data.json]`
  * Placement: After `\section{Cosmology and Metaphysics: Beginning in Time, Fine-Tuning, and Contingency}` (`\label{sec:cosmology-metaphysics}`) and `\begin{ratio}[r:contingency-cosmology]`.
  * Question answered: Whether physical cosmology can demonstrate an absolute temporal beginning or instead leaves the question of beginning in time to metaphysical and theological principles.
  * Objection and reply: `[to verify from Urbano Cap. II, Art. 3]`
* **St. Thomas Aquinas — *Summa Theologiae*, I, q. 46, a. 2, resp. (Leonine / Marietti manual numbering) [to verify exact Latin string and Marietti/Leonine section number at `https://isidore.co/aquinas/summa/SS/SS046.html`]:**
  * Latin: `mundum non semper fuisse, sola fide tenetur, et demonstrative probari non potest` `[to verify verbatim text on page]`
  * Placement: After `\begin{scholion}[s:beginnings-of-time]` (`\label{sec:cosmology-metaphysics}`).
  * Question answered: Whether a temporal beginning of the world can be demonstrated philosophically from motion/change alone, or is held by faith while philosophical demonstration addresses cause and dependence.
  * Objection and reply: `[to verify exact objection and ad responsum in S. Th. I, q. 46, a. 2]`
* **St. Thomas Aquinas — *In octavo libro Physicorum*, lect. 2 (Marietti ed., lib. 8, lect. 2) [to verify exact Marietti paragraph number and Latin text on `https://isidore.co/aquinas/Physics.htm`]:**
  * Latin: `[to verify exact Latin passage on page]`
  * Placement: After `\section{A World in Flux: Why the Universe Is Not Static}` (`\label{sec:world-flux}`).
  * Question answered: How motion and change in the physical universe presuppose a principle of motion rather than arising from mere non-being or arbitrary convention.

## 2. Proposed additions (only what the chapter does not already have)
* **Hubble Redshift & Distance Table (`\begin{experimentum}[e:hubble-distance]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Cosmic Microwave Background & Anisotropy Table (`\begin{experimentum}[e:cmb-anisotropy]`):** `[table to obtain]` — specify author, journal, volume, page, and year.
* **Historical Corrections:** Any historical attribution of pre-1955 relativistic cosmology models (Einstein 1917, de Sitter, Friedmann, Lemaître) must be checked against primary papers/editions and given exact publication places `[to verify]`.

## 3. Checklist before "Done"
* [ ] Add verified Thomist and Urbano source entries to `treatise/ch05.tex` (and apparatus notes if required) without altering existing physics derivations.
* [ ] Run `./build.sh 3` in `treatise/` and verify PDF build cleanly.
* [ ] Run `python3 check.py` in `treatise/` and confirm zero warnings/errors.
* [ ] Record the run and changes in `treatise/WORKLOG.md`.
* [ ] Update Phase 9 status in `data/mensura_phases.json` (and mirror files if applicable) only after Claude completes review and augmentation.
