# Phase 12 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch08.tex`; Phase 12 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter X, *Rutherford, Bohr and Sommerfeld* — `treatise/ch08.tex` (`\label{ch:bohr}`).

---

## 0. Exact inventory of `treatise/ch08.tex`

Everything below is copied verbatim from `treatise/ch08.tex` (212 lines). There are no `\subsection` commands in `treatise/ch08.tex`.

### `\section` titles
- `\section{The Nuclear Atom}` (line 17)
- `\section{Bohr's Postulates}` (line 57)
- `\section{The Correspondence Principle}` (line 142)
- `\section{Sommerfeld's Relativistic Fine Structure}` (line 149)
- `\section{The Crisis of the Old Quantum Theory}` (line 207)

### `\label` names
- `\label{ch:bohr}` (line 5)
- `\label{box:rydberg-formula}` (line 9)
- `\label{eq:rydberg}` (line 11)
- `\label{box:rutherford-scattering-formula}` (line 19)
- `\label{eq:rutherford}` (line 21)
- `\label{fig:rutherford}` (line 54)
- `\label{box:bohr-radius-and-energy-levels-of-hydrogen}` (line 70)
- `\label{eq:bohr}` (line 72)
- `\label{box:theoretical-rydberg-constant}` (line 91)
- `\label{eq:rinfty}` (line 93)
- `\label{fig:levels}` (line 122)
- `\label{fig:franckhertz}` (line 139)
- `\label{box:wilson-sommerfeld-quantum-conditions}` (line 151)
- `\label{eq:wilsonsommerfeld}` (line 153)
- `\label{box:sommerfeld-fine-structure-formula}` (line 163)
- `\label{eq:sommerfeld}` (line 165)
- `\label{fig:orbits}` (line 204)

