# Phase 10 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch06.tex`; Phase 10 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter VIII, *Planck and the Quantum of Action* — `treatise/ch06.tex` (`\label{ch:planck}`).

---

## 0. Exact inventory of `treatise/ch06.tex`

Everything below is copied verbatim from `treatise/ch06.tex` (190 lines).

### `\section` titles
- `\section{What Thermodynamics Alone Could Establish}` (line 10)
- `\section{Two Laws That Failed}` (line 30)
- `\section{Planck's Law}` (line 87)
- `\section{Consequences of Planck's Law}` (line 152)

### `\subsection` titles
- `\subsection{The Stefan--Boltzmann law}` (line 11)
- `\subsection{Wien's displacement law}` (line 20)
- `\subsection{Planck's own derivation: entropy and complexions}` (line 101)
- `\subsection{The modern derivation: Boltzmann weighting of discrete energies}` (line 124)

### `\label` names
- `\label{ch:planck}` (line 5)
- `\label{box:wien-s-displacement-form-of-the-spectrum}` (line 22)
- `\label{eq:wiendisp}` (line 24)
- `\label{box:rayleigh-jeans-law}` (line 33)
- `\label{eq:rj}` (line 35)
- `\label{fig:cavity}` (line 84)
- `\label{box:planck-s-radiation-law}` (line 90)
- `\label{eq:planck}` (line 92)
- `\label{fig:blackbody}` (line 149)
- `\label{box:stefan-boltzmann-law}` (line 153)
- `\label{eq:sb}` (line 155)
- `\label{box:wien-s-displacement-law}` (line 171)
- `\label{eq:wienmax}` (line 173)

