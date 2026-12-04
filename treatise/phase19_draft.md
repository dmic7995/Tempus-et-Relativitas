# Phase 19 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/apptheorems.tex` (protected file per `GEMINI.md` Rule 2: add via `\input` files or new sections only, never delete/rewrite) or its companion appendices; Phase 19 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Appendix — *Theorems, Chronology & Sources* — primary ledger deliverable `treatise/apptheorems.tex` (`\label{app:math}`, which `\input`s `treatise/appH.tex` at line 77 and `treatise/theoremsX.tex` at line 239), together with companion appendices `treatise/appchron.tex` (`\label{app:chron}`) and `treatise/appsources.tex` (`\label{app:sources}`).

---

## 0. Exact inventory of `treatise/apptheorems.tex` (and included / companion files)

Everything below is copied verbatim from the actual files.

### `treatise/apptheorems.tex` (239 lines)

#### `\section` titles
- `\section{The Theorems of Gauss and Stokes}` (line 9)
- `\section{The Calculus of Variations}` (line 26)
- `\section{Noether's Theorem}` (line 51)
- `\section{Tensor Calculus}` (line 79)
- `\section{Euler's Evaluation of $\zeta(4)$}` (line 129)
- `\section{The Cauchy--Schwarz Inequality}` (line 149)
- `\section{Hermitian Operators and the Spectral Theorem}` (line 165)
- `\section{Fourier Analysis and the Bandwidth Theorem}` (line 189)
- `\section{The Gaussian Integral}` (line 221)

#### `\subsection` titles
- `\subsection{The covariant derivative}` (line 93)
- `\subsection{Curvature and the Bianchi identity}` (line 103)

#### `\label` names
- `\label{app:math}` (line 5)
- `\label{app:gauss}` (line 9)
- `\label{box:divergence-theorem-and-stokes-s-theorem}` (line 10)
- `\label{eq:gaussstokes}` (line 12)
- `\label{app:variation}` (line 26)
- `\label{box:euler-lagrange-equations}` (line 27)
- `\label{eq:eulerlagrange}` (line 29)
- `\label{app:noether}` (line 51)
- `\label{box:noether-s-theorem}` (line 54)
- `\label{eq:noether}` (line 56)
- `\label{app:tensor}` (line 79)
- `\label{box:covariant-derivative}` (line 95)
- `\label{eq:covderiv}` (line 97)
- `\label{eq:commcurv}` (line 106)
- `\label{box:bianchi-identity}` (line 114)
- `\label{eq:bianchifull}` (line 116)
- `\label{app:zeta}` (line 129)
- `\label{box:the-values-of-the-zeta-function}` (line 130)
- `\label{eq:zeta}` (line 132)
- `\label{app:cs}` (line 149)
- `\label{app:spectral}` (line 165)
- `\label{app:fourier}` (line 189)
- `\label{box:fourier-transform-and-parseval-plancherel-theorem}` (line 190)
- `\label{eq:fourier}` (line 192)
- `\label{box:gaussian-integral}` (line 222)
- `\label{eq:gaussian}` (line 224)

