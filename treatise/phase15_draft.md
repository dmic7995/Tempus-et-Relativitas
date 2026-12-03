# Phase 15 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch11.tex`; Phase 15 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter XIII, *Schrödinger, Born and Dirac* — `treatise/ch11.tex` (`\label{ch:wave}`).

---

## 0. Exact inventory of `treatise/ch11.tex`

Everything below is copied verbatim from `treatise/ch11.tex` (233 lines).

### `\section` titles
- `\section{The Schrödinger Equation}` (line 10)
- `\section{The Hydrogen Atom in Wave Mechanics}` (line 31)
- `\section{Born's Statistical Interpretation}` (line 95)
- `\section{The Mathematical Form: Hilbert Space}` (line 148)
- `\section{The Relativistic Wave Equations}` (line 151)

### `\subsection` titles
- `\subsection{Klein--Gordon}` (line 152)
- `\subsection{Dirac's equation}` (line 166)

### `\label` names
- `\label{ch:wave}` (line 5)
- `\label{box:schr-dinger-equation}` (line 13)
- `\label{eq:schrod}` (line 15)
- `\label{eq:correspondencerule}` (line 21)
- `\label{box:hydrogen-eigenfunctions-and-eigenvalues}` (line 32)
- `\label{eq:hydrogen}` (line 34)
- `\label{fig:radial}` (line 65)
- `\label{fig:orbitals}` (line 90)
- `\label{box:born-s-rule}` (line 98)
- `\label{eq:born}` (line 100)
- `\label{eq:continuity}` (line 108)
- `\label{fig:doubleslit}` (line 145)
- `\label{box:klein-gordon-equation}` (line 154)
- `\label{eq:kg}` (line 156)
- `\label{box:dirac-equation}` (line 169)
- `\label{eq:dirac}` (line 171)
- `\label{fig:diracsea}` (line 226)

