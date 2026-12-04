# Phase 7 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`), expanded from Claude's 2026-11-30 correction pass into the full dossier format. Not yet built into `treatise/ch03.tex`; Phase 7 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter V, *Einstein, 1905: The Special Theory* — `treatise/ch03.tex` (`\label{ch:einstein}`).

---

## 0. Exact inventory of `treatise/ch03.tex`

Everything below is copied verbatim from `treatise/ch03.tex` (231 lines).

### `\section` titles
- `\section{The Two Postulates}` (line 10)
- `\section{The Definition of Simultaneity}` (line 19)
- `\section{Derivation of the Lorentz Transformation from the Postulates}` (line 55)
- `\section{Consequences}` (line 78)
- `\section{Relativistic Dynamics and the Inertia of Energy}` (line 180)

### `\subsection` titles
- `\subsection{Time dilation}` (line 79)
- `\subsection{Length contraction}` (line 116)
- `\subsection{The composition of velocities}` (line 119)
- `\subsection{The relativistic Doppler effect}` (line 145)

### `\label` names
- `\label{ch:einstein}` (line 5)
- `\label{eq:sync}` (line 22)
- `\label{fig:train}` (line 52)
- `\label{box:time-dilation}` (line 82)
- `\label{eq:dilation}` (line 84)
- `\label{fig:lightclock}` (line 113)
- `\label{box:relativistic-addition-of-velocities}` (line 121)
- `\label{eq:veladd}` (line 123)
- `\label{box:relativistic-doppler-effect}` (line 147)
- `\label{eq:doppler}` (line 149)
- `\label{fig:gamma}` (line 177)
- `\label{box:equivalence-of-mass-and-energy}` (line 183)
- `\label{eq:emc2}` (line 185)
- `\label{eq:pE}` (line 210)
- `\label{box:relativistic-energy-momentum-relation}` (line 214)
- `\label{eq:Ep}` (line 216)