#### Box environments
- `\begin{aeq}{Divergence Theorem and Stokes's Theorem}{Gauss, 1813; Ostrogradsky, 1826; Kelvin--Stokes, 1850}\label{box:divergence-theorem-and-stokes-s-theorem}` (line 10)
- `\begin{proof}[Demonstratio (sketch)]` (line 16)
- `\begin{thomistica}{the interior known through its limit}` (line 22)
- `\begin{aeq}{Euler--Lagrange Equations}{Euler, 1744; Lagrange, 1755}\label{box:euler-lagrange-equations}` (line 27)
- `\begin{proof}` (line 33)
- `\begin{exemplum}{the pendulum}` (line 40)
- `\begin{thomistica}{least action and the final cause}` (line 47)
- `\begin{aeq}{Noether's Theorem}{Noether, 1918}\label{box:noether-s-theorem}` (line 54)
- `\begin{proof}` (line 60)
- `\begin{exemplum}{momentum and angular momentum from symmetry}` (line 66)
- `\begin{thomistica}{what persists through change}` (line 73)
- `\begin{definitio}` (line 80)
- `\begin{theorema}[Principle of covariance]` (line 83)
- `\begin{proof}` (line 86)
- `\fonsnote{\cite{ricci1900}; \cite{einstein1916}, \S\S5--8.}` (line 89; expands to `fonsbox`)
- `\begin{aeq}{Covariant Derivative}{Christoffel, 1869; Ricci, 1900}\label{box:covariant-derivative}` (line 95)
- `\begin{aeq}{Bianchi Identity}{Voss, 1880; Ricci; Bianchi, 1902}\label{box:bianchi-identity}` (line 114)
- `\begin{proof}` (line 120)
- `\begin{thomistica}{the thing and the mode of signifying}` (line 125)
- `\begin{aeq}{The Values of the Zeta Function}{Euler, 1735--1740}\label{box:the-values-of-the-zeta-function}` (line 130)
- `\begin{proof}[Demonstratio (by Fourier series)]` (line 136)
- `\begin{thomistica}{continuous and discrete quantity; the potential infinite}` (line 145)
- `\begin{theorema}[Cauchy, 1821; Bunyakovsky, 1859; Schwarz, 1888]` (line 150)
- `\begin{proof}` (line 153)
- `\fonsnote{\cite{cauchy1821}; V.~Bunyakovsky, \emph{Mém.\ Acad.\ Sci.\ St.-Pétersbourg} (7) 1, no.~9 (1859); for Hilbert space, \cite{vonneumann1932}, ch.~II.}` (line 156; expands to `fonsbox`)
- `\begin{thomistica}{the more and the less, measured by a maximum}` (line 161)
- `\begin{definitio}` (line 166)
- `\begin{theorema}` (line 169)
- `\begin{proof}` (line 172)
- `\fonsnote{D.~Hilbert, \emph{Göttinger Nachr.}\ (1904--1910), the theory of integral equations; \cite{vonneumann1932}, ch.~II; \cite{dirac1930}, \S\S9--10.}` (line 175; expands to `fonsbox`)
- `\begin{theorema}[Spectral theorem; Hilbert, 1906; von Neumann, 1929]` (line 177)
- `\fonsnote{Hilbert 1906 and von Neumann 1929, both in \cite{vonneumann1932}; also F.~Riesz, \emph{Les systèmes d'équations linéaires à une infinité d'inconnues} (Paris, 1913).}` (line 180; expands to `fonsbox`)
- `\begin{thomistica}{potency, act, and measurement}` (line 185)
- `\begin{aeq}{Fourier Transform and Parseval--Plancherel Theorem}{Fourier, 1822; Parseval, 1799; Plancherel, 1910}\label{box:fourier-transform-and-parseval-plancherel-theorem}` (line 190)
- `\begin{exemplum}{a short pulse of light}` (line 196)
- `\begin{theorema}[Bandwidth theorem]` (line 202)
- `\begin{proof}` (line 205)
- `\fonsnote{\cite{kennard1927}; H.~Weyl, \emph{Gruppentheorie und Quantenmechanik} (Leipzig, 1928), App.~1; in communication theory, D.~Gabor, \emph{J.\ IEE} 93, 429 (1946).}` (line 212; expands to `fonsbox`)
- `\begin{thomistica}{determination in one respect limiting determination in another}` (line 217)
- `\begin{aeq}{Gaussian Integral}{de Moivre, 1733; Laplace, 1774; Gauss, 1809}\label{box:gaussian-integral}` (line 222)
- `\begin{proof}` (line 228)
- `\begin{thomistica}{one quantity known in two modes}` (line 235)

### Included file `treatise/appH.tex` (14 lines, included at `apptheorems.tex` line 77)
- `\section{Higher-Derivative Mechanics: Ostrogradsky, 1850}` (line 1), `\label{app:ostrogradsky}` (line 1)
- `\subsection{Historical and Analytical Synopsis}` (line 5)
- `\subsection{Energy, Degrees of Freedom, and Dynamical Stability}` (line 8)
- `\subsection{Scholion on \emph{Mensura} and \emph{Esse}}` (line 13)
- *(No `aeq`, `proof`, `exemplum`, `thomistica`, or `notanda` boxes currently in `appH.tex`.)*