### Box environments
- `\begin{aeq}{Schrödinger Equation}{Schrödinger, 1926}\label{box:schr-dinger-equation}` (line 13)
- `\begin{exemplum}{a particle in a box}` (line 24)
- `\begin{aeq}{Hydrogen Eigenfunctions and Eigenvalues}{Schrödinger, 1926}\label{box:hydrogen-eigenfunctions-and-eigenvalues}` (line 32)
- `\begin{proof}[Derivatio (outline)]` (line 38)
- `\begin{exemplum}{counting the states of $n = 3$}` (line 45)
- `\begin{aeq}{Born's Rule}{Born, 1926}\label{box:born-s-rule}` (line 98)
- `\begin{theorema}[Continuity equation]` (line 105)
- `\begin{proof}` (line 111)
- `\fonsnote{\cite{schrodinger1926}, IV (the charge density $\psi\bar\psi$ and its current); in the probability interpretation, \cite{born1926b}.}` (line 118; expands to `fonsbox`)
- `\begin{exemplum}{where the electron of hydrogen is found}` (line 119)
- `\begin{aeq}{Klein--Gordon Equation}{Schrödinger; Klein; Gordon; Fock, 1926}\label{box:klein-gordon-equation}` (line 154)
- `\begin{exemplum}{the relativistic correction it does capture}` (line 160)
- `\begin{aeq}{Dirac Equation}{Dirac, 1928}\label{box:dirac-equation}` (line 169)
- `\begin{proof}[Derivatio]` (line 175)
- `\begin{exemplum}{the electron's magnetic moment and pair creation}` (line 191)
- `\begin{notanda}` (line 231)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch11.tex`:** Schrödinger's four 1926 communications (`schrodinger1926`), time-dependent and time-independent Schrödinger equation (`\label{eq:schrod}`, `\label{eq:correspondencerule}`), Hamilton's 1834 optical–mechanical analogy, particle-in-a-box exemplum; hydrogen eigenfunctions and eigenvalues (`\label{eq:hydrogen}`, radial probability `\label{fig:radial}`, angular orbitals `\label{fig:orbitals}`), mathematical equivalence of wave and matrix mechanics (`schrodinger1926b`, Pauli, Eckart); Born's statistical interpretation (`\label{eq:born}`, continuity theorem `\label{eq:continuity}`, double-slit simulation `\label{fig:doubleslit}` noting Möllenstedt and Düker 1955, Einstein's December 1926 letter to Born); von Neumann's Hilbert-space axiomatization (1932) and Dirac's *Principles* (1930); Klein–Gordon equation (`\label{eq:kg}`, 1926; Pauli and Weisskopf 1934); Dirac equation (`\label{eq:dirac}`, 1928, derivation of $4\times 4$ matrices, spin, $g=2$, exact Darwin–Gordon 1928 hydrogen fine structure, negative-energy Dirac sea 1930–31, `\label{fig:diracsea}`, Anderson's 1932 positron, Blackett and Occhialini 1933 pair creation); brief closing mention of Lamb shift (1947), Kusch and Foley (1948), and QED (1946–49); closing `notanda` raising the status of $\psi$ (real field, knowledge, or Aristotelian *potentia*) and Dirac's mathematical prediction of spin and antimatter.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** The closing `notanda` explicitly invokes "a 'potentiality' in something like the Aristotelian sense of *potentia*," yet cites no text of Aristotle or St. Thomas on potency and act (*In III Phys.*, lect. 5; *In IX Metaph.*, lect. 1–7), nor does it engage Thomist doctrine on saving the appearances (wave vs. matrix equivalence, *S.Th.* I, q. 32, a. 1, ad 2) or substantial generation and corruption in pair creation ($e^- + e^+ \leftrightarrow \gamma$).
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **No real-data check/table** from a primary pre-1955 paper (e.g., Anderson 1933 cloud-chamber curvature measurements of the positron, *Phys. Rev.* 43, 491, or Paschen's 1916 He$^+$ fine-structure measurements compared against Dirac–Darwin–Gordon).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's 1926 book was published before Born's statistical rule and Dirac's 1928 equation, so he does not discuss Schrödinger's $\psi$ or the positron. He does, however, directly expound St. Thomas's doctrine of **potency and act** in motion (`C3A4`, `seq=9`; `C3A5`, `seq=18`; `C3A5b`, `seq=14`) and the **convertibility of radiant energy and matter** together with the **impossibility of an empty void** (`C1A5`, `seq=11`; `C3A5b`, `seq=7`), both of which bear directly on the philosophical questions raised by Born's probability amplitude and Dirac's vacuum and pair creation.

### 2.2 Verbatim passages from `data/book_data.json`

1. **St. Thomas on motion as imperfect act (potency ordered to act) — `C3A5`, `seq=18`, page `192` (full):**
   - **Spanish (`es`):**
     > «Nam ratio motus completur non solum per id quod est de motu in rerum natura, sed etiam per id quod ratio apprehendit. De motu enim in rerum natura nihil aliud est quam actus imperfectus, qui est inchoatio quaedam actus perfecti in eo quod movetur: sicut in eo qui dealbatur, jam incipit esse aliquid albedinis. . . Sed ad hoc quod illud imperfectum habeat rationem motus, requiritur ulterius quod intelligamus ipsum quasi medium inter duo; quorum praecedens comparatur ad ipsum sicut potentia ad actum, unde motus dicitur actus; consequens vero comparatur ad ipsum sicut perfectum ad imperfectum vel actus ad potentiam, propter quod dicitur actus existentis in potentia. . . » Santo Tomás. Com. in Phys., lib. III, lect. V, n. 16 (Edit. Leon.).
   - **English (`en`):**
     > «Nam ratio motus completur non solum per id quod est de motu in rerum natura, sed etiam per id quod ratio apprehendit. De motu enim in rerum natura nihil aliud est quam actus imperfectus, qui est inchoatio quaedam actus perfecti in eo quod movetur: sicut in eo qui dealbatur, jam incipit esse aliquid albedinis. . . Sed ad hoc quod illud imperfectum habeat rationem motus, requiritur ulterius quod intelligamus ipsum quasi medium inter duo; quorum praecedens comparatur ad ipsum sicut potentia ad actum, unde motus dicitur actus; consequens vero comparatur ad ipsum sicut perfectum ad imperfectum vel actus ad potentiam, propter quod dicitur actus existentis in potentia. . . » St. Thomas, Comm. on Phys., bk. III, lec. V, no. 16 (Leon. ed.).

2. **Urbano's First Thomist conclusion on motion as actuation of potentiality — `C3A5b`, `seq=14`, page `204` (opening excerpt, verbatim):**
   - **Spanish (`es`):**
     > Primera conclusión. El movimiento no es sólo potencialidad ni sólo actuación: es la actuación de la potencialidad. Es el tránsito que se va realizando de la potencia al acto mientras dura el movimiento.
   - **English (`en`):**
     > First conclusion. Motion is not only potentiality nor only actuation: it is the actuation of potentiality. It is the passage that is being realized from potency to act while the motion lasts.

3. **Radiant energy transforming into matter and the absence of a pure void — `C1A5`, `seq=11` (page `45`) and `C3A5b`, `seq=7` (page `199`, Eighth conclusion, verbatim):**
   - **`C1A5`, `seq=11`, page `45` (full) — Spanish (`es`):**
     > <b>Novena.</b> El vacío no existe ni puede existir, no sólo en cuanto significa un enrarecimiento máximo de la materia, sino en su aspecto más general. El «éter durmiente», como se interpretó hasta ahora, ha sucumbido a manos de la Relatividad; pues son los campos de gravitación esparcidos por el mundo entero, es la luz que tiene forma de energía electro-magnética, lo que invade y llena todo el universo. La materia se ha identificado con la energía, y de ella está lleno el espacio completamente.
   - **`C1A5`, `seq=11`, page `45` (full) — English (`en`):**
     > <b>Ninth.</b> The void does not and cannot exist, not only in so far as it signifies an extreme rarefaction of matter, but in its most general aspect. The “dormant ether,” as it was interpreted until now, has succumbed at the hands of Relativity; for it is the gravitational fields spread throughout the whole world, it is light, which has the form of electromagnetic energy, that invades and fills the entire universe. Matter has been identified with energy, and space is completely full of it.
   - **`C3A5b`, `seq=7`, page `199` (Eighth conclusion, verbatim) — Spanish (`es`):**
     > Octava. La muralla que separaba la materia y la energía se ha derrumbado. Jamás, se decía antes del relativismo, la materia puede transformarse en energía ni la energía en materia. La oposición se revela en esta afirmación paralela antitética: La materia sola es dotada de masa, peso y estructura; la energía no tiene ni masa, ni peso, ni estructura. Einstein sustituyó esta afirmación por esta otra: la materia es energía y la energía es materia.
   - **`C3A5b`, `seq=7`, page `199` (Eighth conclusion, verbatim) — English (`en`):**
     > Eighth. The wall that separated matter and energy has collapsed. Never, it was said before Relativity, can matter be transformed into energy nor energy into matter. The opposition is revealed in this parallel antithetical affirmation: Matter alone is endowed with mass, weight, and structure; energy has neither mass, nor weight, nor structure. Einstein replaced this affirmation with this other: matter is energy and energy is matter.

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Potency, act, and imperfect act (*In III Phys.*, lect. 2 and lect. 5; *In IX Metaph.*, lect. 1–7):**
  - *In III Phys.*, lect. 5, n. 16 (Leonine ed.): Latin read verbatim in Urbano `C3A5`, `seq=18`, p. 192 (primary Leonine ed., vol. 2, Rome, 1884, **to check**).
  - *In IX Metaph.*, lect. 1, 5, 7 (distinction between active and passive potency, and the priority of act over potency; why real potency is not pure nothingness, nor yet complete act): **Latin: to check** against Cathala/Marietti (1915, rev. Spiazzi 1950, `aquinasmeta`).
  - *Caution:* Any comparison between Born's probability amplitude $|\psi|^2$ and Aristotelian *potentia* must note both the resemblance (an unmeasured system possesses real ordered tendencies toward definite outcomes without yet being in act with respect to a particular measurement result) and the difference (a wave function is a complex mathematical amplitude in configuration space governed by a linear differential equation, not prime matter or a substantial potency *simpliciter*).
- **Mathematical equivalence and saving the appearances (*S.Th.* I, q. 32, a. 1, ad 2):** Already verified in `treatise/SOURCES.csv` (`aquinas-st-1-32-1-ad2`). Schrödinger's proof (1926, `schrodinger1926b`) that matrix mechanics (discontinuous jumps) and wave mechanics (continuous waves) yield identical observables is one of the clearest modern instances of two distinct mathematical models saving the same phenomena (already noted in `prolog.tex`).
- **Substantial change (generation and corruption) vs. Democritean permanence of immutable atoms (*In I De Gen. et Corr.*, lect. 7–8; *S.Th.* I, q. 66, a. 1):** **Latin: to check** against Leonine ed., vol. 3 (1886) and vol. 5 (1889). Electron–positron pair creation from a $\gamma$-ray ($h\nu > 2mc^2$) and pair annihilation into radiation overturn nineteenth-century atomism (indestructible, eternal particles) and show genuine coming-to-be and passing-away of elementary particles governed by conservation laws.
- **Pre-1955 Thomist secondary context already in `treatise/bib.tex` (passages to verify before citing):** J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV); P. Duhem, *La théorie physique* (1906, `duhem1906`); D. Dubarle, O.P. (`dubarle1952`, 1950/1952). *(Note: exclude post-1955 literature such as Heisenberg's Gifford Lectures book from this phase.)*

### 2.4 Proposed `Ratio Thomistica` box for `treatise/ch11.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `treatise/ch11.tex` (line 231).