### Box environments
- `\begin{proof}[Derivatio (Boltzmann, 1884)]` (line 13)
- `\begin{aeq}{Wien's Displacement Form of the Spectrum}{Wien, 1893}\label{box:wien-s-displacement-form-of-the-spectrum}` (line 22)
- `\begin{aeq}{Rayleigh--Jeans Law}{Rayleigh, 1900; Jeans, 1905}\label{box:rayleigh-jeans-law}` (line 33)
- `\begin{proof}[Derivatio]` (line 39)
- `\begin{exemplum}{how badly the classical law fails for sunlight}` (line 50)
- `\begin{aeq}{Planck's Radiation Law}{Planck, 14 Dec.\ 1900}\label{box:planck-s-radiation-law}` (line 90)
- `\begin{exemplum}{the mean energy of a mode, warm and cold}` (line 96)
- `\begin{proof}[Derivatio]` (line 104)
- `\begin{aeq}{Stefan--Boltzmann Law}{Stefan, 1879; Boltzmann, 1884; constant from Planck}\label{box:stefan-boltzmann-law}` (line 153)
- `\begin{proof}[Derivatio]` (line 159)
- `\begin{exemplum}{the luminosity of the Sun}` (line 166)
- `\begin{aeq}{Wien's Displacement Law}{Wien, 1893; constant from Planck}\label{box:wien-s-displacement-law}` (line 171)
- `\begin{proof}[Derivatio]` (line 177)
- `\begin{exemplum}{the colour of stars and of bodies}` (line 180)
- `\begin{notanda}` (line 188)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch06.tex`:** Kirchhoff's universal cavity radiation (1859–60); Stefan–Boltzmann law (Stefan 1879; Boltzmann's 1884 thermodynamic proof; evaluation of $a$ and $\sigma$ via $\zeta(4) = \pi^4/90$, `\label{eq:sb}`); Wien's displacement form (`\label{eq:wiendisp}`, 1893) and Wien's 1896 guess; Rayleigh–Jeans law (`\label{eq:rj}`, 1900/1905, with mode-counting and equipartition derivation, sunlight exemplum, ultraviolet catastrophe named by Ehrenfest 1911, `\label{fig:cavity}`); Planck's radiation law (`\label{eq:planck}`, 19 Oct. and 14 Dec. 1900, 1901; Rubens–Kurlbaum and Lummer–Pringsheim cited in `\fs`); both Planck's complexion/entropy derivation ($S = k \log W$, $\varepsilon = h\nu$) and the discrete Boltzmann-weighted mean energy derivation; black-body wavelength curves (`\label{fig:blackbody}`); Wien's displacement constant (`\label{eq:wienmax}`, $2.898\times 10^{-3}\text{ m K}$, stellar colours exemplum); Planck's 1901 determinations of $h, k, N_A, e$; closing `notanda` noting that $h$ has dimensions of action and posing the philosophical question whether this discreteness belongs to nature or to our description of it ("a question for the philosopher of quantity").
- **Missing:**
  1. **Zero citations to St. Thomas Aquinas or Fr. Luis Urbano, O.P.** The closing `notanda` explicitly calls the discreteness of action "a question for the philosopher of quantity," yet supplies no Thomistic texts on quantity, measure, continuity, or *minima naturalia*.
  2. **No `thomistica` (*Ratio Thomistica*) box.**
  3. **No real-data comparison/fit (`regfit.py`)** against the 1900 Berlin cavity-radiation measurements (Rubens–Kurlbaum 1900 or Lummer–Pringsheim 1899–1900) that forced Planck's formula.

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Scope note on Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926)

Urbano's book is a study of relativity, not of black-body radiation; he does not discuss Kirchhoff's cavity, Rayleigh–Jeans, or Planck's radiation formula. He does, however, explicitly pair Max Planck's quantum theory with Einstein's relativity when describing the collapse of classical matter–energy dualism (citing Louis Rougier, *La Matière et l'Énergie selon la théorie de la relativité et la théorie des Quanta*, Paris, 1921), and in Chapter I, Article 4 (`C1A4`) he expounds St. Thomas's doctrine of **quantity and measure**—including the exact distinction between an arbitrary unit that is "indivisible by proportion, not by nature" and natural measure—which bears directly on the philosophical question raised at the close of `ch06.tex`.

### 2.2 Verbatim passages from `data/book_data.json`

1. **Planck's quantum theory paired with Einstein on cosmic matter–energy — `C1A3`, `seq=80`, page `24` (and footnote `seq=90`, page `25`):**
   - **`C1A3`, `seq=80`, page `24` — Spanish (`es`):**
     > Aunque más adelante volvamos sobre estas ideas, algo debemos decir ahora para completar la exposición doctrinal. Aquellos coeficientes g<sub>ik</sub>, que se recordará fueron llamados por Einstein «potenciales gravitatorios», tienen una significación física. La gravitación invade con sus campos de fuerza el Universo entero, donde millones de astros en continuo movimiento son causa de variaciones constantes. Hay una energía cuya velocidad es máxima: la «luz», la cual se difunde por todo el Universo, con su masa y su peso, como una forma de energía electromagnética<sup>51</sup>. Por otra parte, materia y energía son dos aspectos distintos de una misma entidad física. Esto es lo que llama Levi Civita «principio de identificación», entre materia y energía o también de materialización de la energía o, finalmente, de inercia y peso de la misma energía<sup>52</sup>. Esta concepción de la materia cósmica, hija por igual de Einstein y de la teoría de los «quanta», de Max Planck, nos ofrece un espacio «lleno», porque ningún punto de él carece de energía.
   - **`C1A3`, `seq=80`, page `24` — English (`en`):**
     > Although we shall return to these ideas later, we must say something now to complete the doctrinal exposition. Those coefficients g<sub>ik</sub>, which, it will be remembered, Einstein called “gravitational potentials,” have a physical meaning. Gravitation invades the entire Universe with its fields of force, where millions of stars in continual motion cause constant variations. There is one energy whose velocity is the greatest: “light,” which spreads through the whole Universe, with its mass and its weight, as a form of electromagnetic energy<sup>51</sup>. On the other hand, matter and energy are two distinct aspects of one and the same physical entity. This is what Levi-Civita calls the “principle of identification” between matter and energy, or also of the materialization of energy, or finally, of the inertia and weight of that same energy<sup>52</sup>. This conception of cosmic matter, offspring alike of Einstein and of Max Planck’s “quantum” theory, offers us a “full” space, because no point of it lacks energy.
   - **`C1A3`, `seq=90`, page `25` — Spanish (`es`):**
     > 53 Cf. Rougier, La Matière et l’Énergie selon la théorie de la relativité et la théorie des Quanta, París, 1921, ch. V y VII.
   - **`C1A3`, `seq=90`, page `25` — English (`en`):**
     > 53 Cf. Rougier, La Matière et l’Énergie selon la théorie de la relativité et la théorie des Quanta [Matter and Energy according to the Theory of Relativity and the Quantum Theory], Paris, 1921, chs. V and VII.

2. **Planck's quantum theory and the collapse of matter–energy dualism — `C3A1`, `seq=57`, page `181` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Por eso, como principio general de la concepción dualista del Universo, debe establecerse lo siguiente: La materia sola es dotada de masa, peso y estructura; la energía no tiene ni masa, ni peso, ni estructura. Poco a poco se ha ido desmoronando la barrera que entre las dos categorías de seres había levantado la experiencia (para recordar la frase de Mayer), hasta llegar a la Teoría de la Relatividad de Einstein y la teoría de los quanta de Max Planck. La materia es energía y la energía es materia: ambas están dotadas de inercia, porque en realidad son la misma cosa.
   - **English (`en`):**
     > For this reason, as a general principle of the dualistic conception of the Universe, the following must be established: Matter alone is endowed with mass, weight and structure; energy has neither mass, nor weight, nor structure. Little by little the barrier that experience had raised between the two categories of beings has been crumbling (to recall Mayer’s phrase), until the arrival of Einstein’s Theory of Relativity and the quantum theory of Max Planck. Matter is energy and energy is matter: both are endowed with inertia, because in reality they are the same thing.

3. **St. Thomas on measure and the indivisibility of the unit (by proportion vs. by nature) — `C1A4`, `seq=11` (page `27`), `seq=12` (page `27`), and `seq=13` (page `28`):**
   - **`C1A4`, `seq=11`, page `27` (opening sentences, verbatim) — Spanish (`es`):**
     > La unidad sirve para medir el número, así como cualquier otra cantidad. La elección de esta unidad es arbitraria; por eso la medición es algo esencialmente relativo<sup>61</sup>. La unidad misma que los hombres emplean (el pie, por ejemplo, para pequeñas longitudes) es algo indivisible, pero no por su naturaleza, sino por la proporción, es decir, para que el denominador del quebrado métrico sea la «unidad»<sup>62</sup>.
   - **`C1A4`, `seq=11`, page `27` (opening sentences, verbatim) — English (`en`):**
     > Unity serves to measure number, as it does any other quantity. The choice of this unit is arbitrary; that is why measurement is something essentially relative<sup>61</sup>. The very unit men employ (the foot, for example, for small lengths) is something indivisible, not by its nature but by proportion, that is, so that the denominator of the metrical fraction may be “unity”<sup>62</sup>.
   - **`C1A4`, `seq=12`, page `27` — Spanish (`es`):**
     > 61 «Mensura autem nihil aliud est quam id quo quantitas rei cognoscitur. Quantitas vero rei cognoscitur per unum aut numerum. . . Ulterius autem omnis cognoscitur per unum. . . ». Santo Tomás, X Metaphys., lect. II, n. 1.938 (Ed. del Colegio Angélico de Roma, MCMXV). «Mensura autem habet rationem principii, quia per mensuram res mensuratae cognoscuntur». Idem, V Metaphys., lect. VIII, n. 872.
   - **`C1A4`, `seq=12`, page `27` — English (`en`):**
     > 61 «Mensura autem nihil aliud est quam id quo quantitas rei cognoscitur. Quantitas vero rei cognoscitur per unum aut numerum. . . Ulterius autem omnis cognoscitur per unum. . . ». St. Thomas, X Metaphys., lect. II, n. 1.938 (ed. of the Collegio Angelico, Rome, MCMXV). «Mensura autem habet rationem principii, quia per mensuram res mensuratae cognoscuntur». Idem, V Metaphys., lect. VIII, n. 872.
   - **`C1A4`, `seq=13`, page `28` — Spanish (`es`):**
     > 62 «In mensuratione linearum utuntur homines quasi indivisibili mensura pedali. . . quae quidem indivisibilis est proportione, sed non natura». Santo Tomás, X Metaphys., lect. II, núm. 1944 (Ed. del Colegio Angélico, Roma).
   - **`C1A4`, `seq=13`, page `28` — English (`en`):**
     > 62 «In mensuratione linearum utuntur homines quasi indivisibili mensura pedali. . . quae quidem indivisibilis est proportione, sed non natura». St. Thomas, X Metaphys., lect. II, no. 1944 (ed. of the Collegio Angelico, Rome).

4. **Measurement belongs properly to quantity — `C2A4`, `seq=50`, page `127`:**
   - **Spanish (`es`):**
     > homo, sed in quantum est motum et quiescens. Mensuratio enim proprie debetur quantitati: cujus ergo quantitas tempore mensuratur, illud proprie tempore mensuratur». Comm. Phys., lib. IV, c. XII, lec. 20, núm. 10. 96«Ad continuitatem autem motus, est et tempus continuum; nam tempus secundum
   - **English (`en`):**
     > homo, sed in quantum est motum et quiescens. Mensuratio enim proprie debetur quantitati: cujus ergo quantitas tempore mensuratur, illud proprie tempore mensuratur'. Comm. Phys., lib. IV, c. XII, lec. 20, n. 10. 96'Ad continuitatem autem motus, est et tempus continuum; nam tempus secundum

### 2.3 St. Thomas Aquinas and pre-1955 Thomist references

- **Measure and the indivisible unit (*In X Metaph.*, lect. 2, nn. 1938, 1944; *In V Metaph.*, lect. 8, n. 872):** Already listed in `treatise/bib.tex` under `aquinasmeta` (Cathala/Marietti 1915, rev. Spiazzi 1950). The Latin quoted above is read verbatim from Urbano `C1A4`, `seq=12`–`13`, pp. 27–28 (primary Marietti text to check before typesetting). Philosophy of quantity connection: in measuring continuous magnitude, human units (such as the foot) are treated *quasi indivisibili* by proportion, not by nature; Planck's constant $h$ confronts physics with a quantum of action that appears indivisible *in the physical exchange itself*, not merely by human convention.
- **Continuum and infinite divisibility in potency (*In VI Phys.*, lect. 1–2 and lect. 5):** Aristotle's proof (*Phys.* VI.1–2) that no continuum—magnitude, motion, or time—is composed of indivisibles, and that mathematical quantity is divisible *in infinitum* in potency. **Latin: to check** against the Leonine edition (vol. 2, Rome, 1884).
- **Natural minima (*minima naturalia*) (*In I Phys.*, lect. 9, on Aristotle *Phys.* I.4, 187b13–188a5):** While mathematical quantity is indefinitely divisible, a natural substance (such as flesh, bone, or an element) has a lower bound of quantity below which it cannot exist under its substantial form. **Latin: to check** against the Leonine edition (vol. 2, Rome, 1884). This classical Scholastic distinction between *mathematical* divisibility without limit and *physical* minima frames Planck's discovery without collapsing the mathematical continuum into atomism.
- **Saving the appearances vs. physical cause (*S.Th.* I, q. 32, a. 1, ad 2):** Already verified in `treatise/SOURCES.csv` (`aquinas-st-1-32-1-ad2`, Phase 2) and linked to the Prolegomena. Directly illuminates Planck's own remark (quoted in `ch06.tex`'s closing `notanda`) that his 1900 hypothesis was at first "a purely formal assumption" and an "act of desperation"—a mathematical counting device to save the black-body curve before Einstein (1905) and later experiments forced a physical reading.
- **Pre-1955 Thomist secondary context already in `treatise/bib.tex` (passages to verify before citing):** J. Maritain, *Les degrés du savoir* (1932, `maritain1932`, ch. IV on mathematical vs. ontological explanation in physics); D. Dubarle, O.P. (`dubarle1952`, 1950/1952). Also note Planck's own pre-1955 essay on least action already in `bib.tex` (`planck1915`).

### 2.4 Proposed placement in `treatise/ch06.tex`

Add a `thomistica` (*Ratio Thomistica*) box at the end of `\section{Consequences of Planck's Law}` (immediately before `\begin{notanda}`), distinguishing:
1. **Mathematical continuity vs. physical minima:** *In VI Phys.* (continuous magnitude not composed of indivisibles) vs. *In I Phys.*, lect. 9 (*minima naturalia* in physical substances).
2. **Conventional measure vs. natural constant:** *In X Metaph.*, lect. 2 (human units indivisible by proportion, not by nature, as cited by Urbano `C1A4` seqs 11–13) contrasted with Planck's constant $h$.
3. **Formal hypothesis vs. physical reality:** *S.Th.* I, q. 32, a. 1, ad 2, connecting Planck's early caution ("a purely formal assumption") to the open question left at the end of `ch06.tex` and carried forward into Chapter IX (`ch07.tex`).

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data comparison (`regfit.py`):** Rubens and Kurlbaum's October 1900 long-wavelength black-body measurements ($\lambda = 51.2\,\mu\text{m}$ reststrahlen from rock-salt/fluorite, *Sitzungsber. Preuss. Akad.* 1900, 929; full paper *Ann. Phys.* 4, 649, 1901 — already cited in `ch06.tex` line 94), plotting measured intensity against temperature $T$ alongside Wien's 1896 law, Rayleigh–Jeans, and Planck's law. *Rule:* Obtain the printed 1900/1901 table before writing any data or running `regfit.py`; no numbers from memory.
2. **Brief historical note on Planck's natural units (1899):** In May 1899 (*Sitzungsber. Preuss. Akad.* 1899, 440 — primary text and page to verify before adding to `bib.tex`), even before his December 1900 derivation, Planck observed that his radiation constants $b$ (later $h$) and $a$ (later $h/k$), together with $c$ and $G$, define natural units of length, mass, time, and temperature independent of particular bodies or terrestrial standards. This connects directly to the *In X Metaph.*, lect. 2 discussion of arbitrary vs. natural measures.
3. **Cross-reference to Kelvin's second cloud and Einstein's 1907 specific heats:** `prolog.tex` already discusses Kelvin's 1900 second cloud (equipartition and specific heats, verified in `SOURCES.csv` `kelvin-1900-content`), and `appchron.tex` line 54 lists Einstein's 1907 quantum theory of specific heats (*Ann. Phys.* 22, 180, 1907 — to verify if added to `bib.tex`). A short paragraph noting that Einstein applied Planck's oscillator energy $h\nu/(\mathrm{e}^{h\nu/kT} - 1)$ to solid lattices in 1907 shows that quantization was not confined to cavity walls.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*In X Metaph.*, lect. 2; *In V Metaph.*, lect. 8; *In VI Phys.*, lect. 1–2, 5; *In I Phys.*, lect. 9).
- [ ] Obtain printed Rubens–Kurlbaum (1900/1901) table for §3 real-data comparison and fit with `regfit.py`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch06.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 10 `Done` in `data/mensura_phases.json` only after Claude's final pass.
