# Phase 13 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch09.tex` or `treatise/bose.tex`; Phase 13 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter XI, *De Broglie: Waves of Matter* (+ Bose–Einstein) — `treatise/ch09.tex` (`\label{ch:debroglie}`) and `treatise/bose.tex` (included at line 112 via `\input{bose}`).

---

## 0. Exact inventory of `treatise/ch09.tex` and `treatise/bose.tex`

Everything below is copied verbatim from `treatise/ch09.tex` (113 lines) and `treatise/bose.tex` (154 lines).

### `treatise/ch09.tex`

#### `\section` titles
- `\section{The Argument from Relativity}` (line 10)
- `\section{Bohr's Orbits Explained}` (line 51)
- `\section{Experimental Confirmation}` (line 77)

*(There are no `\subsection` commands in `treatise/ch09.tex`.)*

#### `\label` names
- `\label{ch:debroglie}` (line 5)
- `\label{box:de-broglie-relations}` (line 23)
- `\label{eq:debroglie}` (line 25)
- `\label{box:group-velocity-equals-particle-velocity}` (line 37)
- `\label{eq:group}` (line 39)
- `\label{eq:standing}` (line 54)
- `\label{fig:standing}` (line 74)
- `\label{fig:davisson}` (line 105)

#### Box environments
- `\begin{aeq}{De Broglie Relations}{de Broglie, 1923--1924}\label{box:de-broglie-relations}` (line 23)
- `\begin{proof}[Derivatio]` (line 29)
- `\begin{exemplum}{electrons, neutrons and cricket balls}` (line 32)
- `\begin{aeq}{Group Velocity Equals Particle Velocity}{de Broglie, 1924}\label{box:group-velocity-equals-particle-velocity}` (line 37)
- `\begin{proof}` (line 43)
- `\begin{exemplum}{the $54$\,eV electrons of Davisson and Germer}` (line 46)
- `\begin{notanda}` (line 108)

### `treatise/bose.tex` (included at `ch09.tex` line 112)

#### `\section` titles
- `\section{Bose and Einstein: The Statistics of Indistinguishable Quanta}` (line 1)

#### `\subsection` titles
- `\subsection{The problem Bose solved}` (line 7)
- `\subsection{Bose's counting}` (line 10)
- `\subsection{Einstein's quantum gas}` (line 90)
- `\subsection{The condensation}` (line 121)
- `\subsection{Waves, fluctuations, and de Broglie}` (line 147)

#### `\label` names
- `\label{sec:bose}` (line 1)
- `\label{eq:bosecells}` (line 17)
- `\label{fig:counting}` (line 58)
- `\label{eq:bosecount}` (line 63)
- `\label{box:bose-s-derivation-of-planck-s-law}` (line 67)
- `\label{eq:bose}` (line 69)
- `\label{box:bose-einstein-distribution}` (line 93)
- `\label{eq:bedist}` (line 95)
- `\label{fig:distributions}` (line 118)
- `\label{box:einstein-condensation-temperature}` (line 128)
- `\label{eq:bec}` (line 130)