### Box environments
- `\begin{aeq}{Rydberg Formula}{Balmer, 1885; Rydberg, 1888}\label{box:rydberg-formula}` (line 9)
- `\begin{aeq}{Rutherford Scattering Formula}{Rutherford, 1911}\label{box:rutherford-scattering-formula}` (line 19)
- `\begin{exemplum}{how close the $\alpha$-particle comes}` (line 25)
- `\begin{postulatum}[Stationary states]` (line 59)
- `\begin{postulatum}[Frequency condition]` (line 62)
- `\begin{postulatum}[Quantization]` (line 65)
- `\begin{aeq}{Bohr Radius and Energy Levels of Hydrogen}{Bohr, 1913}\label{box:bohr-radius-and-energy-levels-of-hydrogen}` (line 70)
- `\begin{proof}[Derivatio]` (line 76)
- `\begin{exemplum}{the ground state, and ionization}` (line 86)
- `\begin{aeq}{Theoretical Rydberg Constant}{Bohr, 1913}\label{box:theoretical-rydberg-constant}` (line 91)
- `\begin{exemplum}{the red line H$\alpha$}` (line 97)
- `\begin{aeq}{Wilson--Sommerfeld Quantum Conditions}{Wilson, 1915; Sommerfeld, 1915}\label{box:wilson-sommerfeld-quantum-conditions}` (line 151)
- `\begin{exemplum}{recovering Planck's oscillator and Bohr's orbit}` (line 157)
- `\begin{aeq}{Sommerfeld Fine-Structure Formula}{Sommerfeld, 1916}\label{box:sommerfeld-fine-structure-formula}` (line 163)
- `\begin{exemplum}{the splitting of the $n = 2$ level}` (line 174)
- `\begin{notanda}` (line 210)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch08.tex`:** Empirical spectral arithmetic (Balmer 1885, Rydberg 1888, `\label{eq:rydberg}`, Ritz 1908 combination principle); Geiger–Marsden (1909, 1913) and Rutherford's nuclear atom and scattering cross-section (`\label{eq:rutherford}`, `\label{fig:rutherford}`, Larmor 1897 radiative-collapse paradox); Bohr's three 1913 postulates, Bohr radius and hydrogen energy levels (`\label{eq:bohr}`, derivation and ionization exemplum), theoretical Rydberg constant (`\label{eq:rinfty}`, H$\alpha$ exemplum, reduced-mass correction for He$^+$), energy-level diagram (`\label{fig:levels}`), Franck–Hertz experiment (1914, schematic `\label{fig:franckhertz}`); Bohr's correspondence principle (1918/1920); Wilson–Sommerfeld quantum conditions (`\label{eq:wilsonsommerfeld}`, 1915; Ehrenfest 1916 adiabatic invariants) and Sommerfeld's relativistic fine-structure formula (`\label{eq:sommerfeld}`, 1916; Paschen 1916; exact agreement with Dirac 1928; orbital figure `\label{fig:orbits}`); crisis of the old quantum theory by 1923–25 (intensities, helium, anomalous Zeeman effect); closing `notanda` on suspension of classical causation, Einstein's 1916–17 $A$ and $B$ coefficients and spontaneous emission, and the question of causes in atomic transitions.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** The closing `notanda` directly raises classical philosophical problems—discontinuous transitions without an intermediate path, atomic stability, and whether spontaneous transitions are uncaused—without engaging St. Thomas's distinctions between continuous local motion (*motus*) and instantaneous change (*mutatio*), virtual presence of parts in a composite (*De mixtione elementorum*), and causation vs. chance (*In II Phys.*, lect. 8–10).
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **No real-data regression (`regfit.py`)** from a printed primary data table (e.g. Geiger and Marsden 1913 gold-foil scattering counts vs. $1/\sin^4(\theta/2)$, or Balmer/Ångström hydrogen wavelengths). Note also that `\label{fig:franckhertz}` is explicitly marked "drawn schematically" (line 138).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's 1926 volume examines relativity rather than atomic spectroscopy, so he does not treat Bohr's postulates, Franck–Hertz, or Sommerfeld's fine-structure formula. He does, however, cite Bohr (via Dr. Blas Cabrera) on relativistic energy loss of radioactive particles penetrating matter (`C3A1`, `seq=32`), quote Eddington's image of the solid table as a planetary-scale collection of swiftly moving electrons (`C2A6`, `seq=13`), quote Weyl on the atomic structure of matter and field energy (`C3A1`, `seq=60`), and expound St. Thomas's doctrine of generation, corruption, and cosmic causal concatenation "from the most distant star to the most hidden atom" (`C3A5`, `seq=5` and `seq=15`).

### 2.2 Verbatim passages from `data/book_data.json`

1. **Citation of Bohr on relativistic mass and radioactive particles — `C3A1`, `seq=32`, page `175` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > «Las expresiones de estas dos masas Ml y Mt en función de vc se han podido confirmar experimentalmente. La primera, mediante ciertas relaciones establecidas por Bohr para la pérdida de energía que una partícula16 de las sustancias radioactivas sufre al penetrar en la materia, y la segunda, por experimentos directos bastante numerosos, realizados con electrones negativos, dotados de un rápido movimiento [ vc comprendido entre 0,2 y 0,8]. La confirmación experimental de este segundo caso es mucho más perfecta que en el primero»17 .
   - **English (`en`):**
     > ‘The expressions of these two masses \(M_l\) and \(M_t\) as a function of \(\frac{v}{c}\) have been confirmed experimentally. The first, by means of certain relations established by Bohr for the energy loss that a particle<sup>16</sup> from radioactive substances suffers upon penetrating into matter, and the second, by quite numerous direct experiments carried out with negative electrons endowed with rapid motion [\(\frac{v}{c}\) comprised between 0.2 and 0.8]. The experimental confirmation of this second case is much more perfect than in the first’<sup>17</sup>.

2. **Eddington's nuclear-atomic image of the solid table — `C2A6`, `seq=13`, page `157` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > ¿Es, por ventura, desatino decir que esta mesa sólida en que estoy escribiendo es una colección de electrones que se menean con velocidades prodigiosas en espacios vacíos que relativamente a las dimensiones electrónicas son tan grandes como los que existen entre los planetas del sistema solar?
   - **English (`en`):**
     > Is it, perchance, absurd to say that this solid table on which I am writing is a collection of electrons moving with prodigious velocities in empty spaces that relatively to the electronic dimensions are as great as those existing between the planets of the solar system?

3. **Atoms and electrons as concentrations of energy rather than rigid classical billiard balls — `C3A1`, `seq=60`, page `182` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Tras un largo proceso analítico, reconocemos ahora que la energía potencial contenida en el cuerpo material es origen de esta inercia. . . ; y aún podemos afirmar que no subsiste la misma porción de materia en diferentes instantes. . . ; lo que llamamos materia es, en su esencia, atómica, porque no tenemos costumbre de considerar la energía difusa en el campo como un campo material.
   - **English (`en`):**
     > After a long analytical process, we now recognise that the potential energy contained in the material body is the origin of this inertia. . . ; and we may even affirm that the same portion of matter does not persist at different instants. . . ; what we call matter is, in its essence, atomic, because we are not accustomed to regarding the energy diffused in the field as a material field.

4. **Scholastic analysis of change (forms entering and exiting potency) and causal unity down to the atom — `C3A5`, `seq=5` (page `190`) and `seq=15` (page `192`):**
   - **`C3A5`, `seq=5`, page `190` (opening sentences, verbatim) — Spanish (`es`):**
     > En todo movimiento aparecen y desaparecen los elementos integrantes, porque hay siempre una generación y una corrupción, hablando en términos de Escuela. Si el movimiento es una alteración o un crecimiento o una disminución, claro es que aparece una cosa y desaparece otra, saliendo y entrando en la potencialidad de la materia esas formas que se pierden mientras se adquieren otras.
   - **`C3A5`, `seq=5`, page `190` (opening sentences, verbatim) — English (`en`):**
     > In every movement the integrating elements appear and disappear, because there is always a generation and a corruption, speaking in scholastic terms. If the movement is an alteration or a growth or a diminution, it is clear that one thing appears and another disappears, those forms that are lost exiting and entering the potentiality of matter while others are acquired.
   - **`C3A5`, `seq=15`, page `192` (full) — Spanish (`es`):**
     > No quedaría completa nuestra exposición de las doctrinas tomistas referentes al movimiento si no abarcáramos la visión de conjunto, esas series de movimientos que se enlazan constantemente en el Universo, desde el astro más lejano al átomo más escondido. Ninguno de esos movimientos es independiente. La ciencia moderna busca ansiosamente la fórmula integral de todas energías cósmicas, para ver si nos acercamos a su degradación. El metafísico vislumbra la cuestión desde su atalaya, y tras de una inspección muy detenida, acaba por ver, en la lejanía del horizonte inmenso, resplandores de la Divinidad.
   - **`C3A5`, `seq=15`, page `192` (full) — English (`en`):**
     > Our exposition of the Thomistic doctrines concerning movement would not be complete if we did not encompass the vision of the whole, those series of movements that are constantly linked together in the Universe, from the most distant star to the most hidden atom. None of those movements is independent. Modern science anxiously seeks the integral formula of all cosmic energies, to see if we are approaching their degradation. The metaphysician glimpses the question from his watchtower, and after a most careful inspection, ends by seeing, in the distance of the immense horizon, splendors of the Divinity.

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Continuous motion (*motus*) vs. instantaneous change (*mutatio subita*) (*In V Phys.*, lect. 2–3; *In VI Phys.*, lect. 5–6; *In VIII Phys.*, lect. 16):** St. Thomas distinguishes local motion, which is necessarily continuous and traverses intermediate places in time, from instantaneous mutations (such as substantial change or the reception of certain qualitative forms), which occur without an intermediate state in time. **Latin: to check** against the Leonine edition (vol. 2, Rome, 1884). Directly illuminates Bohr's first and second postulates: the paradox of a "jump without a path between" arises because the old quantum theory tries to depict a discrete change of atomic state using the classical picture of a planet in continuous local orbit.
- **Unity of a natural composite and virtual presence of elements (*De mixtione elementorum*, `aquinasmix` already in `treatise/bib.tex`):** How parts (elements) remain in a unified natural body not as mere mechanical aggregates but virtually (*virtute*), ordered under one substantial form. **Latin: to check** against the Leonine / Marietti text (Opuscula Philosophica, Turin, 1954). Bears on why an atom of hydrogen or mercury exhibits stable, species-defining energy levels and spectral fingerprints rather than arbitrary classical orbits.
- **Causation, chance, and indeterminacy (*In II Phys.*, lect. 8–10; *S.Th.* I, q. 116, a. 1; *In VI Metaph.*, lect. 3):** Chance (*casus* / *fortuna*) in Aristotle and St. Thomas is not an uncaused event *simpliciter*, but an incidental intersection or lack of a *per se* determinate cause at the level of particular secondary causes, while remaining ordered under universal causality. **Latin: to check** against Leonine ed. (1884/1889) and Marietti (1915/1950). Directly engages the closing `notanda` on Einstein's 1916–17 spontaneous emission.
- **Pre-1955 Thomist secondary context already in `treatise/bib.tex` (passages to verify before citing):** É. Hugon, O.P., *Cursus philosophiae thomisticae*, vol. 2 (*Philosophia naturalis*, 1902–1907, `hugon1906`); J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV).

### 2.4 Proposed `Ratio Thomistica` box for `treatise/ch08.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `\section{The Crisis of the Old Quantum Theory}` (line 210).

