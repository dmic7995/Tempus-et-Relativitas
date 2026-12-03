# Phase 9 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT for Claude review and augmentation (`treatise/PHASE_REVIEW_RULE.md`). Not yet built into `treatise/ch05.tex`; Phase 9 remains `Planned` in `data/mensura_phases.json` until Claude completes its review, augmentation, and build pass.
**Prepared by:** Gemini (from `~/Tempus-gemini`, reading the repository files directly).
**Target:** Chapter VII, *The General Theory of Relativity* — `treatise/ch05.tex` (`\label{ch:gr}`).

---

## 0. Exact inventory of `treatise/ch05.tex`

Everything below is copied verbatim from `treatise/ch05.tex` (314 lines).

### `\section` titles
- `\section{The Principle of Equivalence}` (line 10)
- `\section{The Geometry of Riemann}` (line 67)
- `\section{The Field Equations}` (line 145)
- `\section{The Schwarzschild Solution and the Three Classical Tests}` (line 161)
- `\section{The Universe as a Whole}` (line 265)

### `\subsection` titles
- `\subsection{Geodesics}` (line 78)
- `\subsection{Curvature}` (line 100)
- `\subsection{The perihelion of Mercury}` (line 176)
- `\subsection{The deflection of light}` (line 245)

### `\label` names
- `\label{ch:gr}` (line 5)
- `\label{box:gravitational-red-shift}` (line 17)
- `\label{eq:redshift}` (line 19)
- `\label{fig:equivalence}` (line 64)
- `\label{eq:metric}` (line 73)
- `\label{box:geodesic-equation}` (line 81)
- `\label{eq:geodesic}` (line 83)
- `\label{box:riemann-curvature-tensor}` (line 102)
- `\label{eq:riemann}` (line 104)
- `\label{eq:bianchi}` (line 110)
- `\label{fig:curvature}` (line 142)
- `\label{box:einstein-field-equations}` (line 148)
- `\label{eq:efe}` (line 150)
- `\label{box:schwarzschild-metric}` (line 164)
- `\label{eq:schwarzschild}` (line 166)
- `\label{box:relativistic-orbit-equation-and-perihelion-advance}` (line 179)
- `\label{eq:perihelion}` (line 181)
- `\label{fig:tests}` (line 242)
- `\label{box:deflection-of-light-by-the-sun}` (line 247)
- `\label{eq:deflection}` (line 249)
- `\label{box:field-equations-with-cosmological-constant}` (line 267)
- `\label{eq:lambda}` (line 269)
- `\label{box:friedmann-lema-tre-equation}` (line 275)
- `\label{eq:friedmann}` (line 277)
- `\label{fig:friedmann}` (line 305)

### Box environments
- `\begin{postulatum}[Principle of Equivalence]` (line 13)
- `\begin{aeq}{Gravitational Red-shift}{Einstein, 1907, 1911}\label{box:gravitational-red-shift}` (line 17)
- `\begin{proof}[Derivatio]` (line 23)
- `\begin{exemplum}{the Sun, and a white dwarf}` (line 26)
- `\begin{definitio}` (line 70)
- `\begin{aeq}{Geodesic Equation}{Christoffel, 1869; Einstein, 1913}\label{box:geodesic-equation}` (line 81)
- `\begin{proof}[Derivatio]` (line 87)
- `\begin{exemplum}{recovering Newton's falling stone}` (line 94)
- `\begin{aeq}{Riemann Curvature Tensor}{Riemann, 1854; Christoffel, 1869}\label{box:riemann-curvature-tensor}` (line 102)
- `\begin{aeq}{Einstein Field Equations}{Einstein, 25 Nov.\ 1915; Hilbert, 1915}\label{box:einstein-field-equations}` (line 148)
- `\begin{exemplum}{how weak the curvature of ordinary matter is}` (line 156)
- `\begin{aeq}{Schwarzschild Metric}{Schwarzschild, 1916}\label{box:schwarzschild-metric}` (line 164)
- `\begin{exemplum}{Schwarzschild radii, and clocks on the Sun}` (line 170)
- `\begin{aeq}{Relativistic Orbit Equation and Perihelion Advance}{Einstein, 1915}\label{box:relativistic-orbit-equation-and-perihelion-advance}` (line 179)
- `\begin{proof}[Derivatio]` (line 185)
- `\begin{exemplum}{Mercury, Venus and the Earth}` (line 200)
- `\begin{aeq}{Deflection of Light by the Sun}{Einstein, 1915; Eddington et al., 1919}\label{box:deflection-of-light-by-the-sun}` (line 247)
- `\begin{exemplum}{the Sun and Jupiter}` (line 258)
- `\begin{aeq}{Field Equations with Cosmological Constant}{Einstein, 1917}\label{box:field-equations-with-cosmological-constant}` (line 267)
- `\begin{aeq}{Friedmann--Lemaître Equation}{Friedmann, 1922; Lemaître, 1927}\label{box:friedmann-lema-tre-equation}` (line 275)
- `\begin{exemplum}{Hubble's constant and the age of the universe}` (line 282)
- `\begin{scholium}[Historical]` (line 308)
- `\begin{notanda}` (line 312)

