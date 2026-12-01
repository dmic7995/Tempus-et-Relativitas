# Phase 6 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (`main`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 6 in `data/mensura_phases.json` (*Michelson–Morley, FitzGerald–Lorentz & Poincaré* / *Pars Prima · Cap. III*, weight `16`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 5 (*Caput II: Maxwell's Equations & Luminiferous Æther*, `treatise/ch02.tex`) and precedes Phase 7 (*Caput IV: Special Relativity (1905) & Kinematics*, `treatise/ch04.tex`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch03.tex` — main narrative prose, optical-interferometric analysis, Lorentz/FitzGerald/Poincaré exposition, and *Scholion Thomisticum*.
  * `treatise/appchron.tex` — chronological entries for æther drift, Michelson–Morley (1887), FitzGerald (1889), Lorentz (1892/1895/1904), and Poincaré (1898–1905).
  * `treatise/apptheorems.tex` — formal propositions, theorems, and philosophical scholia linking empirical measurements to Scholastic principles.
  * `data/mensura_phases.json` — 27-phase implementation plan and weighted progress tracker.
  * `data/urbano_status.json` & `data/book_data.json` — Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926), Chapter III alignment and source pagination.
* **Governing Phase Review Rule (`treatise/PHASE_REVIEW_RULE.md`):**
  1. Gemini performs all information gathering and initial drafting across repository files, notebooks, and context.
  2. Claude checks, verifies, and augments/expands the draft as necessary before final completion.
  3. A `"Done"` marker is assigned only after Claude completes that review/augmentation pass.
  4. All theological and philosophical remarks strictly use **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Historical, Experimental & Physical Scope (Pre-1955 Grounding)
* **First-Order vs. Second-Order Optical Tests of the Æther:**
  * Stellar aberration (Bradley) and Fizeau's moving-water experiment tested first-order $(v/c)$ effects, whereas uniform translational motion relative to a stationary æther requires second-order $(v/c)^2$ precision.
* **Michelson–Morley Interferometry (1887):**
  * Compares orthogonal light paths in a rotating interferometer to detect expected fringe shifts under æther drift:
    $$\Delta N = \frac{2L}{\lambda}\left(\frac{v^2}{c^2}\right)$$
  * The observed null (or far smaller-than-classical) result challenged a naive stationary-æther mechanical model without immediately resolving how electrodynamics and mechanics fit together.
* **FitzGerald–Lorentz Length Contraction (1889–1892):**
  * Proposes that a body moving at velocity $v$ through the æther undergoes longitudinal contraction relative to transverse dimensions:
    $$L = L_0\sqrt{1 - \frac{v^2}{c^2}} = \frac{L_0}{\gamma}, \qquad \gamma = \frac{1}{\sqrt{1 - v^2/c^2}}$$
  * Frames contraction dynamically in terms of intermolecular/electromagnetic forces acting on material bodies in motion.
* **Lorentz Local Time & Transformation (1895–1904):**
  * Develops the theorem of corresponding states and local time $t'$ to preserve Maxwellian electrodynamic covariance across inertial frames:
    $$t' = \gamma\left(t - \frac{vx}{c^2}\right)$$
  * Distinguishes *true* / *universal* time from local frame time while preparing the transformation algebra used in early twentieth-century electrodynamics.
