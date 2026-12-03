# Phase 14 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch10.tex`; Phase 14 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter XII, *Matrix Mechanics: Heisenberg, Born, Jordan, Pauli* — `treatise/ch10.tex` (`\label{ch:matrix}`).

---

## 0. Exact inventory of `treatise/ch10.tex`

Everything below is copied verbatim from `treatise/ch10.tex` (274 lines). There are no `\subsection` commands in `treatise/ch10.tex`.

### `\section` titles
- `\section{Heisenberg's Reinterpretation}` (line 10)
- `\section{The Commutation Relation}` (line 75)
- `\section{The Harmonic Oscillator}` (line 106)
- `\section{Pauli: the Hydrogen Atom and the Exclusion Principle}` (line 151)
- `\section{Spin and the Pauli Matrices}` (line 234)

### `\label` names
- `\label{ch:matrix}` (line 5)
- `\label{box:heisenberg-s-multiplication-rule}` (line 19)
- `\label{eq:matmul}` (line 21)
- `\label{fig:matrix}` (line 72)
- `\label{box:canonical-commutation-relation}` (line 78)
- `\label{eq:ccr}` (line 80)
- `\label{box:heisenberg-equation-of-motion}` (line 94)
- `\label{eq:heq}` (line 96)
- `\label{box:quantum-oscillator-energy-levels}` (line 109)
- `\label{eq:oscillator}` (line 111)
- `\label{fig:oscillator}` (line 148)
- `\label{box:pauli-exclusion-principle}` (line 156)
- `\label{eq:pauli}` (line 158)
- `\label{fig:shells}` (line 231)
- `\label{fig:sterngerlach}` (line 254)
- `\label{box:pauli-spin-matrices}` (line 257)
- `\label{eq:sigma}` (line 259)