### Included file `treatise/theoremsX.tex` (25 lines, included at `apptheorems.tex` line 239)
- `\section{Hamilton's Equations and the Hamilton--Jacobi Theory}` / `\label{app:D10}` (line 3)
- `\section{The Virial Theorem}` / `\label{app:D11}` (line 6)
- `\section{The Dirac Delta and Completeness}` / `\label{app:D12}` (line 9)
- `\section{Bloch's Theorem and the Kronig--Penney Model}` / `\label{app:D13}` (line 12)
- `\section{Tunnelling through a Barrier}` / `\label{app:D14}` (line 15)
- `\section{Exponential Growth and Decay}` / `\label{app:D15}` (line 18)
- `\section{The Fermi--Dirac Distribution and the Junction Diode}` / `\label{app:D16}` (line 21)
- `\section{Invariant Mass and the Thresholds of Reactions}` / `\label{app:D17}` (line 24)
- *(All 8 sections are currently `\inpraeparatione{21}` skeletons.)*

### Companion appendices in `treatise/pars2.tex`
- **`treatise/appchron.tex` (79 lines):** `\label{app:chron}` (line 3); single `longtable` covering 1269 through 1935 (no `\section` commands or box environments).
- **`treatise/appsources.tex` (28 lines):** `\label{app:sources}` (line 3); `\section{Physical Constants}` (line 5); `\input{bib}` (line 26); `\input{concord}` (line 27) (no box environments).

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered:** `treatise/apptheorems.tex` is a protected, near-complete mathematical appendix with nine full theorem sections and nine existing `thomistica` (*Ratio Thomistica*) boxes (`Gauss/Stokes`, `Calculus of Variations`, `Noether`, `Tensor Calculus`, `Euler's zeta(4)`, `Cauchy–Schwarz`, `Spectral Theorem`, `Fourier/Bandwidth`, `Gaussian Integral`). `appchron.tex` provides a 67-row chronology (1269–1935), and `appsources.tex` provides a Physical Constants table plus `\input{bib}` and `\input{concord}`.
- **Missing / issues requiring Claude's review:**
  1. **`treatise/appH.tex` (Ostrogradsky, 1850) is incomplete relative to the other nine sections:** It has no `aeq` box stating Ostrogradsky's generalized Euler–Lagrange equations and canonical Hamiltonian, no derivation/proof, no bibliography key for Ostrogradsky (1850), and no `thomistica` box. Its `\subsection{Scholion on \emph{Mensura} and \emph{Esse}}` cites St. Thomas and Fr. Urbano without any specific work, article, or page, and calls higher-derivative formalisms an `ens rationis` (note Claude's caution in `phase08_draft.md` that Thomists treat mathematicals as real quantity considered in abstraction rather than bare *entia rationis*).
  2. **Zero citations to Fr. Luis Urbano, O.P., across all nine existing `thomistica` boxes in `apptheorems.tex`**, even where Urbano provides exact Thomist commentary on limits/surfaces (`C1A4` seq 34), covariance and mathematical invariants (`C1A3` seq 21; `C1A6` seq 3), and warning against an "excessive cult of mathematical formalism" (`INTRO` seq 7).
  3. **Post-1955 reference audit in `apptheorems.tex`:** Line 186 of `apptheorems.tex` (in `\begin{thomistica}{potency, act, and measurement}`) cites Heisenberg's post-1955 Gifford Lectures (`heisenberg1958`, acknowledging in its own text that it was "made after 1955"). Flag for Claude's audit without modifying protected `apptheorems.tex` in this draft.
  4. **Skeleton sections in `treatise/theoremsX.tex` (`app:D10`–`app:D17`):** All eight sections are still `\inpraeparatione{21}`; note that Phase 19 can either fill the foundational ones needed by *Pars Prima* (`app:D10` Hamilton–Jacobi, `app:D11` Virial Theorem, `app:D12` Dirac Delta) or keep them explicitly slated for the Phase 21/Part II build.
  5. **Gaps in `treatise/appchron.tex` and `treatise/appsources.tex`:**
     - `appsources.tex` line 17 leaves the historical value of the electron mass $m_e$ blank (can be supplied from J. J. Thomson 1897 / Millikan 1913 once verified against the primary papers).
     - `appchron.tex` stops at 1935, whereas *Pars Prima* chapters cite key 1938–1955 milestones (Ives–Stilwell 1938, Kapitza/London 1938, Oppenheimer–Snyder 1939, Pauli spin–statistics 1940, Rossi–Hall 1941, Mandelstam–Tamm 1945, Lamb–Retherford 1947, Kusch–Foley 1948, Pius XII *Un'Ora* 1951, Baade 1952, Bohm 1952, Möllenstedt–Düker 1955 — all $\le 1955$).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Verbatim passages from Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926) (`data/book_data.json`)

1. **Warning against an "excessive cult of mathematical formalism" and extrapolating a calculation instrument into nature (quoting Dr. Cabrera) — `INTRO`, `seq=7`, page `xi` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Llevada la cuestión a este terreno, es indudable que la mayor complejidad de la teoría de Einstein está sobradamente compensada por la eliminación de las acciones a distancia, que han permanecido siempre incomprensibles para cuantos no hayan embotado el sentimiento filosófico por un culto excesivo del formulismo matemático»2 .
   - **English (`en`):**
     > Brought to this ground, it is undeniable that the greater complexity of Einstein's theory is more than compensated by the elimination of actions at a distance, which have always remained incomprehensible to all who have not dulled their philosophical sense by an excessive cult of mathematical formalism.»<sup>2</sup>

2. **Mathematical abstractions in physics vs. concrete singular bodies — `C1A4`, `seq=0`, page `25` (closing excerpt, verbatim):**
   - **Spanish (`es`):**
     > Pero nadie extrañará, si quiero estudiar un tratado de «Física», que la «palanca ideal» con que razono para demostrar las leyes de su equilibrio; el «mercurio» en que pienso para deducir su peso específico o para construir idealmente un barómetro tipo; la máquina de vapor cuyos rasgos pinto en una cuartilla de papel para calcular su rendimiento, etc., etc.; nadie extrañará, vuelvo a decir, que ni la palanca, ni el mercurio, ni la máquina que yo estudio tengan existencia real, extrasubjetiva. Fuera de mí, en el Universo, sólo hay cuerpos concretos y particulares: nada general y abstracto.
   - **English (`en`):**
     > But no one will be surprised, if I wish to study a treatise on “Physics,” that the “ideal lever” with which I reason to demonstrate the laws of its equilibrium; the “mercury” I think of in order to deduce its specific weight or to construct ideally a standard barometer; the steam engine whose outlines I sketch on a sheet of paper to calculate its efficiency, etc., etc.—no one will be surprised, I repeat, that neither the lever, nor the mercury, nor the engine I study has real, extra-subjective existence. Outside me, in the Universe, there are only concrete and particular bodies: nothing general and abstract.

3. **St. Thomas on boundary (*terminus*) of a body vs. place (*In IV Phys.*, lect. 6) — `C1A4`, `seq=34`, page `31` (opening excerpt of footnote 77, verbatim):**
   - **Spanish (`es`):**
     > «Forma est terminus corporis, cujus est forma, locus autem non est terminus corporis cujus est locus, sed corporis continentis ipsum: et licet sint simul termini continentis et contenti, non tamen sunt idem. . .
   - **English (`en`):**
     > «Forma est terminus corporis, cujus est forma, locus autem non est terminus corporis cujus est locus, sed corporis continentis ipsum: et licet sint simul termini continentis et contenti, non tamen sunt idem. . .

4. **Mathematics + physical laws tested together against reality (quoting Einstein) — `C1A3`, `seq=21`, page `17` (closing excerpt, verbatim):**
   - **Spanish (`es`):**
     > La Geometría sola que podemos expresar por (G), no dice nada sobre la manera de ser de los objetos reales, sino la Geometría y el conjunto de leyes físicas, que indicaremos por (P). Simbólicamente podemos decir que es la suma (G) + (P) la que está sometida a la comprobación experimental»<sup>32</sup>.
   - **English (`en`):**
     > Geometry alone, which we may express by (G), says nothing about the manner of being of real objects; it is Geometry together with the body of physical laws, which we shall indicate by (P). Symbolically we may say that it is the sum (G) + (P) that is subject to experimental verification”<sup>32</sup>.

### 2.2 St. Thomas Aquinas and pre-1955 Thomist references

- **Degrees of abstraction and the *scientiae mediae* (*Super Boetium De Trinitate*, q. 5, a. 3 and ad 6; *In II Phys.*, lect. 3):** Mathematical physics applies formal mathematical principles to sensible matter; mathematical possibility does not by itself guarantee physical existence or stability (*esse* in nature). **Latin: to check** against Leonine ed., vol. 2 (1884) and Maurer (1953, `aquinasboeth`; note `aquinas-boeth-5-3-ad6` is logged in `treatise/SOURCES.csv`). Directly replaces the unsourced `ens rationis` remark in `treatise/appH.tex`.
- **Measure, number, and weight (*S.Th.* I, q. 5, a. 5; *In Sap.* XI, 21; *In X Metaph.*, lect. 2):** Grounding the epigraph of `treatise/apptheorems.tex` (*Sap.* xi. 21: *Sed omnia in mensura, et numero, et pondere disposuisti*). *S.Th.* I, q. 5, a. 5 (mode, species, and order corresponding to measure, number, and weight): **Latin: to check** against Leonine ed., vol. 4 (1888). *In X Metaph.*, lect. 2, nn. 1938 & 1944 read verbatim in Urbano `C1A4`, `seq=12`–`13`, pp. 27–28 (primary Marietti text to check).
- **Primary verification audit of existing St. Thomas citations in `apptheorems.tex`:**
  - *In V Metaph.*, lect. 19 (line 23): **Latin: to check** against Marietti (1915/1950).
  - *S.Th.* I–II, q. 1, a. 2 and *Summa contra Gentiles* III, c. 2–3 (line 48): **Latin: to check** against Leonine ed.
  - *In I Phys.*, lect. 12–13 (line 74): **Latin: to check** against Leonine ed. (1884).
  - *S.Th.* I, q. 13, a. 3 and *De veritate*, q. 1, a. 1 (line 126): **Latin: to check** against Leonine ed.
  - *S.Th.* I, q. 30, a. 3; q. 50, a. 3, ad 1; q. 7, aa. 3–4; *In III Phys.*, lect. 7–13 (line 146): **Latin: to check** against Leonine ed.
  - *S.Th.* I, q. 2, a. 3 (lines 162, 186); q. 7, a. 1; q. 50, a. 2 (line 218); q. 2, a. 1 (line 236): **Latin: to check** against Leonine ed.

### 2.3 Proposed `Ratio Thomistica` box for `treatise/appH.tex` (Ostrogradsky, 1850)

**Placement:** Replace the unsourced prose subsection `\subsection{Scholion on \emph{Mensura} and \emph{Esse}}` in `treatise/appH.tex` (lines 13–14) with a proper `thomistica` box matching the other nine sections of `treatise/apptheorems.tex` (note: editing `appH.tex` does not touch the protected body of `apptheorems.tex`, and keeps `\label{app:ostrogradsky}` intact).

```tex
\begin{thomistica}{mathematical generality and physical stability}
Ostrogradsky's theorem marks a sharp boundary between what mathematical analysis permits and what physical nature sustains. In pure mathematics nothing forbids writing a Lagrangian with second, third, or arbitrarily high time derivatives; the resulting Euler--Lagrange equations are formally well posed. Yet the canonical Hamiltonian of any non-degenerate higher-derivative Lagrangian is linear in the extra momenta and unbounded below, threatening physical stability.

In the division of the sciences set out by St.~Thomas (\emph{Super Boetium De Trinitate}, q.~5, a.~3, ad 6; \emph{In II Phys.}, lect.~3) \cite{aquinasboeth,aquinasphys}, mathematical physics is a \emph{scientia media}: it reasons mathematically, but its conclusions are judged by physical reality, because it is ``more natural than mathematical.'' Mathematical constructs abstract from sensible matter and motion, whereas natural bodies exist under determinate causal limits and ordered energies (cf.\ Fr.~Urbano's caution, quoting Cabrera, against dulling philosophical sense through ``an excessive cult of mathematical formalism,'' \emph{Einstein y Santo Tomás}, Introducción, p.~xi; ch.~I, art.~4, p.~25) \cite{urbano1926}. That the fundamental laws of classical mechanics, electromagnetism and general relativity remain of second differential order is a physical discovery, not a decree of pure analysis.
\end{thomistica}
```
*(Note for Claude: verify primary Latin of `Super Boetium De Trinitate` q. 5, a. 3, ad 6 and `In II Phys.`, lect. 3, and verify Ostrogradsky 1850 primary memoir citation—*Mém. Acad. Imp. Sci. St.-Pétersbourg* (6) 4 (1850), 385–517—before adding an `aeq` box and `bib.tex` entry for `appH.tex`.)*

---

## 3. Proposed mathematical, chronology, and source additions (pre-1955 only, to verify before building)

1. **`treatise/appH.tex` (Ostrogradsky, 1850):** Add an `aeq` box displaying the generalized Euler–Lagrange equation $\sum_{k=0}^n (-1)^k \frac{\dd^k}{\dd t^k}\frac{\partial L}{\partial q^{(k)}} = 0$ and Ostrogradsky's canonical Hamiltonian $H = \sum_{i=1}^n P_i Q_{i+1} - L$ (verified against M. Ostrogradsky, *Mém. Acad. Imp. Sci. St.-Pétersbourg* (6) 4, 385–517, 1850; add `ostrogradsky1850` to `treatise/bib.tex`), plus the `thomistica` box in §2.3.
2. **`treatise/theoremsX.tex` (decide Phase 19 vs. Phase 21 scope):** Decide with Claude whether `\label{app:D10}` (Hamilton–Jacobi), `\label{app:D11}` (Virial Theorem, invoked in `ch08.tex` line 81!), and `\label{app:D12}` (Dirac Delta) should be populated in Phase 19 or deferred to the Phase 21/Part II appendix build.
3. **`treatise/appchron.tex`:** Add verified 1938–1955 entries already cited in *Pars Prima* (Ives–Stilwell 1938, Kapitza/Allen–Misener/London 1938, Oppenheimer–Snyder 1939, Pauli spin–statistics 1940, Rossi–Hall 1941, Mandelstam–Tamm 1945, Lamb–Retherford 1947, Kusch–Foley 1948, Pius XII *Un'Ora* 1951, Baade 1952, Bohm 1952, Möllenstedt–Düker 1955) and adjust the subtitle if extended to 1955.
4. **`treatise/appsources.tex`:** Fill the blank historical value for electron mass $m_e$ (line 17) from verified pre-1955 primary sources (e.g., Millikan 1913 combined with $e/m$ measurements of Bucherer 1909 / Birge 1929 — to verify against primary printed tables) and document the source of the right-hand column cleanly.
5. **Protected-file reminder (`GEMINI.md` Rule 2):** Never delete, overwrite, or strip labels/words from `treatise/apptheorems.tex` or `treatise/bib.tex`; add new sections via `\input` files (`appH.tex`, `theoremsX.tex`) and verify `python3 tools/guard_finished.py` prints `GUARD: ok`.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas citations in `apptheorems.tex` and `appH.tex` (§2.2–§2.3); audit the post-1955 `heisenberg1958` citation at `apptheorems.tex` line 186.
- [ ] Verify Ostrogradsky (1850) primary memoir citation and historical $m_e$ value for `appsources.tex`.
- [ ] Build verified additions into `appH.tex` / `theoremsX.tex` / `appchron.tex` / `appsources.tex` / `bib.tex` / `SOURCES.csv` without violating `tools/guard_finished.py`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 19 `Done` in `data/mensura_phases.json` only after Claude's final pass.
