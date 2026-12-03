# Phase 10 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (branch `gemini/mensura-phases-09-11-draft`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 10 in `data/mensura_phases.json` (*Planck & Quantum of Action (1900)* / *Pars Secunda · Cap. VII*, weight `12`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 9 (*Caput VI: General Relativity & Gravitation*, `treatise/ch06.tex` / `treatise/phase09_draft.md`) and precedes Phase 11 (*Caput VIII: Light Quanta — Einstein & Compton*, `treatise/ch08.tex` / `treatise/phase11_draft.md`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch07.tex` — Chapter VII treatise prose opening *Pars Secunda* with black-body radiation, Planck's quantum hypothesis, and philosophical scholia.
  * `treatise/ch06.tex` & `treatise/ch08.tex` — transition from relativistic gravitation into the quantum domain and light quanta.
  * `treatise/appchron.tex` & `treatise/apptheorems.tex` — chronological entries for 1900 black-body/quantum milestones and formal propositions/scholia.
  * `data/mensura_phases.json`, `data/urbano_status.json` & `data/book_data.json` — ledger tracking and alignment with Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926).
* **Governing Workflow Rules (`treatise/PHASE_REVIEW_RULE.md` & `PARALLEL_HANDOFF.md`):**
  1. Gemini performs information gathering and initial drafting across repository sources and context.
  2. Claude reviews, checks, and augments/expands the draft before final `"Done"` sign-off.
  3. All theological and philosophical commentary uses strictly **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Black-Body Thermodynamics & Quantum of Action Scope (Pre-1955 Grounding)
* **Black-Body Radiation & Classical Limits:**
  * Thermal equilibrium radiation in a cavity; Wien's displacement/distribution behavior at high frequency and Rayleigh–Jeans equipartition behavior at low frequency, exposing the classical ultraviolet divergence.
* **Planck's Energy Quantum & Action Constant ($h$):**
  * Quantization of energy exchange/oscillator elements in terms of frequency $\nu$ and Planck's constant $h$:
    $$E = nh\nu, \qquad h \approx 6.626 \times 10^{-34}\text{ J}\cdot\text{s}$$
* **Planck Black-Body Spectral Energy Density:**
  * Spectral distribution resolving the ultraviolet discrepancy across frequencies and temperatures:
    $$u(\nu, T) = \frac{8\pi h\nu^3}{c^3}\frac{1}{e^{h\nu/k_BT} - 1}$$
* **Historical Transition into *Pars Secunda*:**
  * Marks the emergence of a fundamental quantum of action in physics and sets the stage for Einstein's light-quantum analysis and subsequent quantum theory.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Strict Pre-1955 Source Boundary:** All philosophical and theological remarks draw strictly on pre-1955 Catholic/Scholastic sources (St. Thomas Aquinas, Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with **no study questions** and **no commercial/buy-sell language**.
* **Quantity, Discreteness & *Mensura*:**
  * In *Mensura, Numerus, Pondus* (*Sap.* xi. 21) and Scholastic natural philosophy, *numerus* and *mensura* belong fundamentally to the category of quantity; recognizing discrete quantum steps in physical exchange does not require abandoning *actus*/*potentia* or hylomorphic principles in corporeal substances.
* **Continuity with *Cursus* & Urbano (1926):**
  * Connects with the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and earlier *Mensura* chapters) and Urbano (1926) to keep physical models and metaphysical principles clearly distinguished.

---

## 4. Comprehensive Section-by-Section Draft for `treatise/ch07.tex`

### §7.1 — Thermal Radiation & the Failure of Classical Equipartition
Examining cavity radiation highlights the contrast between low-frequency classical expectations and high-frequency behavior where classical equipartition predicts an unphysical divergence. This tension prepared the ground for Planck's 1900 formulation.

### §7.2 — Planck's Quantum of Action & Spectral Distribution Law
By introducing energy elements proportional to frequency ($E = nh\nu$) and the action constant $h$, Planck obtained the spectral energy density $u(\nu, T)$ matching black-body measurements across regimes. In *Mensura, Numerus, Pondus*, this marks a pivotal shift in how energy exchange and action are quantified in modern physics.

### §7.3 — *Scholion Thomisticum* on Quantum Action, Measure & Nature (Pre-1955)
Read through pre-1955 Catholic and Thomistic philosophy—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus*—the appearance of Planck's constant $h$ in black-body radiation is treated as a physical-mathematical breakthrough in describing action and energy exchange, while leaving intact the distinction between quantitative physical laws and metaphysical principles of being.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section labels, symbols, and equation numbers against `treatise/ch07.tex`, `treatise/ch06.tex`, `treatise/ch08.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand derivations, historical background, and *Scholion Thomisticum* notes to match the surrounding treatise depth.
* [ ] Verify strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 10 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) after Claude completes review and augmentation.