### Box environments
- `\begin{aeq}{Heisenberg's Multiplication Rule}{Heisenberg, July 1925}\label{box:heisenberg-s-multiplication-rule}` (line 19)
- `\begin{exemplum}{two matrices whose product depends on order}` (line 25)
- `\begin{aeq}{Canonical Commutation Relation}{Born \& Jordan, 1925; Dirac, 1925}\label{box:canonical-commutation-relation}` (line 78)
- `\begin{exemplum}{why atoms have a size}` (line 89)
- `\begin{aeq}{Heisenberg Equation of Motion}{Born, Heisenberg \& Jordan, 1926}\label{box:heisenberg-equation-of-motion}` (line 94)
- `\begin{exemplum}{a free particle and a conserved quantity}` (line 100)
- `\begin{aeq}{Quantum Oscillator Energy Levels}{Heisenberg, 1925}\label{box:quantum-oscillator-energy-levels}` (line 109)
- `\begin{proof}[Derivatio]` (line 115)
- `\begin{exemplum}{why the vibrations of molecules are frozen}` (line 122)
- `\begin{aeq}{Pauli Exclusion Principle}{Pauli, 1925}\label{box:pauli-exclusion-principle}` (line 156)
- `\begin{exemplum}{neon, sodium and the periodic table}` (line 166)
- `\begin{aeq}{Pauli Spin Matrices}{Pauli, 1927}\label{box:pauli-spin-matrices}` (line 257)
- `\begin{exemplum}{verifying the algebra, and measuring spin}` (line 267)
- `\begin{notanda}` (line 272)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch10.tex`:** Heisenberg's July 1925 Helgoland reinterpretation (`heisenberg1925`), transition-amplitude multiplication rule (`\label{eq:matmul}`, `\label{fig:matrix}`), Born's identification of matrices; Born–Jordan (Sept. 1925) and Dirac (Nov. 1925) canonical commutation relation (`\label{eq:ccr}`, Kuhn/Thomas sum rule, Poisson-bracket correspondence, atomic-size exemplum); Heisenberg equation of motion (`\label{eq:heq}`, Born–Heisenberg–Jordan 1926 three-man paper); algebraic solution of the harmonic oscillator (`\label{eq:oscillator}`, Dirac ladder operators, zero-point energy, Planck 1911–12 and Mulliken 1924, HCl vibration exemplum, `\label{fig:oscillator}`); Pauli's 1925–26 algebraic solution of hydrogen via the Laplace–Runge–Lenz vector; Pauli exclusion principle (`\label{eq:pauli}`, $2n^2$ shell capacities, Heisenberg and Dirac 1926 antisymmetry, Pauli 1940 spin–statistics theorem, neon/sodium exemplum, `\label{fig:shells}`); Uhlenbeck and Goudsmit (1925) electron spin, Thomas precession (1926), Stern–Gerlach experiment (1922, `\label{fig:sterngerlach}`), and Pauli spin matrices (`\label{eq:sigma}`, 1927, spinor $4\pi$ rotation); closing `notanda` on Heisenberg's positivist programme vs. Einstein's 1926 remark ("it is the theory which decides what can be observed"), non-commutativity, and spin as a property with no spatial picture.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** Two philosophical themes in `ch10.tex` call directly for Thomistic engagement: (a) Heisenberg's positivist "observables only" programme and unpicturable entities like spinors vs. St. Thomas's moderate realism (distinguishing imaginative picture/*phantasma* from intellectual grasp of intelligible relations); and (b) Pauli's exclusion principle explaining why matter is extended and impenetrable vs. St. Thomas on how a body fills place (*S.Th.* I, q. 52, a. 2, co., quoted in Urbano `C1A4` seq 27).
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **No real-data verification (`regfit.py`)** from a printed primary table (e.g., Mulliken's 1924 BO isotope-band zero-point energy shift data or Stern–Gerlach 1922 beam splitting measurements, if appropriate for this chapter).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's 1926 volume does not treat matrix mechanics (published in late 1925–26) or electron spin. It does, however, directly expound St. Thomas's **moderate realism** against both positivism and idealism (`C1A4`, `seq=0`; `C1A6`, `seq=3`), explain how mathematical invariants express real physical relations (`C1A3`, `seq=21`), and quote St. Thomas on **bodily impenetrability and filling place** (`C1A4`, `seq=27`)—the exact philosophical counterpart to Pauli's exclusion principle (`\label{eq:pauli}`).

### 2.2 Verbatim passages from `data/book_data.json`

1. **St. Thomas's moderate realism (neither nominalist nor positivist; intellect abstracting from phantasms) — `C1A4`, `seq=0`, page `25` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > El problema eterno de los universales lo resuelve de la manera más racional que cabe concebir: ni es nominalista ni positivista. En toda idea nuestra, por ser algo espiritual y universal, hemos de distinguir dos elementos: la «naturaleza del ser», cuya es la idea, y la abstracción y generalidad con que la concebimos. Esa «naturaleza del ser» realmente existe, pero en los singulares que forman la realidad externa; y la generalidad que dentro de nosotros tiene esa idea, la debe al entendimiento, que tiene capacidad y energía para hacer esa transformación maravillosa<sup>54</sup>.
   - **English (`en`):**
     > He resolves the eternal problem of universals in the most rational way conceivable: he is neither nominalist nor positivist. In every idea of ours, since it is something spiritual and universal, we must distinguish two elements: the “nature of the being” whose idea it is, and the abstraction and generality with which we conceive it. That “nature of the being” really exists, but in the singulars that make up external reality; and the generality that idea has within us it owes to the understanding, which has the capacity and energy to effect that marvellous transformation<sup>54</sup>.

2. **How physical laws and mathematical invariants refer to objective reality — `C1A3`, `seq=21`, page `17` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Las leyes que el observador condensa en fórmulas, son relaciones entre diferentes magnitudes que él midió. «Para que estas leyes respondan a una realidad objetiva—dice atinadamente Becquerel—, es necesario que puedan expresarse bajo una forma independiente del observador y también del sistema de coordenadas que pueda escoger éste. Tal es la idea que ha guiado a Einstein en el desarrollo de sus teorías. Es necesario, ante todo, desasir de las observaciones los elementos invariantes, esto es, los que son independientes de todo sistema de referencia. . . »<sup>29</sup>.
   - **English (`en`):**
     > The laws that the observer condenses into formulas are relations between different magnitudes that he has measured. “For these laws to correspond to an objective reality,” Becquerel aptly says, “they must be expressible in a form independent of the observer and also of the system of coordinates he may choose. Such is the idea that has guided Einstein in the development of his theories. It is necessary, above all, to disengage from the observations the invariant elements, that is, those that are independent of every system of reference. . .”<sup>29</sup>.

3. **St. Thomas on a body filling place by excluding another body — `C1A4`, `seq=27`, page `30` (full footnote 74):**
   - **Spanish (`es`):**
     > 74 «Corpus dicitur replere locum, inquantum non compatitur secum aliud corpus. . . ». Sum. Theol., P. I, q. LII, a. 2, c.
   - **English (`en`):**
     > 74 «Corpus dicitur replere locum, inquantum non compatitur secum aliud corpus. . . ». Sum. Theol., P. I, q. LII, a. 2, c.

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Knowledge through sensible effects vs. imaginative pictures (*S.Th.* I, q. 84, a. 7; q. 85, aa. 1–2; *Super Boetium De Trinitate*, q. 6, a. 2):** While human intellectual knowledge starts from sensible phenomena and turns to phantasms, the intellect knows intelligible structures and natures that transcend mere imaginative picturability (*imaginatio*). **Latin: to check** against the Leonine edition (vol. 5, Rome, 1889) and Maurer (1953, `aquinasboeth`). Directly answers the epistemological issue in `ch10.tex`'s epigraph (`Rom. i. 20`) and closing `notanda`: Pauli's unpicturable "two-valuedness" (spin) and Heisenberg's non-commuting matrices are intelligible even without a mechanical picture in space and time, while moderate realism corrects Heisenberg's initial positivism (agreeing with Einstein's 1926 observation that theory mediates what counts as observable).
- **Impenetrability and a body filling place (*S.Th.* I, q. 52, a. 2, co.):** Latin read verbatim in Urbano `C1A4`, `seq=27`, p. 30: `Corpus dicitur replere locum, inquantum non compatitur secum aliud corpus. . .` (primary Leonine ed., vol. 5, Rome, 1889, **to check**). Pairs directly with Pauli's exclusion principle (`\label{eq:pauli}`) and the stability/extension of bulk matter.
- **Immateriality of intellectual abstraction (*S.Th.* I, q. 85, a. 1, ad 1; *In I De Anima*, lect. 2):** Mathematical abstraction leaves aside sensible matter while retaining intelligible quantity and order. **Latin: to check** against Leonine ed. (1889) / Pirotta (1925).
- **Pre-1955 Thomist secondary context already in `treatise/bib.tex` (passages to verify before citing):** J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV, distinguishing empiriological mathematical physics from positivism and from philosophical ontology); D. Dubarle, O.P., "Est-il possible d'axiomatiser la physique?" (*Dialectica* 6, 226, 1952, `dubarle1952`).

### 2.4 Proposed `Ratio Thomistica` box for `treatise/ch10.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `\section{Spin and the Pauli Matrices}` (line 272).

