# Phase 7 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (`main`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 7 in `data/mensura_phases.json` (*Special Relativity (1905) & Relativistic Kinematics* / *Pars Prima · Cap. IV*, weight `18`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 6 (*Caput III: Michelson–Morley, FitzGerald–Lorentz & Poincaré*, `treatise/ch03.tex` / `treatise/phase06_draft.md`) and precedes Phase 8 (*Caput V: Minkowski Spacetime & Four-Dimensional Geometry*, `treatise/ch05.tex` / `treatise/phase08_draft.md`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch04.tex` — Chapter IV treatise prose, relativistic kinematics derivations, and philosophical scholia.
  * `treatise/ch03.tex` & `treatise/ch05.tex` — adjacent transition from æther/electrodynamic transformations to four-dimensional spacetime geometry.
  * `treatise/appchron.tex` — chronological entries for 1905 electrodynamics/kinematics and pre-1955 relativity commentary.
  * `treatise/apptheorems.tex` — propositions, theorems, and philosophical scholia on measure, time, and physical causality.
  * `data/mensura_phases.json` — 27-phase implementation plan and weighted progress tracker.
  * `data/urbano_status.json` & `data/book_data.json` — Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926), alignment and source mapping.
* **Governing Phase Review Rule (`treatise/PHASE_REVIEW_RULE.md`):**
  1. Gemini performs all information gathering and initial drafting across repository files, notebooks, and context.
  2. Claude checks, verifies, and augments/expands the draft as necessary before final completion.
  3. A `"Done"` marker is assigned only after Claude completes that review/augmentation pass.
  4. All theological and philosophical remarks strictly use **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Historical, Kinematic & Physical Scope (Pre-1955 Grounding)
* **The Two 1905 Postulates:**
  * Principle of relativity: the laws governing physical processes take the same form across inertial frames in uniform relative motion.
  * Constancy of the speed of light in vacuum ($c$) independent of the state of motion of the emitting source.
* **Relativistic Velocity Addition:**
  * Combining velocities along collinear inertial axes without exceeding the invariant speed scale $c$:
    $$u_x' = \frac{u_x - v}{1 - u_x v / c^2}$$
* **Proper Time & Time Dilation:**
  * Relation between proper time interval $d\tau$ along a clock's worldline and coordinate time interval $dt$:
    $$d\tau = \frac{dt}{\gamma} = dt\sqrt{1 - \frac{v^2}{c^2}}, \qquad \gamma = \frac{1}{\sqrt{1 - v^2/c^2}}$$
* **Relativistic Mass–Energy Equivalence:**
  * Relativistic total energy, rest energy, and momentum–energy relation in special relativity:
    $$E = \gamma mc^2, \qquad E_0 = mc^2, \qquad E^2 = (pc)^2 + (mc^2)^2$$
* **Operational Clock Synchrony & Simultaneity:**
  * Light-signal synchronization convention between separated clocks and why simultaneity at a distance depends on relative motion in relativistic kinematics.

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Strict Pre-1955 Source Boundary:** All philosophical and theological commentary relies exclusively on pre-1955 Catholic/Scholastic sources (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with **no study questions** and **no commercial/buy-sell language**.
* **Time as Measure of Motion vs. Metric Coordinate (*Mensura*):**
  * In Aristotelian-Thomistic natural philosophy, time is rooted in real change/motion (*numerus motus secundum prius et posterius*) and measured externally by instruments/clocks (*mensura*). Distinguishing physical change and instrument-based measurement guards against conflating coordinate transformations with metaphysical annihilation of succession.
* **Alignment with Urbano (1926) & *Cursus*:**
  * Cross-references Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and connects with the *Cursus* natural philosophy and *Biologia et Psychologia* (*De potentiis* and composite principles) framework so physical metrics and operational definitions are evaluated alongside substance, accident, and *actus*/*potentia*.

---

## 4. Comprehensive Section-by-Section Draft for `treatise/ch04.tex`

### §4.1 — The 1905 Postulates & Operational Clock Synchrony
Special relativity starts from two foundational postulates: the invariance of physical laws across inertial frames and the invariant speed of light $c$ in vacuum. Because distant events are temporally ordered via signal exchange (such as light signals), clock synchronization across spatially separated points is tied to the speed of signal propagation and the relative motion of frames. In *Mensura, Numerus, Pondus*, this step is examined carefully to separate the operational rule for setting/comparing clocks from the underlying ontological nature of duration and change.

### §4.2 — Lorentz Kinematics, Time Dilation & Velocity Addition
From these postulates follow the Lorentz transformations, relativistic velocity composition $u_x' = (u_x - v)/(1 - u_x v / c^2)$, and the relation between proper time and coordinate time $d\tau = dt/\gamma$. Rather than treating clocks as magical talismans that alter intrinsic being by mere label change, relativistic kinematics shows how measurements taken in frames moving at relative velocity $v$ relate systematically through the Lorentz factor $\gamma = (1 - v^2/c^2)^{-1/2}$.

### §4.3 — Relativistic Momentum, Mass–Energy Equivalence & Dynamics
Extending the kinematic framework to relativistic momentum and energy yields $E = \gamma mc^2$ and rest energy $E_0 = mc^2$, linking inertial resistance, energy transfer, and mass within the dynamical formalism of special relativity. In the treatise's broader *Mensura, Numerus, Pondus* argument, this equivalence clarifies how energetic and ponderable aspects are related quantitatively in physics while still requiring philosophical care before equating physical energy/mass equivalence with a metaphysical elimination of substantial form.

### §4.4 — *Scholion Thomisticum* (Pre-1955)
Within pre-1955 Catholic and Thomistic thought—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and the earlier *Mensura* chapters)—the kinematic and energetic results of 1905 are evaluated with the same measured continuity as the preceding chapters, distinguishing formal mathematical/operational consistency from metaphysical first principles. Measurement (*mensura*) and physical equations govern observable and quantifiable relations in nature, while *philosophia naturalis* and Thomistic metaphysics keep clear the distinction between coordinate measurement, physical causation, and substantial reality.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section headings, symbols, and derivations against `treatise/ch04.tex`, `treatise/ch03.tex`, `treatise/ch05.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand or refine prose passages, mathematical steps, and citations to match the exact style and depth of the surrounding treatise chapters.
* [ ] Confirm strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 7 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) once Claude completes the check and augmentation.