### Box environments
- `\begin{postulatum}[Principle of Relativity]` (line 11)
- `\begin{postulatum}[Constancy of the Velocity of Light]` (line 14)
- `\begin{proof}[Derivatio]` (line 58)
- `\begin{aeq}{Time Dilation}{Einstein, 1905}\label{box:time-dilation}` (line 82)
- `\begin{exemplum}{cosmic-ray mesons reaching the ground}` (line 88)
- `\begin{aeq}{Relativistic Addition of Velocities}{Einstein, 1905}\label{box:relativistic-addition-of-velocities}` (line 121)
- `\begin{proof}[Derivatio]` (line 128)
- `\begin{exemplum}{two fast rockets}` (line 135)
- `\begin{aeq}{Relativistic Doppler Effect}{Einstein, 1905}\label{box:relativistic-doppler-effect}` (line 147)
- `\begin{aeq}{Equivalence of Mass and Energy}{Einstein, 1905}\label{box:equivalence-of-mass-and-energy}` (line 183)
- `\begin{proof}[Derivatio (after Einstein, 1905)]` (line 190)
- `\begin{exemplum}{the energy in a gram of matter, and the shining of the Sun}` (line 203)
- `\begin{aeq}{Relativistic Energy--Momentum Relation}{Planck, 1906; Minkowski, 1908}\label{box:relativistic-energy-momentum-relation}` (line 214)
- `\begin{proof}` (line 220)
- `\begin{exemplum}{a fast electron}` (line 223)
- `\begin{notanda}` (line 229)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch03.tex`:** Einstein's June 1905 paper (`einstein1905b`) and its two postulates; operational definition of distant simultaneity (`\label{eq:sync}`) and Einstein's 1917 train thought-experiment (`\label{fig:train}`); kinematical derivation of the Lorentz transformation from the postulates; time dilation (`\label{eq:dilation}`, light-clock `\label{fig:lightclock}`, cosmic-ray mesons exemplum citing Rossi and Hall 1941); reciprocal length contraction; relativistic velocity addition (`\label{eq:veladd}`, von Laue 1907 on Fizeau's 1851 water experiment); relativistic Doppler effect (`\label{eq:doppler}`, Ives and Stilwell 1938; `\label{fig:gamma}`); Einstein's September 1905 mass–energy paper (`einstein1905c`, `\label{eq:emc2}`, proof and solar mass-loss exemplum citing Eddington 1920); relativistic momentum and energy (`\label{eq:pE}`, `\label{eq:Ep}`, Planck 1906, Minkowski 1908, fast-electron exemplum noting Bucherer 1908); closing `notanda` distinguishing (a) symmetry of physical laws, (b) conventional synchronization of distant clocks, and (c) metaphysical denial of a privileged present, plus the interpretive status of $E = mc^2$.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.**, even though Chapter II of Urbano's *Einstein y Santo Tomás* (1926) is devoted wholly to relativistic time, simultaneity, and clock dilation.
  2. **No `thomistica` (*Ratio Thomistica*) box** contrasting Einstein's operational definition of simultaneity (`\S V.2`) with St. Thomas's doctrine of time as the number of motion (*In IV Phys.*, lect. 17 and 23) and the question of one common time or many (*Quodlibet* II, q. 3, a. 5).
  3. **No real-data regression (`regfit.py`)** from a printed primary data table (house practice since Phase 3), specifically Rossi and Hall (1941) on cosmic-ray mesotron decay against momentum.

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Verbatim passages from Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926) (`data/book_data.json`)

1. **Fr. Vial's objection on simultaneity and Einstein's train — `C2A2`, `seq=7`, page `82` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > «En realidad, las posiciones de las agujas de los relojes son simultáneas (sobre las divisiones correspondientes), porque estos relojes, idénticos y regulados, indican el mismo tiempo. No es la simultaneidad la que precede al tiempo: es el tiempo el que precede a la simultaneidad». Si analizamos lo que él llama «hecho capital» o sea (recordando el viajero del tren y el observador de la vía) que dos acontecimientos, como dos relámpagos, los cuales son simultáneos con relación a la vía, no lo son con respecto al tren, debemos decir que el hecho está mal entendido y peor resuelto. «Los acontecimientos son simultáneos y no simultáneos, según el observador que los contempla, pero no en realidad, no en sí mismos».
   - **English (`en`):**
     > 'In reality, the positions of the clock hands are simultaneous (on the corresponding divisions) because these clocks, identical and regulated, indicate the same time. It is not simultaneity that precedes time: it is time that precedes simultaneity.' If we analyze what he calls the 'capital fact'—that is, (recalling the train traveler and the observer on the track) that two events, like two lightning flashes, which are simultaneous with respect to the track, are not so with respect to the train—we must say that the fact is misunderstood and worse resolved. 'The events are simultaneous and not simultaneous according to the observer who contemplates them, but not in reality, not in themselves.'

2. **Moving clocks running slow and the limiting speed of light — `C2A3`, `seq=46`, page `105` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > «El reloj en movimiento marcha con más lentitud que en reposo. La velocidad de la luz goza privilegios de velocidad límite»50 . Elevando esta consecuencia analítica a principio dinámico, se puede y se debe decir, según el Relativismo, que la relación entre las medidas de tiempo en sistemas en que se mueve el uno con respecto al otro, depende de su estado de movimiento51 . Esto es lo que ha dado origen a la llamada «paradoja de los relojes», porque serán distintos los tiempos señalados en el reloj O del sistema K y en el reloj O′ del sistema K ′ .
   - **English (`en`):**
     > ‘The clock in motion runs more slowly than at rest. The velocity of light enjoys the privileges of a limiting velocity’<sup class="fn">50</sup>. Elevating this analytical consequence to a dynamic principle, one can and must say, according to Relativism, that the relation between the measures of time in systems where one moves with respect to the other depends on their state of motion<sup class="fn">51</sup>. This is what has given rise to the so-called ‘paradox of the clocks,’ because the times marked on clock O of system K and on clock O′ of system K′ will be different.

3. **St. Thomas on the totality of motion and time in the soul — `C2A4`, `seq=19`, page `114` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Sed motus non habet esse fixum in rebus, nec aliquid actu invenitur in rebus de motu nisi quoddam indivisibile motus, quod est motus divisio: sed totalitas motus accipitur per considerationem animae, comparantis priorem dispositionem mobilis ad posteriorem. Sic igitur et tempus non habet esse extra animam, nisi secundum suum indivisibile: ipsa autem totalitas temporis accipitur per ordinationem animae numerantis prius et posterius in motu. . . ». Com. in Phys., lib. IV, c. XIV, lect. 23, núm. 5.
   - **English (`en`):**
     > Sed motus non habet esse fixum in rebus, nec aliquid actu invenitur in rebus de motu nisi quoddam indivisibile motus, quod est motus divisio: sed totalitas motus accipitur per considerationem animae, comparantis priorem dispositionem mobilis ad posteriorem. Sic igitur et tempus non habet esse extra animam, nisi secundum suum indivisibile: ipsa autem totalitas temporis accipitur per ordinationem animae numerantis prius et posterius in motu. . . '. Com. in Phys., lib. IV, c. XIV, lect. 23, n. 5.

4. **One common time or many, according to common measure — `C2A4`, `seq=38`, page `122` (excerpt, verbatim) and `C2A4`, `seq=41`, page `123` (full):**
   - **`C2A4`, `seq=38`, page `122` — Spanish (`es`):**
     > Por otra parte, debe recordarse el principio del Estagirita en que se establece un paralelismo perfecto entre ambos estudios, el del tiempo y el del movimiento: Oportet loqui de tempore secundum rationem motus; nam tempus est numerus motus secundum prius et posterius 88 . De donde se sigue que todos los movimientos capaces de ser medidos por una sola medida común, tienen un tiempo, el común a todos. Si no pueden ser medidos por una medida, no tendrán el mismo tiempo. Esto sólo es por definición, la cual se cumple cuando se trata de movimientos del mismo género, por ejemplo, movimientos espaciales continuos.
   - **`C2A4`, `seq=38`, page `122` — English (`en`):**
     > On the other hand, one must recall the principle of the Stagirite in which a perfect parallelism is established between both studies, that of time and that of movement: Oportet loqui de tempore secundum rationem motus; nam tempus est numerus motus secundum prius et posterius. From which it follows that all movements capable of being measured by a single common measure have one time, common to all. If they cannot be measured by one measure, they will not have the same time. This is only by definition, which is fulfilled when dealing with movements of the same genus, for example, continuous spatial movements.
   - **`C2A4`, `seq=41`, page `123` — Spanish (`es`):**
     > unum tempus; si qui vero motus sunt qui non possunt una mensura mensurari necesse est quod eorum sit diversum tempus. Cum autem mensura sit homogenea mensurato, ut dicitur in lib. X Metaphys. (tex. comm. 4); manifestum est quod omnia quae sunt unius generis, possunt habere unam mensuram communem non autem quae sunt generum diversorum. Omnes autem motus continui conveniunt in uno genere, in quantum sunt commensurabiles, et ideo possunt habere unam mensuram communem; mensurantur enim omnes simplicissimo motu primi coeli: unde omnium continuorum motuum potest esse unum tempus commune. . . etc.» (Quodlib. II, q. III, art. 5)
   - **`C2A4`, `seq=41`, page `123` — English (`en`):**
     > unum tempus; si qui vero motus sunt qui non possunt una mensura mensurari necesse est quod eorum sit diversum tempus. Cum autem mensura sit homogenea mensurato, ut dicitur in lib. X Metaphys. (tex. comm. 4); manifestum est quod omnia quae sunt unius generis, possunt habere unam mensuram communem non autem quae sunt generum diversorum. Omnes autem motus continui conveniunt in uno genere, in quantum sunt commensurabiles, et ideo possunt habere unam mensuram communem; mensurantur enim omnes simplicissimo motu primi coeli: unde omnium continuorum motuum potest esse unum tempus commune. . . etc.' (Quodlib. II, q. III, art. 5).

5. **Urbano's relativistic conclusions on time and simultaneity — `C2A5`, `seq=3`, page `151` (excerpts of Fifth, Seventh, and Eighth conclusions, verbatim):**
   - **Spanish (`es`):**
     > Quinta. El tiempo absoluto no tiene realidad física. Los datos de tiempo sólo tienen significación si se comparan con determinados sistemas de referencia.
   - **English (`en`):**
     > Fifth: Absolute time has no physical reality. Time data have significance only if compared with determined reference systems.
   - **Spanish (`es`):**
     > Séptima. La simultaneidad de dos fenómenos tiene significación relativa, porque para un observador pueden ser simultáneos fenómenos que no lo sean para otro. Además, pueden ser simultáneos en la percepción subjetiva fenómenos que dejan de serlo en la realidad física, y viceversa. Octava. Una indicación de tiempo no tiene sentido, si no se menciona el sistema de comparación utilizado para la medida del tiempo.
   - **English (`en`):**
     > Seventh: The simultaneity of two phenomena has relative significance, because for one observer phenomena may be simultaneous that are not so for another. Moreover, phenomena may be simultaneous in subjective perception that cease to be so in physical reality, and vice versa. Eighth: An indication of time has no meaning if the system of comparison used for the measurement of time is not mentioned.

6. **Solar mass loss from $M = E/c^2$ — `C3A1`, `seq=66`, page `183` (verbatim):**
   - **Spanish (`es`):**
     > Esto es experimental, como también lo es una consecuencia importantísima, a saber: que la pérdida de energía ha de producir disminución de masa, fenómeno que puede estudiarse principalmente en el Sol. La emisión constante de energía solar, medida por la enorme cifra de 9,4 × 1035 calorías-gramos por segundo, y la emisión de energía de las estrellas ha de producir una disminución de masa muy considerable. Para el sol, la fórmula E M= c2
   - **English (`en`):**
     > This is experimental, as is also a most important consequence, namely: that the loss of energy must produce a diminution of mass, a phenomenon that can be studied principally in the Sun. The constant emission of solar energy, measured by the enormous figure of 9.4 × 10<sup>35</sup> gram-calories per second, and the emission of energy from the stars must produce a very considerable diminution of mass. For the sun, the formula \(M = \frac{E}{c^2}\)

### 2.2 St. Thomas Aquinas and pre-1955 Thomist references

- **Time as the number of motion (*In IV Phys.*, lect. 17, n. 579 Marietti; Aristotle *Phys.* IV.11, 219b1–2):** *tempus nihil aliud est quam numerus motus secundum prius et posterius* (already checked by Claude in the 2026-11-30 pass against `isidore.co/aquinas/Physics4.htm`; log in `SOURCES.csv` when built).
- **The being of time outside and inside the soul (*In IV Phys.*, lect. 23, n. 629 Marietti / Leonine n. 5):** Latin read verbatim in Urbano `C2A4`, `seq=19`, p. 114 (and checked by Claude 2026-11-30 against `isidore.co`).
- **One common time vs. distinct times (*Quodlibet* II, q. 3, a. 5; *S.Th.* I, q. 10, a. 6):** *S.Th.* I, q. 10, a. 6 is already verified in `treatise/SOURCES.csv` (`aquinas-st-1-10-6`). The *Quodlibet* II, q. 3, a. 5 Latin is read verbatim in Urbano `C2A4`, `seq=41`, p. 123 (primary Leonine/Marietti text: **to check** before typesetting).
- **Time as accident of motion (*In IV Phys.*, lect. 16–17; *S.Th.* I, q. 10, a. 4):** **Latin: to check** against the Leonine edition (Rome, 1884/1888).
- **Pre-1955 Thomist interlocutors already in `treatise/bib.tex` (passages to verify before citing):** J. Maritain, *Réflexions sur l'intelligence et sur sa vie propre* (Paris, 1924, `maritain1924`, ch. VII on simultaneity according to Einstein); H. Bergson, *Durée et simultanéité* (1922, `bergson1922`, philosophical interlocutor); Fr. Vial, *Les arguments de M. Einstein* (as cited in Urbano `C2A2` seq 7; primary bibliographic details to verify before adding to `bib.tex`).

### 2.3 Proposed `Ratio Thomistica` box for `treatise/ch03.tex`

**Placement:** Immediately after `\section{The Definition of Simultaneity}` (after `\label{fig:train}`, before `\section{Derivation of the Lorentz Transformation from the Postulates}`).

```tex
\begin{thomistica}{time as the number of motion, and the simultaneity of distant events}
For Aristotle and St.~Thomas, time is not an empty vessel running on by itself independently of bodies, as Newton's absolute time was, but \emph{numerus motus secundum prius et posterius}---``the number of motion according to before and after'' (\emph{Phys.}\ IV.11, 219b1--2; St.~Thomas, \emph{In IV Phys.}, lect.~17, n.~579) \cite{aristotle,aquinasphys}. Outside the mind, only the indivisible \emph{now} of motion is actual; the totality of motion and of time is grasped by the soul comparing the prior and posterior states of what moves (\emph{In IV Phys.}, lect.~23, n.~629). On this ground St.~Thomas held that movements measurable by one common measure share one time, whereas movements that cannot be brought under one common measure do not (\emph{Quodlibet} II, q.~3, a.~5; cf.\ \emph{S.~Th.}\ I, q.~10, a.~6) \cite{aquinasst}.