* **Henri Poincaré's Principle of Relativity & Conventionalism (1898–1905):**
  * Formulates a general principle of relativity for physical laws, highlights optical clock synchronization and conventional choices in space/time measurement, and treats physical laws/conventions carefully without collapsing ontology into arbitrary nominalism.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Strict Pre-1955 Source Boundary:** All philosophical and theological commentary draws only on pre-1955 Catholic and Scholastic traditions (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with no study questions and no buy/sell language.
* **Saving the Appearances vs. Ontological Truth:**
  * In keeping with Scholastic distinctions regarding hypotheses that "save the appearances" (*S. Th.* I, q. 32, a. 1, ad 2; Urbano 1926), mathematical/compensatory constructs that reproduce measurements are distinct from demonstrations of intrinsic physical or metaphysical causes.
* **Measurement (*Mensura*), Substance, and Powers (*Potentiae*):**
  * Aligns with *Mensura, Numerus, Pondus* (*Sap.* xi. 21) and *Cursus* *Natural Philosophy* + *Biologia et Psychologia* (*De potentiis* and composite principles): quantitative measurements and instrumental readings remain ordered to real corporeal natures, substantial/accidental forms, and operative powers rather than reducing all reality to mere coordinate conventions.

---

## 4. Comprehensive Section-by-Section Draft for `treatise/ch03.tex`

### §3.1 — From Luminiferous Æther to the Michelson–Morley Null Result
By the late nineteenth century, Maxwell's electrodynamics and optical experiments faced a sharp structural tension. First-order optical tests in $(v/c)$ had not overturned a stationary æther hypothesis when paired with Fresnel's drag coefficient, yet Michelson and Morley's 1887 interferometric apparatus probed second-order sensitivity in $(v/c)^2$. Rotating the interferometer through ninety degrees was designed to shift interference fringes by $\Delta N = \frac{2L}{\lambda}(v^2/c^2)$ if Earth moved through a stationary luminiferous medium. The absence of the expected classical shift forced physicists to confront whether the æther was dragged, whether the apparatus itself was affected by its motion, or whether the classical mechanical picture of light propagation required re-examination.

### §3.2 — The FitzGerald–Lorentz Contraction & Dynamical Compensation
To account for the Michelson–Morley null result while retaining an æther medium, FitzGerald (1889) and Lorentz (1892) independently suggested that matter moving through the æther contracts along the direction of motion by the factor $\sqrt{1 - v^2/c^2} = 1/\gamma$. Rather than treating the null result as proof that motion relative to the æther is nonexistent, this hypothesis treats the contraction as a physical/dynamical effect on material dimensions and cohesive forces. In *Mensura, Numerus, Pondus*, this step is examined both for its empirical ingenuity and for its philosophical limits: a compensating contraction explains why an interferometric ruler and optical path offset each other in measurement, while still requiring careful scrutiny of what is being measured and how physical causality operates.

### §3.3 — Lorentz's Theorem of Corresponding States & Local Time
Across his 1895–1904 electrodynamic studies, Lorentz extended the analysis from length contraction to local time, $t' = \gamma(t - vx/c^2)$, establishing transformation relations ("corresponding states") so that the equations of electromagnetism take a consistent form for observers in uniform translation. In the treatise's historical arc, Lorentz's local time marks a decisive transition point: it reveals the mathematical symmetry of electrodynamics under transformation while still preserving a conceptual distinction between transformed coordinates and fundamental physical time.

### §3.4 — Henri Poincaré's Relativity Principle & Conventionalism
Henri Poincaré carried the inquiry further by framing the relativity of motion as a broad physical principle across mechanics and electrodynamics, while probing the operational role of light signals in comparing times at separated locations. At the same time, Poincaré's conventionalism emphasizes the role of human definition and selection in framing scientific postulates and geometry. In the style of *Mensura* and Urbano (1926), Poincaré's analysis sharpens our awareness of how conventions enter physical description while reminding us that physical reality is not merely a product of arbitrary convention.

### §3.5 — *Scholion Thomisticum* (Pre-1955)
Viewed through pre-1955 Scholastic natural philosophy and Fr. Luis Urbano's *Einstein y Santo Tomás* (1926), the sequence from Michelson–Morley through FitzGerald, Lorentz, and Poincaré follows the same sober method as the earlier chapters: distinguishing *ratio cognoscendi* (how we measure and infer via instruments, optical paths, and mathematical models) from *ratio essendi* (the intrinsic ontological constitution of corporeal things). In continuity with the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and the earlier *Mensura* chapters), quantitative measurement (*mensura*) is essential to natural science, yet instruments measure under determinate conditions and abstractions; therefore, experimental null results and coordinate transformations must be read with calm metaphysical discipline—preserving what is genuinely established while refusing both naive mechanical absolutism and skeptical reductionism.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section headings, labels, and equations against `treatise/ch03.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand or refine prose passages, citations, or *Scholion Thomisticum* remarks to match the exact depth of `treatise/ch02.tex` and `treatise/ch04.tex`.
* [ ] Confirm strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 6 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) once Claude completes the check and augmentation.
