# Phase 8 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`), expanded from Claude's 2026-11-30 correction pass into the full dossier format. Not yet built into `treatise/ch04.tex`; Phase 8 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter VI, *Minkowski: Space and Time United* — `treatise/ch04.tex` (`\label{ch:minkowski}`).

---

## 0. Exact inventory of `treatise/ch04.tex`

Everything below is copied verbatim from `treatise/ch04.tex` (141 lines). There are no `\subsection` commands in `treatise/ch04.tex`.

### `\section` titles
- `\section{The Invariant Interval}` (line 10)
- `\section{Four-Vectors and Proper Time}` (line 76)
- `\section{Electrodynamics in Four Dimensions}` (line 118)

### `\label` names
- `\label{ch:minkowski}` (line 5)
- `\label{box:the-spacetime-interval}` (line 13)
- `\label{eq:interval}` (line 15)
- `\label{fig:minkowski}` (line 73)
- `\label{eq:fourmomentum}` (line 79)
- `\label{fig:cone}` (line 115)
- `\label{box:covariant-maxwell-equations}` (line 125)
- `\label{eq:covmax}` (line 127)

### Box environments
- `\begin{aeq}{The Spacetime Interval}{Poincaré, 1905; Minkowski, 1908}\label{box:the-spacetime-interval}` (line 13)
- `\begin{exemplum}{is one event able to cause the other?}` (line 19)
- `\begin{theorema}` (line 24)
- `\begin{proof}` (line 27)
- `\fonsnote{\cite{poincare1905}, \S9; \cite{minkowski1909}, \S I.}` (line 36; expands to `fonsbox`)
- `\begin{aeq}{Covariant Maxwell Equations}{Minkowski, 1908}\label{box:covariant-maxwell-equations}` (line 125)
- `\begin{exemplum}{an electric field that is partly magnetic for a moving observer}` (line 131)
- `\begin{notanda}` (line 139)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch04.tex`:** Minkowski's Cologne lecture of 21 September 1908 (`minkowski1909`, with his famous opening sentence paraphrased in the lead paragraph); the spacetime interval `\label{eq:interval}` (properly crediting Poincaré 1905 §9 and Minkowski 1908/1909, and crediting the indexed notation $\eta_{\mu\nu}\,\dd x^\mu\dd x^\nu$ to Einstein 1916 §5); proof of invariance of $\dd s^2$; timelike, lightlike, and spacelike classification; Minkowski diagram (`\label{fig:minkowski}`); four-velocity and four-momentum (`\label{eq:fourmomentum}`, $\eta_{\mu\nu}P^\mu P^\nu = -m^2c^2$); light-cone in $2+1$ dimensions and the twin-paradox world-line diagram (`\label{fig:cone}`, noting Einstein 1905 §4); electromagnetic field tensor $F^{\mu\nu}$, four-current $J^\mu$, covariant Maxwell equations (`\label{eq:covmax}`, Sommerfeld 1910), field-transformation exemplum, and covariant Lorentz force; closing `notanda` noting that the formalism neither compels the "block universe" nor defines a single space-wide "now."
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** Urbano directly discusses Minkowski's four-dimensional "Universe," Fr. de Medio's and Fr. Ibeas's objections against it, and Minkowski's exact Cologne sentence in Chapters I and II of *Einstein y Santo Tomás* (1926).
  2. **No `thomistica` (*Ratio Thomistica*) box** grounding the closing `notanda`'s distinction between mathematical representation of world-lines as a whole and the successive existence of motion in things (*In IV Phys.*, lect. 23, n. 629 Marietti).
  3. **No worked numeric `exemplum` for the twin problem as proper-time path length** (though `\label{fig:cone}`(b) draws the $\beta = 0.8$, $10\text{ yr}$ vs. $6\text{ yr}$ triangle; a short worked `exemplum` with Langevin 1911 verified in `bib.tex` would pair cleanly with the diagram).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Verbatim passages from Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926) (`data/book_data.json`)

1. **Fr. de Medio's objection on the fourth coordinate — `C1A2`, `seq=10`, page `7` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Habla del espacio cuatridimensional de Minkowski, diciendo que la introducción de la cuarta coordenada t se sale de la geometría propiamente dicha para entrar de lleno en el de otras ciencias que, cual la Física, no se limitan a considerar el espacio como la Geometría, estática, sino dinámicamente.
   - **English (`en`):**
     > He speaks of Minkowski’s four-dimensional space, saying that the introduction of the fourth coordinate t goes outside geometry properly so called and enters fully into the domain of other sciences which, like Physics, consider space not statically, as Geometry does, but dynamically.

2. **Exposition of Minkowski's four-dimensional continuum of events — `C1A3`, `seq=51` and `seq=53`, page `21` (excerpts, verbatim):**
   - **`C1A3`, `seq=51`, page `21` — Spanish (`es`):**
     > De análoga manera, el Universo físico, llamado por Minkowski «Universo» a secas, es, naturalmente, de cuatro dimensiones desde el punto de vista del tiempo y del espacio, porque está constituído por acontecimientos (fenómenos-seres, seres temporales), cada uno de los cuales se determina por cuatro números, a saber, tres coordenadas de posición (x, y, z), y una coordenada de tiempo o época, t.
   - **`C1A3`, `seq=51`, page `21` — English (`en`):**
     > In an analogous way, the physical Universe, called by Minkowski simply the “World,” is naturally four-dimensional from the point of view of time and space, because it is made up of events (phenomena-beings, temporal beings), each of which is determined by four numbers, namely three coordinates of position (x, y, z) and one coordinate of time or epoch, t.
   - **`C1A3`, `seq=53`, page `21` — Spanish (`es`):**
     > debemos forzosamente de considerar el «mundo», como un continuo de cuatro dimensiones. Este continuo presenta en sus propiedades un parentesco muy próximo con el continuo de tres dimensiones de la Geometría euclidiana. Para ponerlo de manifiesto basta introducir en lugar de la coordenada habitual de tiempo <i>t</i>, la cantidad proporcional e imaginaria √−1 <i>ct</i>.
   - **`C1A3`, `seq=53`, page `21` — English (`en`):**
     > we must necessarily regard the “world” as a four-dimensional continuum. This continuum presents in its properties a very close kinship with the three-dimensional continuum of Euclidean Geometry. To bring this out it is enough to introduce, in place of the usual time coordinate <i>t</i>, the proportional and imaginary quantity √−1 <i>ct</i>.

3. **Sixth harmonious conclusion on space — `C1A5`, `seq=8`, page `44` (full):**
   - **Spanish (`es`):**
     > <b>Sexta.</b> En el «Universo» hay que considerar más dimensiones que las tres de espacio indicadas por la Mecánica de Galileo, Descartes y Newton. En cada fenómeno hay cuatro números que fijan su existencia y su naturaleza: tres de carácter «espacial» y uno «temporal». Tal es el «Universo de Minkowski».
   - **English (`en`):**
     > <b>Sixth.</b> In the “Universe” more dimensions must be considered than the three of space indicated by the Mechanics of Galileo, Descartes and Newton. In each phenomenon there are four numbers that fix its existence and its nature: three of a “spatial” character and one “temporal.” Such is the “Universe of Minkowski.”

4. **Conclusions on Minkowski's "mystical formula" as a rational bridge between measures — `C2A5`, `seq=3`, page `151` (excerpts of Third, Fourth, and Sixth conclusions, verbatim):**
   - **Spanish (`es`):**
     > Tercera. Hay un tiempo local para cada fenómeno y para cada ser, que es su coordenada temporal: la que unida a sus tres coordenadas espaciales constituye la ecuación que lo define y caracteriza. Cuarta. La fórmula llamada mística, en que se une el espacio y el tiempo, nos proporciona un puente racional para estudiar las magnitudes equivalentes de espacio recorrido y tiempo que se tardó en recorrerlo.
   - **English (`en`):**
     > Third: There is a local time for each phenomenon and for each being, which is its temporal coordinate: that which, united with its three spatial coordinates, constitutes the equation that defines and characterises it. Fourth: The so-called mystical formula, in which space and time are united, provides us with a rational bridge for studying the equivalent magnitudes of space traversed and time taken to traverse it.
   - **Sixth conclusion — Spanish (`es`):**
     > Sexta. Para que la medida de tiempo sea posible, es necesario homogeneizar las fórmulas por  √ el procedimiento analítico, que consiste en introducir un tiempo τ = ct −1 para obtener el intervalo de Universo, es decir, la expresión de la distancia entre los fenómenos, ora espacial, ora temporal.
   - **Sixth conclusion — English (`en`):**
     > Sixth: For the measurement of time to be possible, it is necessary to homogenise the formulae by the analytical procedure, which consists in introducing a time τ = ct√−1 to obtain the interval of Universe, that is, the expression of the distance between phenomena, now spatial, now temporal.

5. **Reply to Fr. Ibeas on Minkowski's Cologne sentence and "the tomb of true time" — `C2A6`, `seq=13`, page `157` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Algo más grave nos dice la objeción que nos presenta al intervalo de Universo, creación de Minkowski, como la tumba del verdadero tiempo. Bajo las dimensiones espaciales perece ahogado, formando con ellas un falso Universo tetradimensional.
   - **English (`en`):**
     > Something graver the objection tells us that presents to us the interval of Universe, creation of Minkowski, as the tomb of true time. Under the spatial dimensions it perishes drowned, forming with them a false four-dimensional Universe.
   - **Reply (`C2A6`, `seq=13`, page `157`, verbatim):**
     - **Spanish (`es`):**
       > Al introducir la coordenada tiempo como cantidad variable en el grupo de las espaciales, solamente se quiere facilitar la formulación matemática y el cálculo. «Sería erróneo querer relacionar alguna especulación metafísica con el hecho de introducir en nuestro problema la consideración cuatridimensional»142 . Esa es la verdad, ni más ni menos.
     - **English (`en`):**
       > In introducing the time coordinate as a variable quantity into the group of spatial ones, one only wishes to facilitate mathematical formulation and calculation. 'It would be erroneous to wish to relate any metaphysical speculation with the fact of introducing into our problem the four-dimensional consideration.' That is the truth, neither more nor less.
   - **On Minkowski's exact German text (`C2A6`, `seq=13`, page `157`, verbatim):**
     - **Spanish (`es`):**
       > Von Stunde an sollen Raum für sich und Zeit für sich völlig zu Schatten herabsinken und nur noch eine Art Union der beiden soll Selbständigkeit bewahren. «Desde ahora, el espacio por sí solo y el tiempo por sí solo pasan al olvido, y sólo una especie de unión de entrambos conservará existencia independiente». Como ven los lectores, hay bastante diferencia en las expresiones, siendo la segunda un pórtico para el Universo de Minkowski, pórtico y Universo que miran con simpatía los ojos del metafísico.
     - **English (`en`):**
       > Von Stunde an sollen Raum für sich und Zeit für sich völlig zu Schatten herabsinken und nur noch eine Art Union der beiden soll Selbständigkeit bewahren. 'From now on, space by itself and time by itself pass into oblivion, and only a kind of union of both preserves independent existence.' As the readers see, there is considerable difference in the expressions, the second being a portico for the Universe of Minkowski, a portico and Universe that the eyes of the metaphysician regard with sympathy.

### 2.2 St. Thomas Aquinas and pre-1955 Thomist references

- **Totality of motion and time grasped by the soul (*In IV Phys.*, lect. 23, n. 629 Marietti / Leonine n. 5):** Latin read verbatim in Urbano `C2A4`, `seq=19`, p. 114 (and checked by Claude 2026-11-30 against `isidore.co`): *Sed motus non habet esse fixum in rebus, nec aliquid actu invenitur in rebus de motu nisi quoddam indivisibile motus, quod est motus divisio: sed totalitas motus accipitur per considerationem animae, comparantis priorem dispositionem mobilis ad posteriorem. Sic igitur et tempus non habet esse extra animam, nisi secundum suum indivisibile: ipsa autem totalitas temporis accipitur per ordinationem animae numerantis prius et posterius in motu.*
- **Mathematical abstraction of quantity vs. physical change (*Super Boetium De Trinitate*, q. 5, a. 3; *In II Phys.*, lect. 3):** Reference for why a four-dimensional geometric manifold represents real quantitative relations considered in abstraction (not a mere *ens rationis* with no foundation in reality, nor a claim that temporal succession collapses into static spatial coexistence). **Latin: to check** against Maurer (1953) / Leonine ed. (1884); note `aquinasboeth` and `aquinasphys` are already in `bib.tex`.
- **Order of priority in causality vs. temporal order (*In IV Phys.*, lect. 17; *S.Th.* I, q. 46, a. 2, ad 1):** Relevant to the invariant causal order defined by the light-cone (`\label{fig:minkowski}`, `\label{fig:cone}`). **Latin: to check** against the Leonine edition (1884/1888).
- **Pre-1955 Thomist interlocutors already in `treatise/bib.tex` (passages to verify before citing):** D. Nys, *La notion d'espace* (1922, `nys1922`); J. Maritain, *Réflexions sur l'intelligence* (1924, `maritain1924`).

### 2.3 Proposed `Ratio Thomistica` box for `treatise/ch04.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `treatise/ch04.tex` (cross-referencing the Phase 7 `Ratio Thomistica` box in `ch03.tex`).