---

## 1. Gap analysis (what is already covered vs. what is missing)

- **Already covered in `treatise/ch05.tex`:** Equivalence principle (`\label{fig:equivalence}`); gravitational red-shift (`\label{eq:redshift}`, Adams 1925 on Sirius B); pseudo-Riemannian metric (`\label{eq:metric}`), geodesics (`\label{eq:geodesic}`), Riemann curvature tensor (`\label{eq:riemann}`), contracted Bianchi identity (`\label{eq:bianchi}`), Flamm's paraboloid (`\label{fig:curvature}`); Einstein–Hilbert field equations (`\label{eq:efe}`, Nov. 1915; Oppenheimer–Snyder 1939 noted in exemplum); Schwarzschild metric (`\label{eq:schwarzschild}`); Mercury's perihelion advance (`\label{eq:perihelion}`, $43.0''$/century); solar light deflection (`\label{eq:deflection}`, $1.75''$; Dyson–Eddington 1919 Sobral and Príncipe results; `\label{fig:tests}`); cosmological constant (`\label{eq:lambda}`, 1917); Friedmann–Lemaître equation (`\label{eq:friedmann}`, 1922/1927), Hubble (1929), Lemaître's primeval atom (1931), Baade's distance-scale revision (1952), and `\label{fig:friedmann}`; historical scholium on Pius XII's *Un'Ora* (22 Nov. 1951) and Lemaître; closing `notanda` on dynamical spacetime, Newton–Clarke vs. Leibniz, the hole and point-coincidence arguments, and general covariance.
- **Missing:**
  1. **Zero citations to Fr. Luis Urbano, O.P., or St. Thomas Aquinas.** Urbano's *Einstein y Santo Tomás* (1926) engages general relativity directly across Chapters I and III: the equivalence of gravitational and inertial mass, the physical meaning of the metric potentials $g_{ik}$, the elimination of Newtonian action at a distance via gravitational fields, the bending of starlight in the 1919 eclipse, and the finite yet unbounded universe.
  2. **No `thomistica` (*Ratio Thomistica*) box.** The closing `notanda` raises the question whether dynamical spacetime is substance or relation, and the `scholium` notes Pius XII's *Un'Ora* (1951) and Lemaître on physical beginning vs. theological creation, but neither is paired with St. Thomas's texts on the finitude of the world, the non-existence of an outer void, action at a distance, or the demonstrability of a temporal beginning.
  3. **No real-data regression (`regfit.py`)** from a printed primary observational table (house practice since Phase 3).

---

## 2. Urbano (1926) and Thomist material (pre-1955 sources only)

### 2.1 Verbatim passages from Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926) (`data/book_data.json`)