Fr.~Luis Urbano, O.P., sets this doctrine alongside Einstein's synchronization rule \eqref{eq:sync} (\emph{Einstein y Santo Tomás}, ch.~II) \cite{urbano1926}. Critics such as Fr.~Vial objected that Einstein inverted the order of nature: ``it is not simultaneity that precedes time: it is time that precedes simultaneity,'' so that two lightning flashes cannot in themselves be both simultaneous and not simultaneous (ch.~II, art.~2; cf.\ Maritain \cite{maritain1924}). Urbano replies that Einstein's rule does not abolish the reality of succession in things, but states the conditions under which distant motions can be brought under a single physical measure by signals; without a single universal clock-motion accessible at infinite speed, each reference system carries its own local measure of time (ch.~II, arts.~4--5). What physics establishes here is a law of \emph{measurement} by light signals; whether it also requires denying an ontological present common to distant events remains a question for philosophy, marked here and not decided.
\end{thomistica}
```
*(Note for Claude: check Latin of `Quodlibet II, q. 3, a. 5` against Leonine/Marietti and verify `maritain1924` ch. VII wording before typesetting.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data regression (`regfit.py`) on Rossi and Hall (1941):** B. Rossi and D. B. Hall, "Variation of the rate of decay of mesotrons with momentum," *Phys. Rev.* 59, 223–228 (1941) (`rossi1941` already in `bib.tex` and cited in `ch03.tex` lines 86, 89, 153). Fit the printed Echo Lake / Denver mesotron survival data against momentum to demonstrate time dilation directly from primary observations. *Rule:* Obtain the printed 1941 table before writing any numbers; no numbers from memory.
2. **Cross-reference to Ives and Stilwell (1938):** `ives1938` is already cited in lines 86 and 153; verify exact numerical shift table if an Exemplum is added.

---

## 4. Checklist before `"Done"`

- [x] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [x] Primary Latin verification: *In IV Phys.* lect. 17 and 23 (via Urbano, verbatim) used; *Quodlibet* II q. 3 a. 5, *S.Th.* I q. 10 a. 4 and Maritain left out (not opened).
- [ ] Obtain printed Rossi and Hall (1941) data table and fit with `regfit.py`. **Owed:** table paywalled; Phase 7 marked Done without it by Daniel's decision (2026-12-03).
- [x] Build the `thomistica` box and verified additions into `treatise/ch03.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [x] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [x] Update `treatise/WORKLOG.md` and mark Phase 7 `Done` in `data/mensura_phases.json` only after Claude's final pass.
