# Phase 6 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT, corrected by Claude 2026-11-30; augmentation pass (sources checked) 2026-12-03, see §6. Not yet built into the chapter; the phase stays `Planned` until the §5 checklist is complete.
**Prepared by:** Gemini (gathering and first draft); review and correction by Claude.
**Target:** Chapter IV, *Lorentz, FitzGerald and Poincaré* — `treatise/ch02.tex` (label `ch:lorentz`).

---

## 0. Claude review (2026-11-30): what was wrong and what changed

1. **Wrong target file.** The first draft aimed at `treatise/ch03.tex`, taking its chapter numbers from the old ledger names. After the Phase 3 renumbering (WORKLOG, *Conventions*), `ch03.tex` is Chapter V, the special theory. The contraction, local time and Poincaré material belongs in **`ch02.tex` (Chapter IV)**. Michelson–Morley itself is already in Chapter III (`ch01.tex`, §III.6), now with a regression on the 1887 readings (Phase 5). The ledger has been corrected.
2. **Duplication.** `ch02.tex` already contains the Lorentz force, the contraction hypothesis (with an aeq box and figure), local time and the transformation of 1904, the invariance of the wave equation, and the mass of the moving electron, all with source footnotes. The draft's §§3.1–3.4 restated these at a lower level. They are kept below only as an outline, marked where each point is already covered.
3. **Error: local time.** The draft gave Lorentz's local time of 1895 as `t' = γ(t − vx/c²)`. In 1895 (*Versuch*) Lorentz's *Ortszeit* was the first-order quantity `t' = t − vx/c²`, with no factor γ. The full transformation with γ came in 1899 and 1904, and Poincaré gave the exact form and named it in 1905. `ch02.tex` already states this correctly.
4. **Error: source rule.** The Scholastic section rested on "the *Cursus* (*Biologia et Psychologia*, *De potentiis*)". The *Cursus* is the project's own course and is not a pre-1955 source. It has been removed. The Thomist material below cites St Thomas and Urbano by article and note.
5. **Missing:** `ch02.tex` cites neither St Thomas nor Urbano. That gap is the real contribution this phase can make (§3).

## 1. Scope (as in `ch02.tex`, for reference)
- Contraction hypothesis: FitzGerald 1889, Lorentz 1892, dynamical argument 1895 §§89–92 — **covered** (box `fitzgerald-lorentz-contraction`).
- Local time, 1895, and transformation, 1904 — **covered** (box "The Lorentz Transformation").
- Poincaré, 1905: group property, invariance — **covered** in part (`poincare1905` cited).
- Mass of the moving electron — **covered** (section exists, no data).

## 2. Proposed additions to `ch02.tex` (to verify before building)
- **Poincaré on the measurement of time (1898).** "La mesure du temps", *Revue de métaphysique et de morale* 6, 1–13 (1898): the simultaneity of distant events as a matter of convention, fixed by signals. This prepares §V.2 on simultaneity. *To verify against the text; add `poincare1898` to `bib.tex`.*
- **Poincaré's principle of relativity (1904).** St Louis address, "L'état actuel et l'avenir de la physique mathématique", *Bull. Sci. Math.* 28 (1904). *To verify.*
- **Real-data regression (house practice since Phase 3).** Bucherer's 1908 measurements of e/m for β-rays against velocity, tested against Lorentz's γ and Abraham's rigid electron. The data must be taken from the printed table (*Phys. Z.* 9, 755 (1908)) and fitted with `regfit.py`. *Source to obtain; no number from memory.*

## 3. Thomist and Urbano material (sources checked 2026-11-30)
**Notanda draft: local time, a device or a reality?**
Urbano distinguishes the two readings of local time. Lorentz "admitted it as a mathematical device in opposition to absolute time", while Einstein held that there is no means of determining absolute time, of "extracting it", as Born put it, from the equally legitimate local times of the moving frames (*Einstein y Santo Tomás*, ch. II, art. 3, p. 96, the paragraph carrying notes 42–43: note 42 to Cabrera, note 43 to Born, *La teoría de la relatividad de Einstein*, trans. García Morente, Calpe, 1922, p. 275; see §6.2 on the lost note text). Against the critic Fr de Medio, for whom local time was "either a vulgarity or a notable falsehood", Urbano replies that the objection is "not an objection, it is a philippic". The objector's own example, he says, shows that each place on Earth has its own time even when compared with one motion common to the globe (ch. II, art. 6, fourth objection).
- Link to the Prolegomena's "saving the appearances" (*S.Th.* I, q. 32, a. 1, ad 2; already verified in Phase 2). Lorentz's local time is a textbook case of a hypothesis that saves the appearances without claiming to state the cause. Einstein's reading is the claim that nothing beyond the appearances is there to be saved.
- Sources: `data/book_data.json` C2A3 seq 21 (p. 96) and C2A6 seq 11 (p. 157, "Análisis de la cuarta objeción") (project transcription, ES and EN). Log in `SOURCES.csv` when built.

