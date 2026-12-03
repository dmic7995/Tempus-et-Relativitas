# Phase 11 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (branch `gemini/mensura-phases-09-11-draft`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 11 in `data/mensura_phases.json` (*Light Quanta — Einstein & Compton* / *Pars Secunda · Cap. VIII*, weight `12`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 10 (*Caput VII: Planck & Quantum of Action (1900)*, `treatise/ch07.tex` / `treatise/phase10_draft.md`) and precedes Phase 12 (*Caput IX: Bohr–Sommerfeld Atomic Quantization*, `treatise/ch09.tex`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch08.tex` — Chapter VIII treatise prose on light quanta, photoelectric emission, Compton scattering, and philosophical scholia.
  * `treatise/ch07.tex` & `treatise/ch09.tex` — bridge from Planck's quantum of action into atomic quantization.
  * `treatise/appchron.tex` & `treatise/apptheorems.tex` — chronological entries (1905 light-quantum hypothesis, Millikan measurements, Compton scattering) and formal propositions/scholia.
  * `data/mensura_phases.json`, `data/urbano_status.json` & `data/book_data.json` — ledger tracking and alignment with Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926).
* **Governing Workflow Rules (`treatise/PHASE_REVIEW_RULE.md` & `PARALLEL_HANDOFF.md`):**
  1. Gemini performs information gathering and initial drafting across repository sources and context.
  2. Claude reviews, checks, and augments/expands the draft before final `"Done"` sign-off.
  3. All theological and philosophical commentary uses strictly **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Light Quanta, Photoelectric Effect & Compton Scattering Scope (Pre-1955 Grounding)
* **Einstein's Light-Quantum Hypothesis (1905):**
  * Treats radiation energy in emission, propagation, and absorption/interaction in localized quanta of energy $h\nu$, linked to photoelectric emission threshold and stopping potential:
    $$K_{\max} = h\nu - \Phi_0$$
* **Experimental Confirmation via Photoelectric & Scattering Phenomena:**
  * Linear dependence of maximum photoelectron kinetic energy on frequency $\nu$ (tested by Millikan) and momentum/energy transfer in X-ray/gamma scattering off electrons.
* **Compton Scattering Wavelength Shift:**
  * Elastic scattering shift in wavelength $\Delta\lambda$ as a function of scattering angle $\theta$:
    $$\Delta\lambda = \lambda' - \lambda = \frac{h}{m_ec}(1 - \cos\theta)$$
* **Wave–Corpuscle Tension in Early Quantum Physics:**
  * Highlights how wave interference/diffraction and localized quantum energy/momentum exchange both appear across optical and scattering phenomena.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Strict Pre-1955 Source Boundary:** All philosophical and theological commentary adheres strictly to pre-1955 Catholic/Scholastic sources (St. Thomas Aquinas, Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with **no study questions** and **no commercial/buy-sell language**.
* **Multiplicity of Modes of Description vs. Ontological Unity:**
  * Distinguishes how different physical experiments and mathematical models capture complementary aspects of physical reality without requiring a single classical mechanical picture to exhaust every mode of interaction.
* **Continuity with *Cursus* & Urbano (1926):**
  * Aligns with the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and earlier *Mensura* chapters) and Urbano (1926) to maintain careful philosophical precision.

---

## 4. Comprehensive Section-by-Section Draft for `treatise/ch08.tex`

### §8.1 — Localized Light Quanta & the Photoelectric Relation
Einstein's 1905 light-quantum analysis examined thermodynamic entropy/radiation relations and proposed that energy in radiation processes behaves in localized packets governed by $h\nu$, accounting for the frequency threshold and kinetic energy relation $K_{\max} = h\nu - \Phi_0$ in the photoelectric effect.

### §8.2 — Compton Scattering & Relativistic Quantum Momentum
Compton's scattering measurements demonstrated a wavelength shift $\Delta\lambda = \frac{h}{m_ec}(1 - \cos\theta)$ consistent with energy and momentum conservation between a photon and an electron, reinforcing the corpuscular-momentum aspect of radiation alongside wave optics.

### §8.3 — *Scholion Thomisticum* on Light Quanta & Scientific Models (Pre-1955)
Within pre-1955 Catholic and Thomistic philosophy—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus*—the transition from classical wave-only pictures to light quanta and Compton scattering underscores the care needed when interpreting physical models and experiments, keeping metaphysical principles clear and avoiding unverified extrapolations.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section labels, symbols, and equation numbers against `treatise/ch08.tex`, `treatise/ch07.tex`, `treatise/ch09.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand derivations, historical citations, and *Scholion Thomisticum* detail to match the surrounding treatise chapters.
* [ ] Verify strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 11 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) after Claude completes review and augmentation.