```tex
\begin{thomistica}{stationary states, sudden transitions, and the stability of species}
The old quantum theory broke down because it joined two incompatible pictures: an electron travelling along a classical mechanical orbit in space, and discrete ``leaps'' between stationary states with no path between them. Classical Thomist natural philosophy did not possess quantum mechanics, yet it already distinguished two kinds of change that mechanistic physics had collapsed into one: continuous local motion (\emph{motus}), which must pass through every intermediate place in time, and instantaneous change (\emph{mutatio}), by which a subject passes from one state or form to another without traversing an intermediate series (\emph{In V Phys.}, lect.~2--3; \emph{In VI Phys.}, lect.~5--6) \cite{aquinasphys}. What looked scandalous to nineteenth-century mechanics---that an atom should possess fixed, discrete characteristic states rather than a continuum of arbitrary planetary orbits---is closer to the classical doctrine of natural species and substantial unity (\emph{De mixtione elementorum}) \cite{aquinasmix}, where the properties of a body follow from its form rather than from accidental initial conditions.

The deeper difficulty noted below---Einstein's discovery (1916--17) that spontaneous transitions occur with fixed probabilities and no specified mechanical trigger---touches the principle of causality itself. For St.~Thomas, what appears as chance (\emph{casus}) at the level of particular proximate causes is not an event without any cause, but an event lacking a determinate \emph{per se} cause within the partial order considered (\emph{In II Phys.}, lect.~8--10; \emph{S.~Th.}\ I, q.~116, a.~1) \cite{aquinasst}; as Fr.~Urbano stresses, no movement in the universe, ``from the most distant star to the most hidden atom,'' stands wholly outside the order of causes (\emph{Einstein y Santo Tomás}, ch.~III, art.~5) \cite{urbano1926}. Whether atomic transitions have hidden proximate causes or point to a genuine indeterminacy in nature is left open here and returns in Chapter~\ref{ch:copenhagen}.
\end{thomistica}
```
*(Note for Claude: verify primary Latin of `In V Phys.` lect. 2–3, `In VI Phys.` lect. 5–6, `In II Phys.` lect. 8–10, `S.Th.` I q. 116 a. 1, and `De mixtione elementorum` before building into `ch08.tex`.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data regression (`regfit.py`) on Geiger and Marsden (1913):** H. Geiger and E. Marsden, "The laws of deflexion of $\alpha$ particles through large angles," *Phil. Mag.* (6) 25, 604–623 (1913) (already cited in `ch08.tex` line 23). Fit the printed scintillation counts $N(\theta)$ across angles $5^\circ$ to $150^\circ$ against $1/\sin^4(\theta/2)$ on a log–log plot to verify the power $-4$ directly from the 1913 table. *Rule:* Obtain the printed 1913 table before entering any number; no numbers from memory.
2. **Primary citation for Einstein's $A$ and $B$ coefficients (1916–17):** `ch08.tex` line 211 mentions Einstein's 1916–17 statistical treatment of emission and absorption without a `\cite{...}` key. Verify and add `einstein1917rad` (*Phys. Z.* 18, 121, 1917; *Mitt. Phys. Ges. Zürich* 16, 47, 1916) to `treatise/bib.tex`.
3. **Bibliography hygiene:** Verify primary references mentioned inline in `ch08.tex` (Ritz 1908, Geiger–Marsden 1913, Paschen 1916, Ehrenfest 1916, Larmor 1897) and log verified data/quotes in `treatise/SOURCES.csv` when built.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*In V Phys.*, lect. 2–3; *In VI Phys.*, lect. 5–6; *In II Phys.*, lect. 8–10; *S.Th.* I, q. 116, a. 1; *De mixtione elementorum*).
- [ ] Obtain printed Geiger and Marsden (1913) scattering table and fit with `regfit.py`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch08.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 12 `Done` in `data/mensura_phases.json` only after Claude's final pass.
