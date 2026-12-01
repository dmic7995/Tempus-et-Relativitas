# Phase 8 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT, corrected by Claude 2026-11-30. Not yet built into the chapter; the phase stays `Planned` until the augmentation pass is done.
**Prepared by:** Gemini (gathering and first draft); review and correction by Claude.
**Target:** Chapter VI, *Minkowski: Space and Time United* — `treatise/ch04.tex` (label `ch:minkowski`).

---

## 0. Claude review (2026-11-30): what was wrong and what changed

1. **Wrong target file.** The first draft aimed at `treatise/ch05.tex`, which is Chapter VII (general relativity) after the renumbering. Minkowski is **`ch04.tex` (Chapter VI)**. The ledger has been corrected.
2. **Duplication.** `ch04.tex` already has the invariant interval, `ds² = −c²dt² + dx² + dy² + dz² = η_μν dx^μ dx^ν` (box with sources: Poincaré 1905 §9, Minkowski 1908 and 1909), the light-cone classification, four-vectors and proper time with `η_μν P^μ P^ν = −m²c²`, and the covariant Maxwell equations. The draft's §2 formulas are all present.
3. **Convention.** The draft presented the (−+++) signature as Minkowski's. Minkowski wrote `c²t² − x² − y² − z²` and used `ict`. The chapter correctly credits the indexed notation to Einstein 1916, §5; keep it that way.
4. **Typo and claim.** "A powerful mathematical instrument of physical physics" was a typo, now removed. The claim that the four-dimensional manifold is an *ens rationis* had no source and is not settled Thomist doctrine (Thomists treat mathematicals as real quantity considered in abstraction). It has been replaced by the sourced argument in §1.
5. **Source rule.** The *Cursus* references have been removed: the *Cursus* is not a pre-1955 source.
6. **Missing:** `ch04.tex` cites neither St Thomas nor Urbano.

## 1. Thomist and Urbano material (sources checked 2026-11-30)
**Notanda draft: the "Universe" of Minkowski, and succession**
- **Urbano's conclusions on time** (ch. II, art. 5, the conclusions he draws from Einstein). The third: "there is a local time for each phenomenon and for each being, which is its temporal coordinate", which with its three spatial coordinates "constitutes the equation that defines and characterises it". The fourth: "the so-called mystical formula, in which space and time are united, provides us with a rational bridge for studying the equivalent magnitudes of space traversed and time taken to traverse it". The sixth: the measurement of time requires introducing `τ = ct√−1` "to obtain the interval of Universe". Urbano thus reads Minkowski's union as a *bridge between measures*, not a fusion of natures.
- **Urbano's exposition of the "Universe of Minkowski"** as made of events, each fixed by four numbers (ch. I, art. 3, seq 48–56). Fr de Medio's objection (ch. I, art. 2, n. 11) was that the fourth coordinate takes geometry out of its own field "into that of other sciences which, like Physics, do not consider space as Geometry does, statically, but dynamically".
- **St Thomas on the totality of motion.** Only the indivisible of motion, the *now*, is actual in things; the totality of motion and of time "is grasped by the consideration of the soul, comparing the prior disposition of the movable with the posterior" (*In IV Phys.*, lect. 23, n. 629 Marietti; checked at isidore.co). This is the sourced Thomist basis for the draft's point: a four-dimensional diagram of world-lines represents as a whole, all at once, what in things is successive. The representation is legitimate, as the Thomist account of time itself requires the mind to grasp the whole; but it does not by itself show that the whole *exists* all at once. Minkowski's famous sentence that space and time by themselves are "doomed to fade away into mere shadows" (already quoted in `ch04.tex`) can be set against this.
- Sources: `data/book_data.json` C2A5 seq 3, C1A3 seq 48–56, C1A2 seq 10 (project transcription). Log in `SOURCES.csv` when built.

## 2. Proposed physics additions (to verify before building)
- An Exemplum on the **twin problem as path length** (proper time along two world-lines between the same events). It follows directly from §VI.2 and needs no new source beyond `einstein1905b` §4 and Langevin 1911 (*Scientia* 10; *to verify*).
- A figure of the **light cone with a world-line** if `ch04.tex` lacks one (it has two figures; check before adding).

## 3. Checklist before `"Done"`
- [ ] Build the §1 Notanda into `ch04.tex`, with cross-references to the Phase 7 box on time.
- [ ] §2 items with verified sources.
- [ ] `./build.sh 3`, `python3 check.py` → `HARD FAILURES: none`; look at every new page.
- [ ] `WORKLOG.md`; Phase 8 `Done` in `data/mensura_phases.json`, `next_phase` → 9.
