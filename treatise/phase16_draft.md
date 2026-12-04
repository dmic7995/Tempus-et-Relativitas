# Phase 16 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch12.tex`; Phase 16 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter XIV, *Uncertainty, Complementarity, Copenhagen* — `treatise/ch12.tex` (`\label{ch:copenhagen}`).

---

## 0. Exact inventory of `treatise/ch12.tex`

Everything below is copied verbatim from `treatise/ch12.tex` (268 lines).

### `\section` titles
- `\section{Heisenberg's Indeterminacy Relations}` (line 10)
- `\section{Bohr's Complementarity}` (line 101)
- `\section{The Solvay Conferences and the Bohr--Einstein Debate}` (line 150)
- `\section{Einstein, Podolsky and Rosen, 1935}` (line 203)
- `\section{The Copenhagen Interpretation: A Summary}` (line 234)

### `\subsection` titles
- `\subsection{The $\gamma$-ray microscope}` (line 13)
- `\subsection{The exact relation}` (line 43)
- `\subsection{Energy and time}` (line 98)
- `\subsection{The photon box (Sixth Solvay Conference, 1930)}` (line 153)
- `\subsection{Bohr's reply}` (line 229)

### `\label` names
- `\label{ch:copenhagen}` (line 5)
- `\label{fig:microscope}` (line 32)
- `\label{box:heisenberg-kennard-uncertainty-relation}` (line 46)
- `\label{eq:uncertainty}` (line 48)
- `\label{box:robertson-s-general-uncertainty-relation}` (line 56)
- `\label{eq:robertson}` (line 58)
- `\label{fig:packet}` (line 95)
- `\label{fig:complementarity}` (line 147)
- `\label{sec:photonbox}` (line 153)
- `\label{fig:photonbox}` (line 173)
- `\label{box:bohr-s-energy-time-analysis-of-the-photon-box}` (line 176)
- `\label{eq:photonbox}` (line 178)
- `\label{fig:epr}` (line 226)
- `\label{fig:schnitt}` (line 261)

