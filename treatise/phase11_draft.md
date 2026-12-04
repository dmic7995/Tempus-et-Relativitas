# Phase 11 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch07.tex`; Phase 11 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter IX, *Light Quanta: Einstein, Millikan, Compton* — `treatise/ch07.tex` (`\label{ch:photo}`).

---

## 0. Exact inventory of `treatise/ch07.tex`

Everything below is copied verbatim from `treatise/ch07.tex` (190 lines). There are no `\subsection` commands in `treatise/ch07.tex`.

### `\section` titles
- `\section{Einstein's Argument from Entropy}` (line 10)
- `\section{The Photoelectric Effect}` (line 21)
- `\section{Millikan and the Elementary Charge}` (line 58)
- `\section{Millikan's Verification of Einstein's Equation}` (line 103)
- `\section{Einstein's Fluctuation Formula: the First Sign of Duality}` (line 131)
- `\section{The Compton Effect}` (line 141)

### `\label` names
- `\label{ch:photo}` (line 5)
- `\label{box:einstein-s-photoelectric-equation}` (line 24)
- `\label{eq:photo}` (line 26)
- `\label{fig:phototube}` (line 55)
- `\label{box:millikan-s-oil-drop-balance}` (line 61)
- `\label{eq:oil}` (line 63)
- `\label{fig:oildrop}` (line 100)
- `\label{fig:photo}` (line 128)
- `\label{box:einstein-s-fluctuation-formula}` (line 133)
- `\label{eq:fluct}` (line 135)
- `\label{fig:compton}` (line 158)
- `\label{box:compton-scattering-formula}` (line 161)
- `\label{eq:compton}` (line 163)