```tex
\begin{thomistica}{the wave function, potency and act, and pair creation}
Two features of this chapter recall classical distinctions of Thomist natural philosophy without collapsing physics into metaphysics. First, Schrödinger's proof \cite{schrodinger1926b} that his continuous wave mechanics and Heisenberg's discontinuous matrix mechanics yield identical observable predictions illustrates St.~Thomas's warning that agreement with appearances does not by itself prove the physical picture behind a mathematical formalism (\emph{S.~Th.}\ I, q.~32, a.~1, ad 2) \cite{aquinasst}. Second, Born's rule \eqref{eq:born} confronts the philosopher with a state $\psi$ that is neither nothing nor an already actualized particle position, but a mathematically structured ordering toward determinate possible outcomes. In Aristotle and St.~Thomas, real being is not exhausted by fully realized act: between non-being and complete act stands real \emph{potency} (\emph{In IX Metaph.}, lect.~1, 5; \emph{In III Phys.}, lect.~5, cited by Urbano, \emph{Einstein y Santo Tomás}, ch.~III, art.~5) \cite{aquinasmeta,aquinasphys,urbano1926}. The wave function is a mathematical object in configuration space rather than a substantial potency, yet it warns against the mechanistic assumption that whatever is real must possess every quantitative determination in act at every instant.

Dirac's prediction of the positron and the observation of pair creation ($h\nu \to e^- + e^+$) by Blackett and Occhialini (1933) break with classical atomism in a second way. Nineteenth-century mechanism pictured immutable, eternal particles moving in an empty void. Relativistic quantum theory shows instead that elementary particles genuinely come into being and pass away under strict conservation laws, and that the physical vacuum is not bare nothingness---an echo, in a new mathematical register, both of St.~Thomas's doctrine of real generation and corruption (\emph{In I De Gen.\ et Corr.}, lect.~7--8) and of Fr.~Urbano's conclusion that space is never an empty void devoid of physical reality (ch.~I, art.~5, ninth conclusion).
\end{thomistica}
```
*(Note for Claude: verify primary Latin of `In IX Metaph.` lect. 1 & 5, `In III Phys.` lect. 5 n. 16, and `In I De Gen. et Corr.` lect. 7–8 before building into `ch11.tex`.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Primary verification of Anderson (1933) and Blackett–Occhialini (1933) data:** `ch11.tex` cites C. D. Anderson, "The positive electron," *Phys. Rev.* 43, 491 (1933) (`anderson1933` already in `bib.tex`) and mentions P. M. S. Blackett and G. P. S. Occhialini (1933, *Proc. R. Soc. Lond. A* 139, 699 — to verify and add to `bib.tex`). Consider adding a short numerical `exemplum` using Anderson's actual printed 6 mm lead-plate cloud-chamber track radii ($r_1$ before, $r_2$ after the plate) to show how the curvature change fixed both the sign of the charge and the mass bound. *Rule:* Obtain the printed 1933 measurements directly from *Phys. Rev.* 43, 491 before entering any number.
2. **Bibliography hygiene:** Verify inline citations in `ch11.tex`: Hamilton (*Phil. Trans.* 124, 247, 1834), Courant and Hilbert (1924), Dirac (*Proc. R. Soc. A* 113, 621, 1927), Fock (*Z. Phys.* 38, 242, 1926), Pauli and Weisskopf (1934), Möllenstedt and Düker (1955), Lamb and Retherford (1947), Kusch and Foley (1948); log verified sources in `treatise/SOURCES.csv` when built.
3. **Cross-reference check:** Confirm `\S\ref{sec:boxinv}` (line 164) and `Appendix~\ref{app:spectral}` (line 149) resolve cleanly.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*In III Phys.*, lect. 5; *In IX Metaph.*, lect. 1, 5, 7; *In I De Gen. et Corr.*, lect. 7–8; *S.Th.* I, q. 66, a. 1).
- [ ] Obtain printed Anderson (1933) cloud-chamber track radii if adding a primary-data `exemplum`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch11.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 15 `Done` in `data/mensura_phases.json` only after Claude's final pass.