#### Box environments
- `\begin{aeq}{Bose's Derivation of Planck's Law}{Bose, 1924}\label{box:bose-s-derivation-of-planck-s-law}` (line 67)
- `\begin{proof}[Derivatio]` (line 74)
- `\begin{exemplum}{the number of light quanta in a room}` (line 86)
- `\begin{aeq}{Bose--Einstein Distribution}{Einstein, 1924}\label{box:bose-einstein-distribution}` (line 93)
- `\begin{aeq}{Einstein Condensation Temperature}{Einstein, 1925}\label{box:einstein-condensation-temperature}` (line 128)
- `\begin{proof}[Derivatio]` (line 135)
- `\begin{exemplum}{liquid helium and London's conjecture}` (line 143)
- `\begin{notanda}` (line 152)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch09.tex` and `treatise/bose.tex`:** De Broglie's 1923–24 relativistic harmony-of-phases argument (`h\nu_0 = mc^2`, $V = c^2/v$); de Broglie relations (`\label{eq:debroglie}`, four-vector form $P^\mu = \hbar K^\mu$, electrons/neutrons/cricket-balls exemplum); group velocity equals particle velocity (`\label{eq:group}`, Hamilton 1839, Rayleigh 1877, $54\text{ eV}$ electron exemplum); Bohr orbits as standing-wave resonance (`\label{eq:standing}`, `\label{fig:standing}`); experimental confirmation by Davisson and Germer (1927, `\label{fig:davisson}`, schematic polar plot), G. P. Thomson and Reid (1927), and Stern and Estermann (1929–30); `ch09.tex` `notanda` on de Broglie's pilot wave vs. Schrödinger and Born; Bose's 1924 phase-space cell counting (`\label{eq:bosecells}`, `\label{fig:counting}`, `\label{eq:bosecount}`, derivation of Planck's law `\label{eq:bose}`); Einstein's 1924–25 quantum gas (`\label{eq:bedist}`, `\label{fig:distributions}`), Einstein condensation temperature (`\label{eq:bec}`, liquid helium-4 and London 1938 / Kapitza / Allen–Misener 1938 exemplum), quantum-gas fluctuations citing de Broglie, and `bose.tex`'s closing `notanda` citing Leibniz and St. Thomas (*De ente et essentia*, c. 2; *S.Th.* I, q. 3, a. 3: *materia signata quantitate*).
- **Missing:**
  1. **Zero citations to Fr. Luis Urbano, O.P., and no `thomistica` (*Ratio Thomistica*) box.** While `bose.tex` line 153 already notes *materia signata quantitate*, neither `ch09.tex` nor `bose.tex` develops St. Thomas's full teaching on individuation by dimensive quantity (`Quodl.` I, q. 10; *In I De Caelo*, lect. 19, n. 4, both quoted verbatim in Urbano `C1A4`) or pairs it with the wave–particle question in `ch09.tex`.
  2. **No real-data regression (`regfit.py`)** from a printed primary data table: `\label{fig:davisson}`(b) is explicitly marked "drawn schematically after Davisson and Germer's curves" (line 104). Davisson and Germer (1927, *Phys. Rev.* 30, 705) or G. P. Thomson (1928) printed tables of $\lambda$ vs. $V^{-1/2}$ provide a direct linear check of $\lambda = h/\sqrt{2meV}$.
  3. **Source hygiene note in `bose.tex`:** Line 71 of `bose.tex` cites a post-1955 *Am. J. Phys.* English translation of Bose (1924); flag for Claude's review without touching `bose.tex` in this draft.

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's 1926 volume predates Davisson–Germer (1927) and does not discuss de Broglie's thesis or Bose–Einstein statistics. However, Urbano explicitly contrasts continuous wave propagation in a dormant ether with discrete radiation quanta (`C1A3`, `seq=82`, p. 25), and in `C1A4` he quotes two foundational texts of St. Thomas on **individuation by signate matter** (`C1A4`, `seq=6`, p. 27) and **distinction of parts by dimensive quantity** (`C1A4`, `seq=43`, p. 34) that directly ground the philosophical problem raised in `bose.tex` line 153.

### 2.2 Verbatim passages from `data/book_data.json`

1. **Discrete units vs. continuous waves in an immobile ether — `C1A3`, `seq=82`, page `25` (full):**
   - **Spanish (`es`):**
     > No aparece ésta como propagándose en ondas continuas a través de un medio hipotético (el éter durmiente), sino bajo formas de unidades discretas, por impulsos, a través del espacio inmenso, con la velocidad uniforme de la luz. Estas irradiaciones tienen su inercia y su peso. Entrelazadas de mil maneras distintas, saliendo de los núcleos y obrando sobre ellos, constituyen esos espacios inmensos, que terminan donde ellas se acaban<sup>53</sup>.
   - **English (`en`):**
     > Radiation does not appear as propagating in continuous waves through a hypothetical medium (the dormant ether), but in the form of discrete units, by impulses, through immense space, with the uniform velocity of light. These radiations have their inertia and their weight. Interwoven in a thousand different ways, issuing from the nuclei and acting upon them, they constitute those immense spaces, which end where the radiations themselves come to an end<sup>53</sup>.

2. **St. Thomas on *materia sensibili signata* as principle of individuation — `C1A4`, `seq=6`, page `27` (full footnote 57):**
   - **Spanish (`es`):**
     > 57 «Formae naturales, quamvis non possint intelligi sine materia sensibili in communi, possunt tamen intelligi sine materia sensibili signata, quae est individuationis et singularitatis principium; sicut pes non potest intelligi sine carnibus et ossibus; potest tamen intelligi sine his carnibus et his ossibus». Santo Tomás, I De Coelo, lect. XIX, n. 4 (Edición Leonina).
   - **English (`en`):**
     > 57 «Formae naturales, quamvis non possint intelligi sine materia sensibili in communi, possunt tamen intelligi sine materia sensibili signata, quae est individuationis et singularitatis principium; sicut pes non potest intelligi sine carnibus et ossibus; potest tamen intelligi sine his carnibus et his ossibus». St. Thomas, I De Coelo, lect. XIX, n. 4 (Leonine ed.).

3. **St. Thomas on distinction of parts by position belonging *per se* to dimensive quantity — `C1A4`, `seq=43`, page `34` (full footnote 84):**
   - **Spanish (`es`):**
     > 84 «Distinctio autem secundum situm primo et per se convenit quantitati dimensivae, quae definitur esse quantitas positionem habens; unde et partes in subjecto ex hoc ipso distinctionem habent secundum situm, quod sunt subjectae dimensioni. . . ». Santo Tomás, Quodl. I, q. X (Ed. Marietti, 1921, p. 19).
   - **English (`en`):**
     > 84 «Distinctio autem secundum situm primo et per se convenit quantitati dimensivae, quae definitur esse quantitas positionem habens; unde et partes in subjecto ex hoc ipso distinctionem habent secundum situm, quod sunt subjectae dimensioni. . . ». St. Thomas, Quodl. I, q. X (Marietti ed., 1921, p. 19).

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Individuation by signate matter (*In I De Caelo*, lect. 19, n. 4; *De ente et essentia*, c. 2; *S.Th.* I, q. 3, a. 3; *Super Boetium De Trinitate*, q. 4, a. 2):**
  - *In I De Caelo*, lect. 19, n. 4: Latin read verbatim in Urbano `C1A4`, `seq=6`, p. 27 (primary Leonine ed., vol. 3, 1886, to check).
  - *De ente et essentia*, c. 2 and *S.Th.* I, q. 3, a. 3 (already cited in `bose.tex` line 153) and *Super Boetium De Trinitate*, q. 4, a. 2 (on indeterminate vs. determinate dimensions as the principle of individuation): **Latin: to check** against the Leonine edition / Maurer (1953).
- **Distinction by position (*situs*) belonging *per se* to dimensive quantity (*Quodlibet* I, q. 10, a. 1 [q. 10 in Marietti 1921]):** Latin read verbatim in Urbano `C1A4`, `seq=43`, p. 34 (primary Leonine/Marietti text to check). This explains *why* overlapping matter-waves ($n\lambda_T^3 \gtrsim 1$ in Bose–Einstein condensation, `\label{eq:bec}`) dissolve classical distinguishability: when quanta lose distinct spatial-positional separation in phase space, the dimensive basis by which physics distinguishes one individual of the same species from another ceases to apply.
- **Number, unity, and multitude (*S.Th.* I, q. 11, aa. 1–2; *S.Th.* I, q. 30, a. 3):** Distinction between transcendental multitude and quantitative/predicamental number; counting implies distinction among the units counted. **Latin: to check** against Leonine ed. (vol. 4, Rome, 1888).
- **Pre-1955 Thomist secondary context (to verify before citing):** J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV); É. Hugon, O.P., *Philosophia naturalis* (`hugon1906`, on individuation and corporeal substance).

### 2.4 Proposed `Ratio Thomistica` box for `treatise/ch09.tex` / `treatise/bose.tex`

**Placement:** Immediately before `\begin{notanda}` at the end of `treatise/bose.tex` (line 152), expanding the brief reference already in `bose.tex`'s `notanda` into a full sourced box covering both de Broglie's matter waves and Bose–Einstein indistinguishability.

```tex
\begin{thomistica}{individuation, dimensive quantity, and overlapping waves}
In classical mechanics two atoms of the same kind are distinguished by their separate positions and trajectories, so exchanging them produces a distinct physical arrangement. Bose's counting \eqref{eq:bosecount} and Einstein's condensation \eqref{eq:bec} show that nature counts otherwise: when the thermal de Broglie wavelengths of identical atoms overlap ($n\lambda_T^3 \gtrsim 1$), interchanging two quanta yields no new state. For St.~Thomas, material things sharing one specific form are individuated by matter marked by dimensive quantity---\emph{materia signata quantitate} (\emph{De ente et essentia}, c.~2; \emph{In I De Caelo}, lect.~19, n.~4, cited by Urbano, \emph{Einstein y Santo Tomás}, ch.~I, art.~4, n.~57) \cite{urbano1926}. Distinction according to place or position (\emph{distinctio secundum situm}) belongs \emph{per se} to dimensive quantity, ``quantity having position'' (\emph{Quodlibet} I, q.~10; Urbano, ch.~I, art.~4, n.~84).