```tex
\begin{thomistica}{observables, unpicturable entities, and the impenetrability of bodies}
Matrix mechanics abandoned visualizable orbits in favour of algebraic relations among transition amplitudes, and Pauli's spin introduced a property ``not describable classically'' as any spinning sphere in space. To a mechanistic imagination this seemed a retreat into empty formalism; to a positivist it suggested that physics deals only with pointer readings. Thomist epistemology occupies neither extreme. St.~Thomas's moderate realism---neither nominalist nor positivist, as Fr.~Urbano emphasizes (\emph{Einstein y Santo Tomás}, ch.~I, art.~4) \cite{urbano1926}---teaches that human knowledge begins from sensible phenomena yet grasps real intelligible structures that surpass what the imagination (\emph{phantasma}) can picture (\emph{S.~Th.}\ I, q.~84, a.~7; q.~85, a.~1; \emph{Super Boetium De Trinitate}, q.~6, a.~2) \cite{aquinasst,aquinasboeth}. That an electron's spin obeys the exact algebra of rotations without being a tiny rotating ball shows the limits of mechanical imagination, not the unreality of the electron.

Pauli's exclusion principle \eqref{eq:pauli} bears equally on the philosophy of corporeal substance. St.~Thomas writes that ``a body is said to fill a place inasmuch as it does not suffer another body to be with it'' (\emph{S.~Th.}\ I, q.~52, a.~2, co.; Urbano, ch.~I, art.~4, n.~74). Classical mechanics had to take this impenetrability as a brute fact of hard atoms; quantum mechanics traces the extension, shell structure and chemical diversity of ordinary matter to the antisymmetry of electron states and the canonical commutation relation \eqref{eq:ccr}. The mathematical law does not replace the philosophical distinction between substance and quantity, but reveals the deep quantitative order by which corporeal matter remains extended and stable.
\end{thomistica}
```
*(Note for Claude: verify primary Leonine Latin of `S.Th.` I, q. 52, a. 2, co., q. 84, a. 7, q. 85, a. 1, and `Super Boetium De Trinitate`, q. 6, a. 2 before building into `ch10.tex`.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Primary verification of Mulliken (1924) zero-point energy evidence:** `ch10.tex` lines 113 and 126 cite R. S. Mulliken, *Nature* 114, 349 (1924) on boron monoxide ($\text{B}^{10}\text{O}$ vs. $\text{B}^{11}\text{O}$) vibrational band isotope shifts confirming half-integer levels $(n + \tfrac12)\hbar\omega$ before Heisenberg's 1925 paper. Verify the primary paper and consider adding `mulliken1924` to `bib.tex` and a short numerical check (or `regfit.py` table if printed band origins are obtained).
2. **Primary citation check for Stern–Gerlach (1922) and Pauli (1940):** Both are cited inline in `\fs` (lines 163 and 264: O. Stern and W. Gerlach, *Z. Phys.* 9, 349, 1922; W. Pauli, *Phys. Rev.* 58, 716, 1940; L. H. Thomas, *Nature* 117, 514, 1926); verify and add to `treatise/bib.tex` and `treatise/SOURCES.csv` when built.
3. **Cross-reference check:** Verify `\eqref{eq:robertson}` (line 82) resolves cleanly to `ch12.tex`.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*S.Th.* I, q. 52, a. 2, co.; q. 84, a. 7; q. 85, aa. 1–2; *Super Boetium De Trinitate*, q. 6, a. 2).
- [ ] Verify Mulliken (1924), Stern–Gerlach (1922), Thomas (1926), and Pauli (1940) primary references.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch10.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 14 `Done` in `data/mensura_phases.json` only after Claude's final pass.