### Box environments
- `\begin{proof}[Derivatio (semi-classical)]` (line 35)
- `\begin{aeq}{Heisenberg--Kennard Uncertainty Relation}{Heisenberg, 1927; Kennard, 1927}\label{box:heisenberg-kennard-uncertainty-relation}` (line 46)
- `\begin{exemplum}{an electron in an atom, and a grain of dust}` (line 52)
- `\begin{aeq}{Robertson's General Uncertainty Relation}{Robertson, 1929}\label{box:robertson-s-general-uncertainty-relation}` (line 56)
- `\begin{proof}` (line 62)
- `\begin{exemplum}{two components of spin}` (line 69)
- `\begin{scholium}[Liturgical]` (line 120)
- `\begin{aeq}{Bohr's Energy--Time Analysis of the Photon Box}{Bohr, 1930; published 1949}\label{box:bohr-s-energy-time-analysis-of-the-photon-box}` (line 176)
- `\begin{proof}[Derivatio (after Bohr)]` (line 182)
- `\begin{exemplum}{the natural width of a spectral line}` (line 197)
- `\begin{definitio}[Criterion of reality, EPR]` (line 206)
- `\begin{notanda}` (line 264)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch12.tex`:** Heisenberg's 1927 indeterminacy paper (`heisenberg1927`), the $\gamma$-ray microscope (`\label{fig:microscope}`, Abbe 1873, Compton recoil); Kennard's 1927 exact inequality (`\label{eq:uncertainty}`, atom vs. dust-grain exemplum) and Robertson's 1929 general operator proof (`\label{eq:robertson}`, spin exemplum, Gaussian wave-packet `\label{fig:packet}`); energy–time uncertainty (Pauli 1933 on non-existence of a self-adjoint time operator, Mandelstam–Tamm 1945); Bohr's Como lecture of 16 September 1927 (`bohr1928`) on complementarity (four theses, liturgical scholium on *Dan.* iii. 72 and Bohr's 1947 motto, double-slit complementarity `\label{fig:complementarity}`); Fifth and Sixth Solvay Conferences (1927, 1930; Bohr 1949), Einstein's photon box and Bohr's gravitational red-shift reply (`\label{fig:photonbox}`, `\label{eq:photonbox}`, Weisskopf–Wigner 1930 natural line-width exemplum); EPR 1935 (`epr1935`, reality criterion, `\label{fig:epr}`), Bohr's October 1935 reply (`bohr1935`), Schrödinger's 1935 entanglement and cat (`schrodinger1935`), Grete Hermann (1935) on von Neumann's proof and causality, and Bohm's 1952 non-local hidden-variable model (`bohm1952`); seven-thesis summary of the Copenhagen interpretation and Heisenberg's *Schnitt* (`\label{fig:schnitt}`); closing `notanda` naming four decisive philosophical questions: (1) causality, (2) realism, (3) potency and act, and (4) locality.
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** Chapter XIV is the closing chapter of *Pars Prima* and its `notanda` frames the exact four philosophical questions (causality, realism, potency/act, locality) that a Thomist reconciliation must address, yet contains no Thomistic sources or `Ratio Thomistica` box.
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **Bibliography hygiene:** Grete Hermann (1935), Weisskopf and Wigner (1930), Mandelstam and Tamm (1945), Weyl (1928), and Schrödinger (1930) are cited inline without `bib.tex` keys; verify primary pre-1955 references when building.

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's 1926 book (and its 1927 *Divus Thomas* Appendix, `AP1`–`AP9`) predates Heisenberg's indeterminacy paper (1927), Bohr's Como lecture (1927), and EPR (1935). However, Urbano's Appendix directly confronts the epistemological confusion between the **objective order of reality** and the **subjective / observer-dependent order of measurement** (`AP4`, `seq=1`; `AP5`, `seq=3`), while Chapter III (`C3A3`, `seq=13`; `C3A5`, `seq=18`) states the classical Scholastic principles of **locality (no action at a distance)** and **potency and act**—addressing the very four philosophical headings listed in `ch12.tex`'s closing `notanda`.

### 2.2 Verbatim passages from `data/book_data.json`

1. **Real physical happenings independent of being known, distinguished from human measurement — `AP4`, `seq=1`, page `224` (opening excerpt, verbatim):**
   - **Spanish (`es`):**
     > Esto acontece en la realidad, aunque nadie lo conozca. Pero el hombre, el alma, ve ese fenómeno <i>mientras</i> se realiza. Va cambiando su ser de sitio, o de cualidad, o de volumen.
   - **English (`en`):**
     > This takes place in reality, even if no one knows it. But man, the soul, sees this phenomenon <i>while</i> it takes place. Its being goes changing place, or quality, or volume.

2. **Distinguishing the real physical order from the observing consciousness (moderate realism) — `AP5`, `seq=3`, page `226` (opening excerpt, verbatim):**
   - **Spanish (`es`):**
     > Para responder a todo esto, que se parece a un tobogán de ideas, hay que decir que jamás he confundido el movimiento <i>real</i> con el movimiento anímico, ni he colocado al observador <i>en medio de la trayectoria</i>, entre las zonas pasadas y las futuras. Basta leer con detención las páginas dedicadas al estudio de ese problema <i>El alma y el tiempo</i> en el art. IV del Capítulo II de esta obra (ps. 87-89), para convencerse de la desorientación que sufre el P. Vial. Recordando la doctrina de los Universales—nuestro realismo templado—.afirmamos que de la realidad extrae la razón humana la idea general de tiempo, valiéndose muchas veces de la reciprocidad que existe entre tiempo y movimiento.
   - **English (`en`):**
     > To respond to all of this, which resembles a toboggan of ideas, it must be said that never have I confused <i>real</i> motion with psychic motion, nor have I placed the observer <i>in the middle of the trajectory</i>, between the past and the future zones. It suffices to read attentively the pages dedicated to the study of this problem, <i>The Soul and Time</i>, in art. IV of Chapter II of this work (pp. 87–89), to become convinced of the disorientation that Fr. Vial suffers. Recalling the doctrine of the Universals — our tempered realism — we affirm that from reality the human reason extracts the general idea of time, availing itself many times of the reciprocity that exists between time and motion.

3. **Scholastic principle of locality (no agent acts at a distance) — `C3A3`, `seq=13`, page `202` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Nullum agens operatur in distans tam substantia quam virtute: he ahí el principio donde se estrellan las disquisiciones newtonianas103 .
   - **English (`en`):**
     > Nullum agens operatur in distans tam substantia quam virtute: there is the principle upon which the Newtonian disquisitions are wrecked.

4. **Potency and imperfect act (*In III Phys.*, lect. 5, n. 16) — `C3A5`, `seq=18`, page `192` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > De motu enim in rerum natura nihil aliud est quam actus imperfectus, qui est inchoatio quaedam actus perfecti in eo quod movetur: sicut in eo qui dealbatur, jam incipit esse aliquid albedinis. . .
   - **English (`en`):**
     > De motu enim in rerum natura nihil aliud est quam actus imperfectus, qui est inchoatio quaedam actus perfecti in eo quod movetur: sicut in eo qui dealbatur, jam incipit esse aliquid albedinis. . .

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Realism of truth and priority of being over human knowing (*Quaestiones disputatae de veritate*, q. 1, a. 1–2; *S.Th.* I, q. 16, a. 1):** Natural things measure our intellect, not our intellect natural things; human knowledge depends on sensible interaction with things, yet the being of natural things does not depend on human observation. **Latin: to check** against the Leonine edition (1888) and Mulligan/McGlynn/Schmidt (1952–54, `aquinasdever` already in `bib.tex`). Directly separates the epistemological truth in Bohr's complementarity (human measurement requires physical interaction and classical apparatus) from ontological idealism (the claim that nothing exists apart from observation).
- **Causality vs. mechanistic determinism (*S.Th.* I, q. 2, a. 3; q. 19, a. 8; q. 116, a. 1; *In VI Metaph.*, lect. 3; *In I Peri Hermeneias*, lect. 14):** St. Thomas sharply distinguishes the universal principle of causality (nothing passes from potency to act except through something in act) from Laplacean necessity or human predictability; contingency (*contingentia*) in natural causes is compatible with real causality and divine providence. **Latin: to check** against the Leonine edition (1888–89) and Marietti (1915/1950). This directly answers `ch12.tex` `notanda` (1) (and aligns with Grete Hermann's 1935 distinction between predictability and causality).
- **Potency and act (*In III Phys.*, lect. 5; *In IX Metaph.*, lect. 1, 5, 7):** *In III Phys.*, lect. 5, n. 16 read verbatim in Urbano `C3A5`, `seq=18`, p. 192 (primary Leonine text to check); *In IX Metaph.*, lect. 1, 5, 7 (**Latin: to check**).
- **Locality / contact of mover and moved (*In VII Phys.*, lect. 3; *S.Th.* I, q. 8, a. 1; Roselli n. 701):** *In VII Phys.*, lect. 3 is already verified in `treatise/SOURCES.csv` (`aquinas-phys7-l3`), and Roselli n. 701 in `urbano-roselli` (`C3A3` seq 13). *S.Th.* I, q. 8, a. 1 (contact of power vs. bodily contact): **Latin: to check** against Leonine ed. (1888). Illuminates why EPR's locality principle (`\label{fig:epr}`) and Bohm's 1952 non-locality (`bohm1952`) pose a genuine metaphysical tension with relativistic causality.
- **Pre-1955 Thomist secondary context already in `treatise/bib.tex` (passages to verify before citing):** J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV, explicitly discussing Heisenberg's indeterminacy relation and the confusion of physical predictability with the philosophical principle of causality); D. Dubarle, O.P. (`dubarle1952`, 1950/1952).

### 2.4 Proposed `Ratio Thomistica` box for `treatise/ch12.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `\section{The Copenhagen Interpretation: A Summary}` (line 264).