1. **Metric coefficients $g_{ik}$ as physical gravitational potentials conditioning curvature — `C1A3`, `seq=62`, page `22`:**
   - **Spanish (`es`):**
     > obtenida de la (A) por cambio sencillo de coordenadas. Es como decir que la naturaleza del espacio, la Geometría en el espacio, el grado de curvatura del Universo, son cosas que dependen de los fenómenos físicos y que se evalúan con ellos<sup>43</sup>. Si miramos una región del Universo, en que no hay densidad de materia, ni electricidad, etc., habremos de dar unos valores a los coeficientes <i>g<sub>ik</sub></i>; en otra región donde haya más materia o electricidad, variarán los valores de <i>g<sub>ik</sub></i>. «En una palabra: los valores numéricos de <i>g<sub>ik</sub></i> que determinan la forma de la <i>superficie-Universo</i>, son condicionados por el contenido mismo del Universo», y forman lo que llama Einstein «coeficientes de gravitación».
   - **English (`en`):**
     > obtained from (A) by a simple change of coordinates. It is as much as to say that the nature of space, the Geometry in space, the degree of curvature of the Universe, are things that depend on physical phenomena and are evaluated with them<sup>43</sup>. If we look at a region of the Universe in which there is no density of matter, nor electricity, etc., we shall have to give certain values to the coefficients <i>g<sub>ik</sub></i>; in another region where there is more matter or electricity, the values of <i>g<sub>ik</sub></i> will vary. “In a word: the numerical values of <i>g<sub>ik</sub></i> that determine the form of the <i>Universe-surface</i> are conditioned by the very content of the Universe,” and they form what Einstein calls “gravitational coefficients.”