## 4. Draft text retained from Gemini (corrected), for the opening of §IV.1
By the late nineteenth century first-order optical tests (aberration; Fizeau's moving water, 1851) had not overturned a stationary æther once Fresnel's partial drag was assumed. Michelson and Morley's experiment of 1887 reached the second order, `(v/c)²`, and found less than a twentieth of the expected effect (Chapter III, §III.6; fig. `mmfit`). The question was then which premise to give up. The contraction hypothesis of FitzGerald (1889) and Lorentz (1892) kept the æther and made the null result the effect of a real shortening of moving bodies by `√(1 − v²/c²)`, produced by the molecular forces themselves.

## 5. Checklist before `"Done"`
- [x] Build §2 items into `ch02.tex` with verified sources (bib, `SOURCES.csv`). Poincaré 1898 and the Bucherer regression built; the St Louis address stays a mention.
- [x] Add the §3 Notanda (or a Ratio Thomistica box) to `ch02.tex` (Gemini build, #30).
- [x] `./build.sh 3` and `python3 check.py` → `HARD FAILURES: none`; pages 113–118 looked at.
- [x] `WORKLOG.md` entry; Phase 6 `Done` in `data/mensura_phases.json`, `next_phase` → 7.

## 6. Claude augmentation pass (2026-12-03): sources checked, citations corrected
Per `treatise/PHASE_REVIEW_RULE.md` §2. No `Done` marker: the §5 checklist (building into `ch02.tex`, build, check, look at every page) is still open.

### 6.1 §2 references, checked
| Item | Finding | Use |
|---|---|---|
| Poincaré, "La mesure du temps" | *Revue de métaphysique et de morale* 6 (1898), 1–13 — confirmed. Reprinted as ch. II of *La valeur de la science* (1905). | Add `poincare1898` to `bib.tex`; quote from the 1898 text, smallest unit = section (I–XIII). |
| Poincaré, St Louis address, 24 Sept. 1904 | First printed in *La Revue des idées*, 15 Nov. 1904 (pp. 801 ff.); then *Bulletin des sciences mathématiques* (Dec. 1904; the draft's "28, 302–324" to be checked against the volume, one bibliography gives 39); English, *Bull. Amer. Math. Soc.* 12 (1906), 240–260. | Cite the *Bulletin* after checking the volume; the principle of relativity is stated in the section headed by Newton's principle (p. 804 of the *Revue des idées* printing). |
| Bucherer's measurements | The full paper with its tables is A. H. Bucherer, "Die experimentelle Bestätigung des Relativitätsprinzips", *Ann. d. Phys.* (4) 28, 513 (1909) (scan: zenodo.org record 1424141); the Cologne lecture of 1908 is the *Phys. Z.* 9, 755 report. Bestelmeyer's critique, *Ann. d. Phys.* 30, 166 (1909), and Bucherer's reply, ibid. 974. | Take the velocity–e/m table from the 1909 *Annalen* paper (not the *Phys. Z.* summary), fit with `regfit.py` against Lorentz–Einstein γ and Abraham; note the Bestelmeyer exchange in the text. |

### 6.2 §3 Urbano citations, checked against `data/book_data.json`
- C2A3 seq 21 (p. 96): the Lorentz/Einstein contrast ("artificio matemático … de extraerlo, como dice Born") — confirmed, ES and EN agree.
- C2A6 seq 11 (p. 157): the fourth objection ("o es una vulgaridad o una insigne falsedad", P. de Medio) and the reply ("Esto no es objeción, es una filípica") — confirmed.
- **Corrected:** the earlier reference "Cabrera 1923 ch. IV p. 128" is not in the edition and has been removed. In the transcription the note text between note 41 (seq 20, "1922, G. V., p. 62") and the tail of note 43 (seq 23, "(trad. Morente), Calpe, 1922, pág. 275") is missing: all of note 42 (Cabrera) and the head of note 43 (Born). Reported to the Urbano recertification queue (batch U16, see `data/staging/raw/U16/`). Do not cite note 42's page until it is restored from the scan.
- The draft's link to *S.Th.* I, q. 32, a. 1, ad 2 stands; Urbano quotes the same reply in his Introducción, note 29 (INTRO seq 42). Leonine text: "radici iam positae … salvari possent".

### 6.3 Rules
Pre-1955 Catholic sources only (St Thomas; Urbano 1926). No study questions; no commercial language.