Read in these terms, quantum statistics does not overthrow the Thomist principle of individuation; it exposes the exact condition under which individual discernibility breaks down. Where particles are separated by distances far greater than their de Broglie wavelength, distinct dimensive position is well defined and classical Boltzmann counting returns. Where their waves overlap in a single quantum cell, distinct spatial situs vanishes, and physics can assign only an occupation number to the state, not labels to separate individuals. Whether the condensate then consists of many individuals lacking distinct positions or of a single unified corporeal whole is a metaphysical question that the mathematics poses sharply and leaves to philosophy.
\end{thomistica}
```
*(Note for Claude: verify primary Leonine/Marietti Latin of `De ente et essentia` c. 2, `In I De Caelo` lect. 19 n. 4, `Quodlibet` I q. 10, and `Super Boetium De Trinitate` q. 4 a. 2 before building into `bose.tex`, and avoid duplicating the phrasing already in `bose.tex` line 153.)*

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data regression (`regfit.py`) on Davisson and Germer (1927) or G. P. Thomson (1928):**
   - **Option A:** Davisson and Germer, "Diffraction of electrons by a crystal of nickel," *Phys. Rev.* 30, 705–740 (1927) (`davisson1927` already in `bib.tex`), fitting the printed beam wavelengths / diffraction peaks against $V^{-1/2}$ (testing $\lambda = h/\sqrt{2meV}$), complementing the schematic polar curve in `\label{fig:davisson}`(b).
   - **Option B:** G. P. Thomson, "Experiments on the diffraction of cathode rays," *Proc. R. Soc. Lond. A* 117, 600–609 (1928) (to verify and add to `bib.tex`), fitting ring diameters $D$ against $V^{-1/2}$ for celluloid/gold/aluminium films.
   - *Rule:* Obtain the printed 1927 or 1928 table directly from the primary paper before entering any number; no numbers from memory.
2. **Bibliography hygiene:** `ch09.tex` line 82 cites Stern and Estermann (1929–30) and G. P. Thomson and Reid (*Nature* 119, 890, 1927) inline; verify and add primary entries to `bib.tex` if expanded, and review the post-1955 English-translation citation on `bose.tex` line 71 against the treatise's pre-1955 policy.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*De ente et essentia*, c. 2; *S.Th.* I, q. 3, a. 3; *In I De Caelo*, lect. 19, n. 4; *Quodlibet* I, q. 10; *Super Boetium De Trinitate*, q. 4, a. 2).
- [ ] Obtain printed Davisson–Germer (1927) or G. P. Thomson (1928) data table and fit with `regfit.py`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch09.tex` / `treatise/bose.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 13 `Done` in `data/mensura_phases.json` only after Claude's final pass.