2. **Principle of equivalence (inertial and gravitational mass; Einstein's room-laboratory) — `C1A3`, `seq=17`, page `15` (opening excerpt, verbatim):**
   - **Spanish (`es`):**
     > La experiencia demuestra que para un campo gravitatorio dado, la aceleración es siempre la misma e independiente de la naturaleza y del estado del cuerpo. De donde resulta que la relación entre la masa pesante y la masa de inercia, es también la misma para todos los cuerpos; y por tanto, escogiendo convenientemente las unidades, puede hacerse esta relación igual a la unidad, y entonces se obtiene el siguiente enunciado: La masa pesante y la masa de inercia de un cuerpo son las mismas. Hasta el presente, la Mecánica ha registrado esta proposición importante, pero no la ha interpretado<sup>26</sup>. La anterior identidad, que según se recordará, aparece en las Físicas elementales como primera ley de Galileo acerca de la caída de los cuerpos, comprobada experimentalmente con el tubo de Newton, sirvió a Einstein para demostrar la relatividad generalizada. Se valió del símil ingenioso de aquella caja en forma de habitación-laboratorio, donde un observador estudia los fenómenos, completamente aislado, hasta de la influencia del campo gravitatorio terrestre. Si se comunica un movimiento uniformemente acelerado a la caja, se observarán dentro de ella los mismos fenómenos que actualmente observamos en nuestras habitaciones.
   - **English (`en`):**
     > Experience shows that for a given gravitational field the acceleration is always the same and independent of the nature and state of the body. It follows that the ratio between the gravitational mass and the inertial mass is also the same for all bodies; and therefore, by choosing the units suitably, this ratio can be made equal to unity, and one then obtains the following statement: The gravitational mass and the inertial mass of a body are the same. Until now, Mechanics has recorded this important proposition but has not interpreted it<sup>26</sup>. The foregoing identity, which, as will be remembered, appears in elementary Physics textbooks as Galileo’s first law of falling bodies, verified experimentally with Newton’s tube, served Einstein to demonstrate generalized relativity. He made use of the ingenious image of that box in the form of a room-laboratory in which an observer studies phenomena completely isolated, even from the influence of the earth’s gravitational field. If a uniformly accelerated motion is imparted to the box, the same phenomena will be observed inside it that we now observe in our rooms.

3. **Finite yet unbounded Universe (relativistic conclusions) — `C1A5`, `seq=9` and `seq=10`, page `45`:**
   - **`C1A5`, `seq=9`, page `45` — Spanish (`es`):**
     > <b>Séptima.</b> El estudio analítico del invariante <i>ds</i><sup>2</sup> nos permite llegar a la conclusión luminosa de que «El universo es finito». La naturaleza del «espacio-Universo» y el grado de curvatura del mismo, dependen de los fenómenos físicos, de la densidad de la materia. Por esto han llegado algunos astrónomos a calcular el valor de R, o sea el radio del Universo esférico o cuasi esférico.
   - **`C1A5`, `seq=9`, page `45` — English (`en`):**
     > <b>Seventh.</b> The analytical study of the invariant <i>ds</i><sup>2</sup> allows us to reach the luminous conclusion that “The universe is finite.” The nature of “space-as-Universe” and its degree of curvature depend on physical phenomena, on the density of matter. That is why some astronomers have come to calculate the value of R, that is, the radius of the spherical or quasi-spherical Universe.
   - **`C1A5`, `seq=10`, page `45` — Spanish (`es`):**
     > <b>Octava.</b> Pero este Universo «finito» no está limitado, no tiene tapias. Él lleva dentro de sí mismo la finitud, «se cierra armoniosamente sobre sí mismo».
   - **`C1A5`, `seq=10`, page `45` — English (`en`):**
     > <b>Eighth.</b> But this “finite” Universe is not bounded; it has no walls. It carries its finitude within itself; it “closes harmoniously upon itself.”

4. **Thomist conclusions on the finite, self-bounded Universe and its beginning — `C1A5`, `seq=22` (page `46`) and `seq=24` (page `47`):**
   - **`C1A5`, `seq=22`, page `46` — Spanish (`es`):**
     > <b>Octava.</b> El «Universo», que tuvo principio (según la Fe nos dice, sin que la razón lo pueda demostrar), es «finito». De muchas maneras se evidencia esta última cualidad del Universo, como si la razón quisiera desquitarse de no poder demostrar la primera. Sobresalen las demostraciones de carácter matemático, fundadas en el movimiento de rotación que tiene el mundo, y las de carácter físico, basadas en la idea de «gravedad».
   - **`C1A5`, `seq=22`, page `46` — English (`en`):**
     > <b>Eighth.</b> The “Universe,” which had a beginning (as Faith tells us, though reason cannot demonstrate it), is “finite.” This latter quality of the Universe is shown in many ways, as if reason wished to make up for not being able to demonstrate the former. Outstanding are the demonstrations of a mathematical character, founded on the rotational motion of the world, and those of a physical character, based on the idea of “gravity.”
   - **`C1A5`, `seq=24`, page `47` — Spanish (`es`):**
     > <b>Décima.</b> El Universo finito tiene en esa ley de gravitación metafísica (si se admite la expresión) la explicación profunda de su naturaleza, en cuanto es continente de todos los seres corpóreos. Y como nada puede limitar el Universo, debe decirse que no está en lugar ninguno, que se limita a sí mismo, y por lo tanto puede afirmarse que es «finito y no está limitado».
   - **`C1A5`, `seq=24`, page `47` — English (`en`):**
     > <b>Tenth.</b> The finite Universe has in that law of metaphysical gravitation (if the expression be allowed) the profound explanation of its nature, in so far as it is the container of all corporeal beings. And since nothing can bound the Universe, it must be said that it is in no place, that it bounds itself, and therefore it can be asserted that it is “finite and not bounded.”

5. **Elimination of action at a distance via gravitational potentials (citing Einstein's 1920 Leiden lecture) — `C3A1`, `seq=54`, page `180` (excerpt, verbatim):**
   - **Spanish (`es`):**
     > Hay en el Universo campos de gravitación y campos electromagnéticos. Ningún espacio, por mínimo que sea, puede concebirse sin potenciales de gravitación, los cuales le confieren sus propiedades métricas. La existencia del campo de gravitación está íntimamente ligada a la existencia del espacio.
   - **English (`en`):**
     > There are in the Universe gravitational fields and electromagnetic fields. No space, however minimal, can be conceived without gravitational potentials, which confer upon it its metric properties. The existence of the gravitational field is intimately bound to the existence of space.
   - **Continuation (`C3A1`, `seq=54`, page `180`, verbatim):**
     - **Spanish (`es`):**
       > Concluyamos afirmando que las acciones a distancia, en el sentido en que antes se defendían, son imposibles; se realizan a través de los campos de gravitación, como se ejerce la acción magnética a través de su propio campo.
     - **English (`en`):**
       > Let us conclude by affirming that actions at a distance, in the sense in which they were formerly defended, are impossible; they are realized through gravitational fields, just as magnetic action is exercised through its own field.

6. **Harmonious conclusions on gravitation, the 1919 eclipse, and Einstein's principle of identity — `C3A5b`, `seq=7`, page `199` (excerpts of Seventh, Eleventh, and Thirteenth conclusions, verbatim):**
   - **Seventh conclusion — Spanish (`es`):**
     > Séptima. Las acciones a distancia son imposibles. Si se admite que unos astros influyen sobre otros por medio de la gravitación, es necesario llenar los espacios interplanetarios para que trasmitan dicha acción a su través. Esa fue la misión mecánica del éter. Rechazando éste, como lo hizo Ritz, es necesario admitir un intermediario que sirva de vehículo a las acciones de unos cuerpos sobre otros; y este intermedio lo forman potenciales de gravitación extendidos por todos los espacios, pues «no puede concebirse ningún espacio, por mínimo que sea, sin potenciales de gravitación, los cuales le confieren sus propiedades métricas» a través de cuyos campos gravitatorios se trasmiten las acciones, desapareciendo el absurdo de que se verifiquen a distancia.
   - **Seventh conclusion — English (`en`):**
     > Seventh. Actions at a distance are impossible. If it is admitted that some heavenly bodies influence others by means of gravitation, it is necessary to fill the interplanetary spaces so that they may transmit said action through themselves. That was the mechanical mission of the ether. Rejecting it, as Ritz did, it is necessary to admit an intermediary that serves as vehicle for the actions of some bodies upon others; and this intermediary is formed by gravitational potentials extended throughout all spaces, for “no space, however minimal, can be conceived without gravitational potentials, which confer upon it its metrical properties,” through whose gravitational fields the actions are transmitted, the absurdity of their being verified at a distance disappearing.
   - **Eleventh conclusion — Spanish (`es`):**
     > Undécima. La energía, bajo su aspecto de potencial, es el origen de la inercia que se atribuye a la materia. Esta noción corresponde a la realidad, representada analíticamente por el tensor de energía y de impulsión. Por ser inerte, la energía está sometida a los campos gravitatorios, y por eso debe decirse que la luz, por ejemplo, tiene su peso, y que, al pasar muy cerca del sol, sentirá la atracción de su campo gravitatorio fortísimo y se desviará un poco de su trayectoria recta, la cual se curvará contorneando de lejos el disco solar. Einstein calculó teóricamente los desplazamientos que habían de sufrir en consecuencia de ese hecho, los rayos luminosos de varias estrellas y el eclipse de 1919 le dió la razón.
   - **Eleventh conclusion — English (`en`):**
     > Eleventh. Energy, under its aspect of potential, is the origin of the inertia attributed to matter. This notion corresponds to reality, represented analytically by the energy-momentum tensor. Being inert, energy is subject to gravitational fields, and therefore it must be said that light, for example, has its weight, and that, when passing very near the sun, it will feel the attraction of its most powerful gravitational field and will deviate slightly from its straight trajectory, which will curve around the solar disc from afar. Einstein theoretically calculated the displacements that the luminous rays of various stars would have to undergo as a consequence of this fact, and the eclipse of 1919 proved him right.
   - **Thirteenth conclusion — Spanish (`es`):**
     > Décimatercera. El movimiento rectilíneo y uniforme que la Mecánica clásica atribuía a la inercia no debe distinguirse en el fondo del movimiento que tiene un cuerpo sometido a la gravitación. Es consecuencia del principio de identidad de Einstein. Sólo en este sentido restringido es posible sostener el famoso principio de inercia
   - **Thirteenth conclusion — English (`en`):**
     > Thirteenth. The rectilinear and uniform motion that classical Mechanics attributed to inertia ought not to be fundamentally distinguished from the motion of a body subject to gravitation. It is a consequence of Einstein’s principle of identity. Only in this restricted sense is it possible to maintain the famous principle of inertia.

### 2.2 St. Thomas Aquinas and pre-1955 Thomist references

- **Beginning of the world and creation (*S.Th.* I, q. 46, a. 2):** The temporal beginning of the world is an article of faith, not demonstratively proved by reason (as distinct from creation itself, *S.Th.* I, q. 45, aa. 1–2, which is ontological dependence in being). **Latin: to check** against the Leonine edition (vol. 4, Rome, 1888). Directly illuminates the `scholium` on Pope Pius XII's *Un'Ora* (22 Nov. 1951; *AAS* 44, 1952, 31–43 — primary text to verify) and Lemaître's distinction between physical origin and creation, and aligns with Urbano `C1A5`, `seq=22`, p. 46.
- **Finitude of the Universe and absence of an outer void (*In I De Caelo*, lect. 11, n. 4; lect. 21, n. 3; *In IV Phys.*, lect. 6–8):**
  - *In I De Caelo*, lect. 11, n. 4: Latin read verbatim in Urbano `C1A4`, `seq=82`, p. 41: `Non est infinitum (secundum magnitudinem) sed habet finem` (primary Leonine ed., vol. 3, Rome, 1886, to check).
  - *In I De Caelo*, lect. 21, n. 3: Latin read verbatim in Urbano `C1A4`, `seq=68`, p. 38: `Stoici posuerunt vacuum infinitum in cujus quadam parte est mundus: et ita relinquitur secundum eos quod extra extremam circumferentiam esset vacuum` (primary Leonine ed., vol. 3, 1886, to check).
  - *In IV Phys.*, lect. 6–8 (place as the containing surface; the whole universe is not in a place *per se*): **Latin: to check** against Leonine ed., vol. 2 (Rome, 1884).
- **Unity and order of the Universe (*S.Th.* I, q. 47, a. 3, co. and ad 1):** Latin read verbatim in Urbano `C1A4`, `seq=74`, p. 39 (with footnotes `seq=80`–`81`, pp. 40–41): `quod haec est ratio quare mundus est unus, quia debent omnia esse ordinata uno ordine et ad unum` and `quaecumque autem sunt a Deo, ordinem habent ad invicem et ad ipsum Deum` (primary Leonine text to check).
- **Rejection of action at a distance (*In VII Phys.*, lect. 3; Roselli, *Summa philosophica*, vol. II, q. XIV, n. 701):** *In VII Phys.*, lect. 3 is already verified in `treatise/SOURCES.csv` (`aquinas-phys7-l3`, Marietti n. 903 / Leonine n. 7) for Chapter II; Roselli's axiom `Nullum agens operatur in distans tam substantia quam virtute` is read verbatim in Urbano `C3A3`, `seq=13`, p. 202 (already in `SOURCES.csv` `urbano-roselli`). General relativity removes Newtonian instantaneous action at a distance by transmitting gravitation through the metric field $g_{\mu\nu}$ (Urbano `C3A1`, `seq=54`, p. 180; `C3A5b`, `seq=7`, p. 199).
- **Pre-1955 Thomist interlocutors already in `treatise/bib.tex` (passages to verify before citing):** D. Nys, *La notion d'espace* (1922, `nys1922`); A.-D. Sertillanges, O.P., *L'idée de création et ses retentissements en philosophie* (1945, `sertillanges1921`).

### 2.3 Proposed placement in `treatise/ch05.tex`

Add a `thomistica` (*Ratio Thomistica*) box after `\section{The Universe as a Whole}` (immediately before `\begin{scholium}[Historical]` or paired with `\begin{notanda}`), organized around three points:
1. **No action at a distance:** From Newton's instantaneous pull across empty space to the gravitational potentials $g_{\mu\nu}$ (linking Chapter II's `notanda`, Einstein's 1920 Leiden address `einstein1920`, Roselli n. 701, and Urbano `C3A1` seq 54 / `C3A5b` seq 7).
2. **A finite, unbounded universe:** Comparing Einstein's closed spatial geometry with St. Thomas (*In I De Caelo*, lect. 11 & 21) as drawn out by Urbano (`C1A5` seqs 9–10, 24), while noting carefully that St. Thomas's argument is philosophical and tied to geocentric cosmology whereas Einstein's is metric and empirical (and Friedmann–Lemaître admit open and flat solutions alongside closed ones).
3. **Beginning of the world vs. creation:** Clarifying the `scholium` on Pius XII's *Un'Ora* (1951) and Lemaître via *S.Th.* I, q. 46, a. 2 (and Urbano `C1A5` seq 22), marking the distinction without deciding the debate.

---

## 3. Proposed physics additions (pre-1955 only, to verify before building)

1. **Real-data regression (`regfit.py`) — choose one verified primary table:**
   - **Option A (Cosmology):** Hubble's 1929 Table 1 of 24 extragalactic nebulae (*Proc. Natl. Acad. Sci. USA* 15, 168–173, 1929; `hubble1929` already in `bib.tex`), fitting radial velocity $v$ against distance $d$ to extract Hubble's $H_0 \approx 500\text{ km s}^{-1}\text{ Mpc}^{-1}$ and showing the scatter directly.
   - **Option B (Light deflection):** Dyson, Eddington, and Davidson's 1919 Sobral 4-inch plate star displacements (*Phil. Trans. R. Soc. Lond. A* 220, 291–333, 1920; `dyson1920` already in `bib.tex`), testing radial deflection against $1/b$.
   - *Rule:* Obtain the printed 1929 or 1920 table from the primary paper before writing any number or running `regfit.py`; no numbers from memory.
2. **Cross-reference to Einstein's 1920 Leiden address (`einstein1920`):** Already in `bib.tex` and noted in `prolog.tex`; a short cross-reference in the closing `notanda` connects the dynamical metric field of Chapter VII with the demise of the mechanical æther in Chapter III (`ch01.tex`).
3. **Bibliography hygiene:** `ch05.tex` line 21 cites W. S. Adams (1925, *PNAS* 11, 382), line 157 cites Oppenheimer and Snyder (1939; *Phys. Rev.* 56, 455 — to verify), line 283 cites Baade (1952), and line 309 cites Pius XII (*Un'Ora*, 22 Nov. 1951). Verify primary citations before adding any missing entries to `treatise/bib.tex` and logging in `treatise/SOURCES.csv`. Also verify `\eqref{eq:photonbox}` (line 21) resolves cleanly to `ch12.tex`.

---

## 4. Checklist before `"Done"`

- [ ] Claude review and augmentation pass on this draft (`treatise/PHASE_REVIEW_RULE.md` §2).
- [ ] Primary Latin verification of St. Thomas (*S.Th.* I, q. 46, a. 2; q. 47, a. 3; *In I De Caelo*, lect. 11 & 21; *In IV Phys.*, lect. 6–8) and Pius XII (*Un'Ora*, 1951).
- [ ] Obtain printed primary table for §3 real-data regression and fit with `regfit.py`.
- [ ] Build the `thomistica` box and verified additions into `treatise/ch05.tex` (adding, never deleting existing work); update `bib.tex` and `SOURCES.csv`.
- [ ] Run `cd treatise && ./build.sh 3 && python3 check.py` (`HARD FAILURES: none`) and `python3 tools/guard_finished.py` (`GUARD: ok`); inspect every changed page.
- [ ] Update `treatise/WORKLOG.md` and mark Phase 9 `Done` in `data/mensura_phases.json` only after Claude's final pass.
