# Phase 10 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (branch `gemini/mensura-phases-09-11-draft`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 10 in `data/mensura_phases.json` (*Planck & Quantum of Action (1900)* / *Pars Secunda · Cap. VII*, weight `12`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 9 (*Caput VI: General Relativity & Gravitation*, `treatise/ch06.tex` / `treatise/phase09_draft.md`) and precedes Phase 11 (*Caput VIII: Light Quanta — Einstein & Compton*, `treatise/ch08.tex` / `treatise/phase11_draft.md`).
* **Primary Treatise & Apparatus Files:** `treatise/ch07.tex` (Chapter VII treatise prose opening *Pars Secunda* and scholia), `treatise/ch06.tex` and `treatise/ch08.tex` (transition from relativistic gravitation into quantum theory and light quanta), `treatise/appchron.tex` and `treatise/apptheorems.tex` (chronology and formal propositions/scholia), `data/mensura_phases.json`, `data/urbano_status.json`, and `data/book_data.json` (ledger tracking and alignment with Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926).
* **Governing Workflow Rules (`treatise/PHASE_REVIEW_RULE.md` & `PARALLEL_HANDOFF.md`):** Gemini gathers information and drafts initial phase text across available sources; Claude checks, verifies, and augments/expands the draft before any `"Done"` marker is assigned; all theological and philosophical commentary uses strictly **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Black-Body Thermodynamics & Quantum of Action Scope (Pre-1955 Grounding)
Opening *Pars Secunda* shifts attention from macroscopic field and gravitational geometry to thermal equilibrium radiation and the elementary scale of action. In classical thermodynamics and electrodynamics, electromagnetic radiation inside an isothermal cavity approaches a universal equilibrium distribution independent of wall material, yet applying classical equipartition uniformly across all normal modes produces an unphysical ultraviolet divergence at high frequencies.

To resolve this discrepancy across the full spectrum, Planck introduced a discrete element of energy proportional to oscillation frequency $\nu$ through the quantum of action $h$:
$$E = nh\nu, \qquad h \approx 6.626 \times 10^{-34}\text{ J}\cdot\text{s}$$

With this quantization condition, the equilibrium spectral energy density per unit frequency and unit volume takes the form:
$$u(\nu, T) = \frac{8\pi h\nu^3}{c^3}\frac{1}{e^{h\nu/k_BT} - 1}$$

This expression reproduces empirical black-body measurements across both low-frequency and high-frequency regimes and introduces $h$ as a foundational constant of quantum physics, preparing the way for Einstein's light-quantum hypothesis and atomic quantization.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
All philosophical and theological remarks in Phase 10 adhere strictly to **pre-1955 Catholic/Scholastic sources** (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), containing **no study questions** and **no commercial/buy-sell language**.

In the tradition of *Mensura, Numerus, Pondus* (*Sap.* xi. 21) and Scholastic natural philosophy, *numerus* and *mensura* belong to the order of quantity and measurement, whereas substantial form, *actus* and *potentia*, and composite corporeal nature belong to the metaphysical and natural-philosophical structure of beings. Observing discrete quantum steps in energy exchange or action in physical models does not overturn hylomorphic principles in corporeal substances; rather, it calls for careful distinction between mathematical/statistical descriptions of physical processes and intrinsic ontological principles, in continuity with Urbano (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy*).

---

## 4. Chapter Draft for `treatise/ch07.tex`

### §7.1 — Thermal Radiation & the Failure of Classical Equipartition
As *Pars Secunda* opens, the inquiry turns from relativistic space, time, and gravitation to the thermodynamics of cavity radiation. Classical theory expected energy to be distributed evenly across vibrational modes in thermal equilibrium, yet that assumption led to a high-frequency divergence contradicted by experiment. In *Mensura, Numerus, Pondus*, this breakdown of a purely classical equipartition rule serves as a clear historical marker that continuous classical mechanics alone could not account for radiation equilibrium across all frequencies.

### §7.2 — Planck's Quantum of Action & Spectral Distribution Law
In 1900, Planck formulated the spectral law $u(\nu, T)$ by treating energy exchange in terms of discrete quanta $E = nh\nu$ governed by the constant $h$. Rather than viewing this step merely as an ad hoc curve-fitting device, the treatise traces how the quantum of action $h$ entered the statistical and radiative foundations of physics and opened a new chapter in how energy, frequency, and action are related quantitatively.

### §7.3 — *Scholion Thomisticum* on Quantum Action, Measure & Nature (Pre-1955)
Evaluated according to pre-1955 Catholic and Thomistic principles—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and the earlier *Mensura* chapters)—Planck's quantum of action belongs to the quantitative and physical ordering of nature (*mensura* and *numerus*). A discrete quantum of action in physical formulas does not abolish substantial form, potency and act, or the real order of causes in corporeal nature; instead, it invites careful philosophical discernment so that mathematical formalism and ontological principles are neither conflated nor set in false opposition.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section labels, symbols, and equation numbers against `treatise/ch07.tex`, `treatise/ch06.tex`, `treatise/ch08.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand derivations, historical background, and *Scholion Thomisticum* notes to match the surrounding treatise depth.
* [ ] Verify strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 10 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) after Claude completes review and augmentation.
