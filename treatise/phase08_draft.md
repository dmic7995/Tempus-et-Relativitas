# Phase 8 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT — Awaiting Claude check & augmentation before `"Done"` marker is assigned.
**Prepared by:** Gemini (information gathering & initial drafting)
**Target Repository:** `dmic7995/Tempus-et-Relativitas` (`main`)

---

## 1. Phase Identification, Ledger Alignment & Workflow Rules
* **Ledger Position:** Phase 8 in `data/mensura_phases.json` (*Minkowski Spacetime & Four-Dimensional Geometry* / *Pars Prima · Cap. V*, weight `14`, status `Planned` pending Claude review and final `"Done"` sign-off).
* **Adjacent Treatise Phases:** Follows Phase 7 (*Caput IV: Special Relativity (1905) & Kinematics*, `treatise/ch04.tex` / `treatise/phase07_draft.md`) and precedes Phase 9 (*Caput VI: General Relativity & Gravitation*, `treatise/ch06.tex`).
* **Primary Treatise & Apparatus Files:**
  * `treatise/ch05.tex` — Chapter V treatise prose, four-dimensional spacetime formulation, interval geometry, and philosophical scholia.
  * `treatise/ch04.tex` & `treatise/ch06.tex` — transition from 1905 relativistic kinematics to curved-spacetime gravitation and cosmology.
  * `treatise/appchron.tex` — chronological entries for Minkowski's 1907–1908 spacetime formulation and early relativity reception.
  * `treatise/apptheorems.tex` — propositions, theorems, and philosophical scholia on measure, succession, and physical reality.
  * `data/mensura_phases.json` — 27-phase implementation plan and weighted progress tracker.
  * `data/urbano_status.json` & `data/book_data.json` — Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926), alignment and source mapping.
* **Governing Phase Review Rule (`treatise/PHASE_REVIEW_RULE.md`):**
  1. Gemini performs all information gathering and initial drafting across repository files, notebooks, and context.
  2. Claude checks, verifies, and augments/expands the draft as necessary before final completion.
  3. A `"Done"` marker is assigned only after Claude completes that review/augmentation pass.
  4. All theological and philosophical remarks strictly use **pre-1955 Catholic/Scholastic sources**, with **zero study questions** and **zero commercial/buy-sell language**.

---

## 2. Geometric, Relativistic & Physical Scope (Pre-1955 Grounding)
* **Spacetime Interval & Minkowski Metric:**
  * Four-dimensional interval combining temporal and spatial coordinates with signature $(-+++)$:
    $$ds^2 = -c^2dt^2 + dx^2 + dy^2 + dz^2 = \eta_{\mu\nu}dx^\mu dx^\nu$$
* **Causal Interval Classification & Light-Cone Structure:**
  * Timelike ($ds^2 < 0$), lightlike/null ($ds^2 = 0$), and spacelike ($ds^2 > 0$) intervals relative to the causal light-cone.
* **Four-Velocity & Four-Momentum Norm:**
  * Covariant four-velocity and invariant mass–momentum relation:
    $$U^\mu = \frac{dx^\mu}{d\tau}, \qquad p_\mu p^\mu = -m^2c^2$$
* **Geometric Reformulation vs. Physical Dynamics:**
  * How Minkowski's four-dimensional representation unifies Lorentz transformations and invariant norms while preparing the transition toward General Relativity (`treatise/ch06.tex`).

---

## 3. Scholastic & Thomistic Methodological Notes (Pre-1955 Only)
* **Strict Pre-1955 Source Boundary:** All philosophical and theological commentary relies exclusively on pre-1955 Catholic/Scholastic sources (St. Thomas Aquinas, classical Aristotelian-Thomistic natural philosophy, and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926), with **no study questions** and **no commercial/buy-sell language**.
* **Successive Duration vs. Spatialized "Block" Metaphors:**
  * In pre-1955 Scholastic natural philosophy—and in *Mensura, Numerus, Pondus*—real physical becoming and temporal succession are not erased by representing worldlines or intervals in a four-dimensional mathematical manifold (*ens rationis* / geometric representation vs. real physical succession).
* **Alignment with Urbano (1926) & *Cursus*:**
  * Cross-references Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and connects with the *Cursus* natural philosophy and *Biologia et Psychologia* (*De potentiis* and composite principles) framework so physical metrics and operational definitions are kept in proper order alongside substance, accident, and *actus*/*potentia*.

---

## 4. Comprehensive Section-by-Section Draft for `treatise/ch05.tex`

### §5.1 — The Four-Dimensional Continuum & Invariant Interval
Building on relativistic kinematics, Minkowski reformulated space and time through an invariant four-dimensional interval $ds^2 = -c^2dt^2 + dx^2 + dy^2 + dz^2$. While individual spatial and temporal coordinate differences shift under Lorentz transformations between inertial frames, the spacetime interval provides a geometric invariant across those transformations.

### §5.2 — Light-Cone Causality & Four-Vectors
The sign of $ds^2$ partitions spacetime separations into timelike, lightlike, and spacelike regions bounded by the light-cone, while four-vectors such as $U^\mu = dx^\mu/d\tau$ and four-momentum $p^\mu$ express dynamical conservation and mass-shell invariance ($p_\mu p^\mu = -m^2c^2$) compactly. In *Mensura, Numerus, Pondus*, this formalism is treated as a powerful mathematical instrument of physical physics whose physical meaning depends on the concrete physical quantities and causal relations it models.

### §5.3 — *Scholion Thomisticum* on Spacetime & Successive Reality (Pre-1955)
From the perspective of pre-1955 Catholic and Thomistic philosophy—including Fr. Luis Urbano's *Einstein y Santo Tomás* (1926) and the *Cursus* (*Biologia et Psychologia* on composite principles and *De potentiis*, alongside *Natural Philosophy* and the earlier *Mensura* chapters)—a four-dimensional geometric representation of intervals and worldlines is read with the same steady continuity as the preceding chapters, without turning successive physical duration into a static, non-successive reality. Mathematical modeling abstracts from actualized succession and material change; preserving the distinction between mathematical/geometric representation and real physical change (*mensura* vs. *esse*) keeps the philosophical reading of relativity clear and disciplined.

---

## 5. Claude Check & Augmentation Checklist Before Marking `"Done"`
* [ ] Cross-check section headings, symbols, and derivations against `treatise/ch05.tex`, `treatise/ch04.tex`, `treatise/ch06.tex`, `treatise/appchron.tex`, and `treatise/apptheorems.tex`.
* [ ] Expand or refine prose passages, mathematical steps, and citations to match the exact style and depth of the surrounding treatise chapters.
* [ ] Confirm strictly pre-1955 Catholic/Scholastic sources, zero study questions, and zero buy/sell language.
* [ ] Update Phase 8 status to `"Done"` in `data/mensura_phases.json` (and mirror files if applicable) once Claude completes the check and augmentation.