### Box environments
- `\begin{aeq}{Einstein's Photoelectric Equation}{Einstein, 1905}\label{box:einstein-s-photoelectric-equation}` (line 24)
- `\begin{exemplum}{violet light on sodium}` (line 31)
- `\begin{aeq}{Millikan's Oil-Drop Balance}{Millikan, 1909--1913}\label{box:millikan-s-oil-drop-balance}` (line 61)
- `\begin{proof}[Derivatio]` (line 67)
- `\begin{exemplum}{a typical drop}` (line 74)
- `\begin{aeq}{Einstein's Fluctuation Formula}{Einstein, 1909}\label{box:einstein-s-fluctuation-formula}` (line 133)
- `\begin{aeq}{Compton Scattering Formula}{Compton, 1923}\label{box:compton-scattering-formula}` (line 161)
- `\begin{proof}[Derivatio]` (line 167)
- `\begin{exemplum}{Compton's molybdenum X-rays scattered at $90^\circ$}` (line 182)
- `\begin{notanda}` (line 188)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch07.tex`:** Einstein's March 1905 entropy argument in the Wien regime ($S - S_0 = (E/h\nu)k\log(V/V_0)$); photoelectric effect (Hertz 1887, Hallwachs 1888, Lenard 1902, Einstein's equation `\label{eq:photo}`, sodium exemplum, phototube diagram `\label{fig:phototube}`); Millikan's oil-drop experiment (1909–1913, `\label{eq:oil}`, Stokes drag 1851, Cunningham correction 1910, $e = 4.774\times 10^{-10}\text{ esu}$, apparatus `\label{fig:oildrop}`); Millikan's 1916 photoelectric test ($h = 6.57\times 10^{-27}\text{ erg s}$, his continued disbelief in light quanta, illustrative plot `\label{fig:photo}`); Einstein's 1909 fluctuation formula (`\label{eq:fluct}`, Salzburg lecture, particle + wave terms); Compton scattering (1923, molybdenum K$\alpha$ X-rays on graphite, `\label{fig:compton}`, `\label{eq:compton}`, relativistic derivation, $90^\circ$ exemplum, Compton–Simon 1925 and Bothe–Geiger 1925 refuting Bohr–Kramers–Slater 1924, G. N. Lewis naming the *photon* in 1926); closing `notanda` on wave vs. particle properties, Bohr's complementarity (`ch:copenhagen`), and the union of relativity (`\eqref{eq:Ep}`) with light quanta.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P., and an unfulfilled cross-reference from Chapter III.** In `treatise/ch01.tex`, the `Ratio Thomistica` box on St. Thomas (*S.Th.* I, q. 67, aa. 2–3: whether light is a body or an active quality) ends with an explicit handoff to this chapter: *"Einstein's light quanta of 1905 (Chapter~\ref{ch:photo}) reopen the question in a form neither side foresaw; it is marked here, not decided."* Chapter IX does not yet pick up that thread.
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **No real-data regression (`regfit.py`) from a printed primary data table.** Notably, the caption of `\label{fig:photo}` (line 127) explicitly warns that its six plotted mercury-arc points *"are computed here from Einstein's equation with a threshold near $4.39\times10^{14}$\,Hz; they illustrate the method rather than reproduce Millikan's data table."* Fitting Millikan's actual printed 1916 data (or Compton's 1923 angular shifts) with `regfit.py` is the natural upgrade.

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's book treats relativity rather than the photoelectric or Compton experiments, and does not mention Millikan or Compton. It does, however, treat the physical status of **light as radiant energy endowed with inertia, momentum (radiation pressure), and weight**—linking Maxwell, Bartoli, Lebedev, Weyl, Einstein, and Planck's quantum theory—which directly informs the philosophical transition from classical wave-disturbance to light quanta carrying energy $h\nu$ and momentum $h/\lambda$.

### 2.2 Verbatim passages from `data/book_data.json`

1. **Light as electromagnetic energy with mass and weight, tied to Einstein and Planck's quanta — `C1A3`, `seq=80`, page `24` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Hay una energía cuya velocidad es máxima: la «luz», la cual se difunde por todo el Universo, con su masa y su peso, como una forma de energía electromagnética<sup>51</sup>. Por otra parte, materia y energía son dos aspectos distintos de una misma entidad física. Esto es lo que llama Levi Civita «principio de identificación», entre materia y energía o también de materialización de la energía o, finalmente, de inercia y peso de la misma energía<sup>52</sup>. Esta concepción de la materia cósmica, hija por igual de Einstein y de la teoría de los «quanta», de Max Planck, nos ofrece un espacio «lleno», porque ningún punto de él carece de energía.
   - **English (`en`):**
     > There is one energy whose velocity is the greatest: “light,” which spreads through the whole Universe, with its mass and its weight, as a form of electromagnetic energy<sup>51</sup>. On the other hand, matter and energy are two distinct aspects of one and the same physical entity. This is what Levi-Civita calls the “principle of identification” between matter and energy, or also of the materialization of energy, or finally, of the inertia and weight of that same energy<sup>52</sup>. This conception of cosmic matter, offspring alike of Einstein and of Max Planck’s “quantum” theory, offers us a “full” space, because no point of it lacks energy.

2. **Radiation pressure (Maxwell, Bartoli, Lebedev) and the inertia of radiant energy — `C3A1`, `seq=59`, page `181` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Teórica y experimentalmente se ha llegado a demostrar la inercia de la energía. Toda radiación, en efecto, según Maxwell predijo para la electricidad y Bartoli para la termodinámica, ejerce una cierta presión hacia atrás sobre la fuente o foco que la emite en una sola dirección, y una presión hacia adelante sobre el obstáculo que la absorbe; a ésta se llama presión de radiación, la cual fue experimentalmente comprobada por Lebedef. La conciliación de estos hechos y predicciones con el principio de Relatividad, ha conducido a Einstein a demostrar la inercia de la energía, que por otra serie de consideraciones estaba ya consolidada43 .
   - **English (`en`):**
     > Theoretically and experimentally, the inertia of energy has been demonstrated. All radiation, indeed, as Maxwell predicted for electricity and Bartoli for thermodynamics, exerts a certain pressure backwards upon the source or focus that emits it in a single direction, and a forward pressure upon the obstacle that absorbs it; this is called radiation pressure, which was experimentally verified by Lebedef. The reconciliation of these facts and predictions with the principle of Relativity led Einstein to demonstrate the inertia of energy, which by another series of considerations was already established<sup class="fn">43</sup>.

3. **The optical field bound to matter and the weight of light (citing Weyl) — `C3A1`, `seq=64`, page `183` (excerpts, verbatim):**
   - **Spanish (`es`):**
     > En este sentido, el campo óptico, por ejemplo, está también ligado a la materia. Como la materia se confunde con el campo, la Mecánica se confunde con la Física. . .
   - **English (`en`):**
     > In this sense, the optical field, for example, is also bound to matter. Since matter merges with the field, Mechanics merges with Physics. . .
   - **Continuation (`C3A1`, `seq=64`, page `183`, verbatim):**
     - **Spanish (`es`):**
       > Pero si la energía es inerte, está sometida a los campos gravitatorios. La luz tiene su peso46 ; el rayo de luz se torcerá o se doblará por efecto de la gravitación.
     - **English (`en`):**
       > But if energy is inert, it is subject to gravitational fields. Light has its weight<sup class="fn">46</sup>; the ray of light will bend or be deflected by the effect of gravitation.

4. **Tenth harmonious conclusion on radiation pressure and inertia of energy — `C3A5b`, `seq=7`, page `199` (verbatim):**
   - **Spanish (`es`):**
     > Décima. La masa no es otra cosa que una forma de manifestarse la energía. La concentración considerable de energía en núcleos más o menos aislados, es causa de que aparezca el fenómeno de inercia de la masa. Hay experimentos delicadísimos que han comprobado la conclusión deducida teóricamente por el Relativismo. No sólo se ha hecho experiencia en el campo de la electricidad (Maxwell), sino también en el de la termodinámica (Bartoli), demostrando la existencia de la presión de radiación.
   - **English (`en`):**
     > Tenth. Mass is nothing other than a form in which energy manifests itself. The considerable concentration of energy in more or less isolated nuclei is the cause of the appearance of the phenomenon of inertia of mass. There are most delicate experiments that have confirmed the conclusion deduced theoretically by Relativity. Not only has experiment been carried out in the field of electricity (Maxwell), but also in that of thermodynamics (Bartoli), demonstrating the existence of radiation pressure.

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Whether light is a body, and light as an active quality (*S.Th.* I, q. 67, aa. 2–3; *In II De anima*, lect. 14, nn. 406–410):** Already verified in `treatise/ch01.tex` and `treatise/SOURCES.csv` (`aquinas-st-i-67-2`, `aquinas-st-i-67-3`, `aristotle-de-anima-418b`): `impossibile est lumen esse corpus`, `illuminatio autem fit in instanti`, `lux est qualitas activa consequens formam substantialem solis`.
  - **How Chapter IX reopens Chapter III's question:** Chapter III showed that Maxwell's waves discarded St. Thomas's empirical premise (instantaneous propagation) while resembling his conclusion (light as a state/determination of a medium rather than a transported body). Chapter IX now shows that neither pure wave nor pure Newtonian corpuscle suffices: in the photoelectric effect (`\eqref{eq:photo}`) and Compton scattering (`\eqref{eq:compton}`), light delivers energy $h\nu$ and momentum $h/\lambda$ in localized, indivisible exchanges with single electrons, while Einstein's 1909 fluctuation formula (`\eqref{eq:fluct}`) shows that *both* the particle term and the wave-interference term are demanded by Planck's law. The classical Thomist distinction between *substance* (body) and *active quality / accident* cannot simply be equated with either classical half of the wave–particle dichotomy; the question must be held open for Chapter XIV (`ch:copenhagen`).
- **Distinction of *lux*, *lumen*, *radius*, *splendor* (*Scriptum super libros Sententiarum*, Book II, d. 13, q. 1, aa. 2–3):** Entry `aquinassent` (Mandonnet, Paris, 1929) is already in `treatise/bib.tex`. **Latin: to check** against Mandonnet (1929).
- **Light in its source, in the medium, and in perception (*S.Th.* I, q. 67, a. 1):** **Latin: to check** against the Leonine edition (vol. 4, Rome, 1888).
- **Saving the appearances vs. physical hypothesis (*S.Th.* I, q. 32, a. 1, ad 2; *Super Boetium De Trinitate*, q. 5, a. 3, ad 6):** Both already in `treatise/SOURCES.csv` (`aquinas-st-1-32-1-ad2`, `aquinas-boeth-5-3-ad6`) and `treatise/bib.tex` (`aquinasboeth`, Maurer 1953). Directly relevant to two historical facts in `ch07.tex`: Einstein called his 1905 light-quantum paper a "heuristic point of view" (*heuristischer Gesichtspunkt*), and Millikan in 1916 confirmed Einstein's linear equation to half a percent while declaring its semi-corpuscular physical hypothesis untenable—until Compton (1923), Compton–Simon (1925), and Bothe–Geiger (1925) eliminated the statistical escape route of Bohr–Kramers–Slater (1924).

### 2.4 Proposed placement in `treatise/ch07.tex`

Add a `thomistica` (*Ratio Thomistica*) box at the end of `\section{The Compton Effect}` (immediately before `\begin{notanda}`), titled to echo Chapter III's box (e.g., *light as quality, wave, and quantum*), explicitly cross-referencing Chapter III's `Ratio Thomistica` (`\emph{S.\,Th.}` I, q. 67, aa. 2–3), summarizing Urbano's notes on radiation pressure and the inertia of light (`C3A1` seq 59, `C3A5b` seq 7), and marking why the photon reopens the classical question of substance vs. active quality without prematurely deciding it.

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data regression (`regfit.py`) on Millikan (1916) or Compton (1923):**
   - **Primary target (Millikan 1916):** Replace or complement the illustrative computed points in `\label{fig:photo}` with a `regfit.py` linear regression on Millikan's actual printed sodium stopping-potential measurements across the mercury-arc spectral lines in R. A. Millikan, "A direct photoelectric determination of Planck's '$h$'," *Phys. Rev.* 7, 355–388 (1916) (`millikan1916` already in `bib.tex`), extracting $h/e$ and $\nu_0$ with residuals.
   - **Alternative/additional target (Compton 1923):** Fit the peak wavelength shifts $\Delta\lambda$ against $1 - \cos\theta$ from A. H. Compton, *Phys. Rev.* 21, 483–502 (1923) (`compton1923` already in `bib.tex`).
   - *Rule:* Obtain the printed 1916 or 1923 data table directly from the primary paper before writing any number; no numbers from memory.
2. **Brief historical note on Einstein's 1916/1917 directed momentum of the light quantum:** In "Zur Quantentheorie der Strahlung" (*Mitt. Phys. Ges. Zürich* 16, 47, 1916; *Phys. Z.* 18, 121, 1917 — primary reference to verify and add to `bib.tex`, already noted in `appchron.tex` line 61 for $A$ and $B$ coefficients), Einstein proved from thermal equilibrium of molecules in a radiation field that an emitted quantum $h\nu$ must carry directed momentum $p = h\nu/c = h/\lambda$, rather than radiating as a spherical wave. Including a short paragraph bridges `\section{Einstein's Fluctuation Formula: the First Sign of Duality}` and `\section{The Compton Effect}` (where $p = h/\lambda$ is used directly in the proof of `\eqref{eq:compton}`).
3. **Note on the oil-drop air-viscosity discrepancy (pre-1955 only):** `ch07.tex` line 78 notes that the small difference between Millikan's 1913 value ($4.774\times 10^{-10}\text{ esu}$) and the later value arose chiefly from his air-viscosity constant. If expanded, cite only pre-1955 primary sources (e.g., E. Bäcklin 1928, J. A. Bearden 1931, R. T. Birge 1941 — all exact citations to verify before adding).

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*Scriptum super Sent.*, II, d. 13, q. 1, aa. 2–3; *S.Th.* I, q. 67, a. 1) and cross-check with `ch01.tex` (*S.Th.* I, q. 67, aa. 2–3, already verified).
- [ ] Obtain printed Millikan (1916) data table (and/or Compton 1923) for §3 real-data regression with `regfit.py`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch07.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 11 `Done` in `data/mensura_phases.json` only after Claude's final pass.