```tex
\begin{thomistica}{the four-dimensional diagram and the reality of succession}
A Minkowski diagram lays out past, present and future world-lines all at once on the page, and some have feared---as Fr.~Ibeas objected in the Spanish debate reported by Fr.~Urbano---that the four-dimensional interval is ``the tomb of true time'' (\emph{Einstein y Santo Tomás}, ch.~II, art.~6) \cite{urbano1926}. St.~Thomas's own account of time supplies the exact distinction needed. Unlike a stone or a horse, motion has no fixed being all at once in things: outside the soul only the indivisible \emph{now} of motion is actual, while the totality of motion and of time is grasped by the mind comparing the prior disposition of the movable with the posterior (\emph{In IV Phys.}, lect.~23, n.~629) \cite{aquinasphys}. Representing a history as a whole in a diagram is therefore legitimate---the human intellect already grasps any stretch of time as a whole when it numbers before and after---but the mathematical representation does not by itself prove that all parts of the world-line exist all at once in reality.

Urbano accordingly reads Minkowski's formula not as an abolition of succession, nor as a fusion of the natures of space and time, but as ``a rational bridge for studying the equivalent magnitudes of space traversed and time taken to traverse it'' (ch.~II, art.~5, fourth conclusion). Even Minkowski's famous opening sentence---that space by itself and time by itself fade into shadows while only a union of the two endures---can be read sympathetically by a Thomist: concrete physical reality is neither empty space nor bare time, but moving corporeal substance, from which space and time alone are obtained by abstraction (ch.~II, art.~6; cf.\ Chapter~\ref{ch:einstein}, \emph{Ratio Thomistica}).
\end{thomistica}
```

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Worked `exemplum` on the twin problem as proper-time path length:** `\label{fig:cone}`(b) already illustrates the $\beta = 0.8$ round trip ($10\text{ yr}$ stay-at-home vs. $6\text{ yr}$ traveller), citing Einstein 1905 §4. Add a concise numeric `exemplum` beneath `\label{fig:cone}` computing $\int \dd\tau = \int \sqrt{1 - v^2/c^2}\,\dd t$ explicitly for both legs and citing Paul Langevin, "L'évolution de l'espace et du temps," *Scientia* 10, 31–54 (1911) (*exact page range and passage to verify before adding `langevin1911` to `bib.tex`*).
2. **Verify cross-references in `ch04.tex`:** Confirm `\eqref{eq:quadform}` (line 11), `\eqref{eq:LT}` (line 28), `\eqref{eq:Ep}` (line 81), and `\eqref{eq:lorentzforce}` (line 137) resolve cleanly in `pars1.tex`.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary verification of St. Thomas (*Super Boetium De Trinitate*, q. 5, a. 3; *In II Phys.*, lect. 3; *S.Th.* I, q. 46, a. 2, ad 1) and Langevin (1911, *Scientia* 10).
- [ ] Build the `thomistica` box and verified twin-problem `exemplum` into `treatise/ch04.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 8 `Done` in `data/mensura_phases.json` only after Claude's final pass.