```tex
\begin{thomistica}{indeterminacy, causality, and moderate realism}
The four questions at the close of this chapter lie at the very heart of Thomist natural philosophy. First, on \emph{causality}: classical mechanics equated the principle of causality with Laplacean predictability from exact initial positions and momenta. St.~Thomas never made that identification. The metaphysical principle---that nothing passes from potency to act save through something in act (\emph{S.~Th.}\ I, q.~2, a.~3)---does not entail that every secondary physical cause acts with mechanical determinism, nor that human instruments must be able to measure every antecedent condition (\emph{In VI Metaph.}, lect.~3; \emph{S.~Th.}\ I, q.~116, a.~1) \cite{aquinasst,aquinasmeta}. Indeterminacy \eqref{eq:uncertainty} refutes Laplacean determinism, not causality itself (cf.\ Maritain \cite{maritain1932}, ch.~IV).

Second, on \emph{realism} and \emph{measurement}: Bohr is right that human observation of an atomic system requires physical interaction and a classical record, but it does not follow that physical reality exists only when observed. For St.~Thomas, natural things are the measure of human knowledge, not human knowledge the measure of things (\emph{De veritate}, q.~1, aa.~1--2) \cite{aquinasdever}; as Fr.~Urbano insists in his Appendix, physical change ``takes place in reality, even if no one knows it,'' even though human reason requires sensible coincidence to measure it (\emph{Einstein y Santo Tomás}, Apéndice, arts.~IV--V) \cite{urbano1926}. Third, on \emph{potency and act}, the transition from an undetermined superposition of possibilities to a single actual outcome invites careful comparison with St.~Thomas's doctrine of real potency ordered to act (\emph{In III Phys.}, lect.~5; \emph{In IX Metaph.}, lect.~1) \cite{aquinasphys}. Finally, on \emph{locality}, EPR's challenge revives the classical axiom \emph{nullum agens operatur in distans} (Chapter~\ref{ch:em}, \emph{Notanda}; Urbano, ch.~III, art.~3, n.~103), leaving the tension between relativistic locality and quantum entanglement unresolved at the close of this history.
\end{thomistica}
```
*(Note for Claude: verify primary Latin of `S.Th.` I, q. 2, a. 3; q. 16, a. 1; q. 116, a. 1; `De veritate`, q. 1, aa. 1–2; `In VI Metaph.`, lect. 3; and `In IX Metaph.`, lect. 1; also verify exact chapter label for Chapter II (`\ref{ch:em}` vs. actual label in `ch00.tex`) before building into `ch12.tex`.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Primary bibliography entries for works cited inline in `ch12.tex`:**
   - G. Hermann, *Die naturphilosophischen Grundlagen der Quantenmechanik* (Berlin: Springer, 1935; *Abh. Fries'schen Schule* N.F. 6, 75–152, 1935) — cited line 232.
   - L. Mandelstam and I. Tamm, "The uncertainty relation between energy and time in non-relativistic quantum mechanics," *J. Phys. (USSR)* 9, 249–254 (1945) — cited line 99.
   - V. Weisskopf and E. Wigner, "Berechnung der natürlichen Linienbreite auf Grund der Diracschen Lichttheorie," *Z. Phys.* 63, 54–73 (1930) — cited line 198.
   - H. Weyl, *Gruppentheorie und Quantenmechanik* (Leipzig: Hirzel, 1928) — cited line 50.
   - *Rule:* Verify exact titles, volumes, and page ranges against primary records before adding to `treatise/bib.tex` and logging in `treatise/SOURCES.csv`.
2. **Cross-reference check:** Confirm `Appendix~\ref{app:cs}` (line 63), `Appendix~\ref{app:fourier}` (line 74), `\eqref{eq:ccr}` (line 67), and `\eqref{eq:redshift}` (line 187) resolve cleanly in the build.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*De veritate*, q. 1, aa. 1–2; *S.Th.* I, q. 2, a. 3; q. 8, a. 1; q. 16, a. 1; q. 116, a. 1; *In VI Metaph.*, lect. 3; *In IX Metaph.*, lect. 1, 5, 7) and Maritain (`maritain1932`, ch. IV).
- [ ] Verify inline pre-1955 physics references (Hermann 1935, Mandelstam–Tamm 1945, Weisskopf–Wigner 1930, Weyl 1928) and exact `\ref` target for Chapter II.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch12.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 16 `Done` in `data/mensura_phases.json` only after Claude's final pass.
