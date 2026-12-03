# Phase 11 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (branch `gemini/mensura-phases-09-11-draft`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 11 in `data/mensura_phases.json` (*Light Quanta — Einstein & Compton* / *Pars Secunda · Cap. VIII*, weight `12`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 10 (*Caput VII: Planck & Quantum of Action (1900)*, `treatise/ch07.tex` / `treatise/phase10_draft.md`) and precedes Phase 12 (*Caput IX: Bohr–Sommerfeld Atomic Quantization*, `treatise/ch09.tex`).
* **Primary Treatise & Apparatus Files:** `treatise/ch08.tex` (Chapter VIII treatise prose on light quanta, photoelectric emission, Compton scattering, and scholia), `treatise/ch07.tex` and `treatise/ch09.tex` (transition from Planck's quantum of action to atomic quantization), `treatise/appchron.tex` and `treatise/apptheorems.tex` (chronology and formal propositions/scholia), `data/mensura_phases.json`, `data/urbano_status.json`, and `data/book_data.json` (ledger tracking and alignment with Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926).
* **Governing Workflow Rules (`treatise/PHASE_REVIEW_RULE.md` & `PARALLEL_HANDOFF.md`):** Gemini gathers information and drafts initial phase text across available sources; Claude checks, verifies, and augments/expands the draft before any `"Done"` marker is assigned; all theological and philosophical commentary uses strictly **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Light Quanta, Photoelectric Effect & Compton Scattering Scope (Pre-1955 Grounding)
Where Planck introduced energy quanta in thermal radiation equilibrium, Einstein's 1905 light-quantum analysis examined radiation energy itself in emission, propagation, and interaction with matter. In the photoelectric effect, light of frequency $\nu$ acting on a material surface releases electrons only above a characteristic threshold frequency, with maximum photoelectron kinetic energy governed by the work function $\Phi_0$:
$$K_{\max} = h\nu - \Phi_0$$

Experimental measurements—including Millikan's photoelectric determinations—confirmed the linear frequency dependence and slope tied to Planck's constant $h$. Later X-ray and gamma-ray scattering experiments by Compton demonstrated that scattered radiation exhibits an angle-dependent wavelength increase consistent with relativistic energy and momentum conservation in an elastic collision between a photon and an electron:
$$\Delta\lambda = \lambda' - \lambda = \frac{h}{m_ec}(1 - \cos\theta)$$

Together, photoelectric emission and Compton scattering highlighted the interplay between wave optics and localized quantum energy/momentum exchange in early twentieth-century physics.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
All philosophical and theological remarks in Phase 11 adhere strictly to **pre-1955 Catholic/Scholastic sources** (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), containing **no study questions** and **no commercial/buy-sell language**.

In pre-1955 Scholastic natural philosophy, the fact that different experimental arrangements and mathematical models highlight distinct aspects of physical interaction—such as wave interference on one hand and localized energy/momentum transfer on the other—calls for careful distinction between modes of scientific description and the underlying ontological unity of physical reality. Preserving continuity with Urbano (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy*) keeps experimental evidence and philosophical interpretation well ordered without rash metaphysical claims.

---

## 4. Chapter Draft for `treatise/ch08.tex`

### §8.1 — Localized Light Quanta & the Photoelectric Relation
In 1905, Einstein approached radiation from a statistical and thermodynamic angle, proposing that the energy of light in emission and interaction behaves in localized quanta of magnitude $h\nu$. Applied to the photoelectric effect, this hypothesis explains why the maximum kinetic energy of ejected electrons increases linearly with incident frequency according to $K_{\max} = h\nu - \Phi_0$ rather than depending simply on classical wave intensity. In *Mensura, Numerus, Pondus*, this development is traced as a decisive step that pressed quantum discreteness directly into optical and photoelectric phenomena.

### §8.2 — Compton Scattering & Relativistic Quantum Momentum
Compton scattering carried the quantum analysis of radiation further by showing that scattered short-wavelength radiation shifts in wavelength by $\Delta\lambda = \frac{h}{m_ec}(1 - \cos\theta)$ as a function of scattering angle $\theta$. Treating the interaction kinematically and dynamically via energy and momentum conservation between a quantum of radiation and an electron gave concrete quantitative weight to photon momentum alongside wave-optical phenomena.

### §8.3 — *Scholion Thomisticum* on Light Quanta & Scientific Models (Pre-1955)
Read in the light of pre-1955 Catholic and Thomistic philosophy—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and the preceding *Mensura* chapters)—the emergence of light quanta and Compton scattering illustrates how physical science constructs models to account for distinct classes of empirical phenomena. Careful philosophical judgment distinguishes what experiments measure and how mathematical models correlate observations from deeper ontological questions about corporeal substances and their operative powers, avoiding both uncritical overreach and skepticism.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section labels, symbols, and equation numbers against `treatise/ch08.tex`, `treatise/ch07.tex`, `treatise/ch09.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand derivations, historical citations, and *Scholion Thomisticum* detail to match the surrounding treatise chapters.
* [ ] Verify strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 11 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) after Claude completes review and augmentation.
