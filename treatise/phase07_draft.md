# Phase 7 Draft Dossier — *Mensura, Numerus, Pondus*
**Status:** DRAFT, corrected by Claude 2026-11-30. Not yet built into the chapter; the phase stays `Planned` until the augmentation pass is done.
**Prepared by:** Gemini (gathering and first draft); review and correction by Claude.
**Target:** Chapter V, *Einstein, 1905: The Special Theory* — `treatise/ch03.tex` (label `ch:einstein`).

---

## 0. Claude review (2026-11-30): what was wrong and what changed

1. **Wrong target file.** The first draft aimed at `treatise/ch04.tex`, which is Chapter VI (Minkowski) after the renumbering. The special theory is **`ch03.tex` (Chapter V)**. The ledger has been corrected.
2. **Duplication.** `ch03.tex` already has the two postulates, the definition of simultaneity, the derivation of the transformation, time dilation (with Rossi and Hall 1941 cosmic-ray mesons), length contraction, velocity addition, the Doppler effect (Ives and Stilwell 1938), `E = mc²` and the energy–momentum relation, each with an aeq box. Every formula in the draft's §2 is already there in fuller form. The draft adds no physics, only an outline.
3. **Tone.** "Clocks as magical talismans" does not fit the treatise's register and has been removed.
4. **History.** `E = mc²` comes from Einstein's second paper of 1905 ("Ist die Trägheit eines Körpers von seinem Energieinhalt abhängig?", *Ann. Phys.* 18, 639), not the June paper. `E² = (pc)² + (mc²)²` is a later form. `ch03.tex` already handles both correctly.
5. **Source rule.** The *Cursus* references have been removed: the *Cursus* is not a pre-1955 source. The Thomist core of this phase is the doctrine of time as the number of motion, and the sources for it are given below with exact places.
6. **Missing:** `ch03.tex` cites neither St Thomas nor Urbano, although Urbano's chapter II is entirely about relativistic time.

## 1. Thomist and Urbano material (sources checked 2026-11-30)
**Ratio Thomistica draft: time as the number of motion, and the simultaneity of distant events**
- **Definition.** Aristotle: time is *ἀριθμὸς κινήσεως κατὰ τὸ πρότερον καὶ ὕστερον*, "the number of motion according to before and after" (*Physics* IV.11, 219b1–2). St Thomas: *tempus nihil aliud est quam numerus motus secundum prius et posterius* (*In IV Phys.*, lect. 17, n. 579 Marietti). Checked at isidore.co/aquinas/Physics4.htm.
- **Time and the soul.** *Sed motus non habet esse fixum in rebus, nec aliquid actu invenitur in rebus de motu, nisi quoddam indivisibile motus… sed totalitas motus accipitur per considerationem animae, comparantis priorem dispositionem mobilis ad posteriorem.* Time likewise exists outside the soul only according to its indivisible, the *now*; its totality is grasped by the soul numbering before and after (*In IV Phys.*, lect. 23, n. 629 Marietti; Leonine n. 5). Checked at isidore.co. Urbano quotes the same passage (ch. II, art. 4, n. 74).
- **One time or many.** Urbano, following St Thomas, notes that movements measurable by one common measure have one time, and those that are not do not, "by definition" (ch. II, art. 4, n. 88, on *Oportet loqui de tempore secundum rationem motus*). This is the Scholastic opening for a time proper to each system of reference.
- **The objection from simultaneity.** Fr Vial (*Les arguments de M. Einstein*), as cited by Urbano: Einstein "wishes to draw the notion of time from simultaneity", but "it is not simultaneity that precedes time: it is time that precedes simultaneity". Two lightning flashes are "simultaneous and not simultaneous according to the observer… but not in reality, not in themselves" (ch. II, art. 2, n. 17). Maritain's chapter on simultaneity according to Einstein (1924; `maritain1924` in `bib.tex`) belongs here too. Urbano's own reply is in ch. II, arts. 5–6 (conclusions and objections).
- **Use in the chapter.** Place the box after §V.2 (definition of simultaneity), for two reasons: Einstein's definition is operational, a rule for setting clocks by light signals; and the Thomist doctrine places the *reality* of time in motion, not in clocks. The box should state Vial's objection fairly and Urbano's answer, and leave the question marked, not decided, as in Chapters I–III.
- Sources: `data/book_data.json` C2A2 seq 7, C2A4 seq 19 and 38, C2A5 seq 3 (project transcription). Log in `SOURCES.csv` when built.

## 2. Proposed physics additions (to verify before building)
- **Real-data regression (house practice).** Rossi and Hall 1941 (`rossi1941`, already cited): the decay rate of mesotrons against momentum. Fit the printed table with `regfit.py` to show time dilation in the data, as Chapter III now does for Michelson–Morley. *Table to obtain from *Phys. Rev.* 59, 223; no number from memory.*
- **Experimentum or Exemplum on clock synchronization by signals** (ISC syllabus link to be checked in `appG.tex` when the concordance phase runs).

## 3. Checklist before `"Done"`
- [ ] Build the §1 box into `ch03.tex`; bib entries (`aristotle`, `aquinasphys`, `urbano1926`, `maritain1924` exist; add Vial if quoted directly).
- [ ] §2 regression from verified data.
- [ ] `./build.sh 3`, `python3 check.py` → `HARD FAILURES: none`; look at every new page.
- [ ] `WORKLOG.md`; Phase 7 `Done` in `data/mensura_phases.json`, `next_phase` → 8.
