# Phase 6 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check/augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (`main`)

---

## 1. Phase Identification & Ledger Alignment
* **Ledger Position:** Phase 6 in `data/mensura_phases.json` (*Michelson–Morley, FitzGerald–Lorentz & Poincaré* / *Pars Prima · Cap. III*, weight `16`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Prior Phase Context:** Follows Phase 5 (*Caput II: Maxwell's Equations & Luminiferous Æther*, `treatise/ch02.tex`) and precedes Phase 7 (*Caput IV: Special Relativity (1905) & Kinematics*, `treatise/ch04.tex`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch03.tex` (Chapter III treatise prose and derivations)
  * `treatise/appchron.tex` (historical chronology of æther drift, Michelson–Morley, Lorentz, FitzGerald, and Poincaré)
  * `treatise/apptheorems.tex` (formal propositions/theorems and philosophical scholia)
  * `data/mensura_phases.json` (27-phase ledger)
  * `data/urbano_status.json` & `data/book_data.json` (Fr. Luis Urbano's *Einstein y Santo Tomás*, 1926, Chapter III alignment)

---

## 2. Historical & Physical Scope (Pre-1955 Grounding)
* **Michelson–Morley Interferometry (1887):** Measures optical path difference under orthogonal arm rotation to test Earth's motion through a stationary luminiferous æther:
  $$\Delta N = \frac{2L}{\lambda}\left(\frac{v^2}{c^2}\right)$$
* **FitzGerald–Lorentz Contraction Hypothesis (1889–1892):** Proposes that physical dimensions along the direction of motion contract relative to transverse dimensions:
  $$L = L_0\sqrt{1 - \frac{v^2}{c^2}} = \frac{L_0}{\gamma}, \qquad \gamma = \frac{1}{\sqrt{1 - v^2/c^2}}$$
* **Lorentz Local Time & Transformation (1895–1904):** Introduces local time $t'$ and the transformation structure reconciling Maxwell's electrodynamics with uniform translation:
  $$t' = \gamma\left(t - \frac{vx}{c^2}\right)$$
* **Poincaré's Relativity & Group Formulation (1898–1905):** Articulates the general principle of relativity for physical laws, critiques conventionalist clock/space synchronization, and frames the invariance group prior to 1905 kinematics.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Methodological Rule:** All theological and philosophical commentary in this phase adheres strictly to **pre-1955 Catholic/Scholastic sources** (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with **no study questions** and **no commercial/buy-sell language**.
* **Hypotheses "Saving the Appearances" vs. Ontological Cause:** Distinguishes mathematical/compensatory hypotheses that account for empirical measurements (such as null fringe shifts or coordinate transformations) from physical/ontological causes (*per se* vs. *per accidens*, *actus* and *potentia*, and the proper object of *philosophia naturalis*).
* **Bridge to Urbano (1926) & *Cursus*:** Cross-references Chapter III of Urbano's *Einstein y Santo Tomás* and aligns terminology with the *Cursus* natural philosophy and *Biologia et Psychologia* (*De potentiis* / composite principles) framework where physical operations and measurements are read alongside substance and accident.

---

## 4. Draft Prose Outline for `treatise/ch03.tex`
1. **§3.1 — From Luminiferous Æther to the Michelson–Morley Null Result:** Why second-order $(v/c)^2$ interferometry was required after first-order aberration and Fizeau/Arago experiments, and how the null result challenged a purely mechanical stationary æther.
2. **§3.2 — The FitzGerald–Lorentz Contraction & Dynamical Compensation:** Physical interpretation of longitudinal vs. transverse arms, cohesive forces, and how compensating contraction restores observational equivalence without settling metaphysical ontology on its own.
3. **§3.3 — Lorentz's Theorem of Corresponding States & Local Time:** Development of local time from 1895 to 1904 and the boundary between electrodynamic invariance and physical time.
4. **§3.4 — Henri Poincaré's Relativity Principle & Conventionalism:** Poincaré's formulation of the relativity postulate, simultaneity via light signals, and the philosophical distinction between empirical convention and physical reality.
5. **§3.5 — *Scholion Thomisticum* (Pre-1955):** Evaluation of compensating hypotheses, measurement instruments (*mensura*), and the limit of quantitative physics in *Einstein y Santo Tomás* (1926) and Scholastic natural philosophy.

---

## 5. Claude Check & Sign-Off Checklist Before Marking `"Done"`
* [ ] Verify all LaTeX labels, symbols, and equation numbering against `treatise/ch03.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Confirm all philosophical/theological citations and remarks are strictly pre-1955 Catholic/Scholastic (including Urbano 1926) with zero study questions or buy/sell phrasing.
* [ ] Augment or expand any drafted sections in `treatise/ch03.tex` and sync `data/mensura_phases.json` / `docs/data/mensura_phases.json` when assigning the final `"Done"` marker.
