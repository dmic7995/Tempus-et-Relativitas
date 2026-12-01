# Recertification Matrix — Claude Ready-Prompt & Priority Queue (Module V)
**Source Dataset:** `data/recertification/analytics.json` (Recertification Matrix under *Recertification Analytics* in *Tracking & Progress Analytics*)
**Repository:** `dmic7995/Tempus-et-Relativitas` (`gemini/nocturne-diagrams-backup`)
**Priority Rule (Module V — Ranked Priority Order):** Items are ranked from highest to lowest priority by combining **severity/backlog urgency** (open item volume and flag density per 1,000 words) with **structural/chronological dependency** (foundational `INTRO` and early `Cap. I`–`Cap. III` book sections first, followed by remaining book sections, `Divus Thomas` modules, and the index), while keeping strict **pre-1955 Catholic/Scholastic source rules**, **zero study questions**, and **zero buy/sell language**.

---

## How to Use This File
1. Select a line item in priority order (`P01`–`P10` below, covering all 10 non-zero open-item units in `data/recertification/analytics.json`).
2. Copy its **Claude Ready Prompt** into your **"Relativity and Physics"** project session on Claude.
3. Each prompt incorporates that row's exact parameters (`unit_id`, `group`, `title`, `es_words`, `en_words`, `es_en_ratio`, `open_total`, `open_by_kind`, `open_by_family`, `flagged_count`, `clean_word_share`, `flags_per_1k_words`, `grade`, `ledger_phase`, `position_bands`, and `delta_since_baseline`) so Claude targets the exact bottlenecks and transitions cleanly to a `"Done"` check.

---

## Priority-Ranked Line Items (Module V Order)

### `P01` — `INTRO` (`Book · Cap. I / Intro`) — *Introducción General*
* **Row Parameters:** `es_words: 3,234` | `en_words: 3,254` (`ratio: 1.01`) | `open_total: 109` (`by_kind: {"prose": 72, "heading": 20, "footnote": 17}`, `by_family: {"unreviewed_en": 109}`) | `flagged_count: 15` | `clean_word_share: 99.1%` | `flags_per_1k_words: 4.64` | `grade: "A"` | `ledger_phase: "Phase 20: Intro & Cap. I"` | `position_bands: {"opening": 22, "middle": 66, "closing": 21}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `INTRO` carries the highest `open_total` (`109`) across all three structural kinds (`72` prose, `20` headings, `17` footnotes), all under `unreviewed_en`, with `15` flags (`4.64` flags/1k words) distributed across `opening` (`22`), `middle` (`66`), and `closing` (`21`). Prioritizing `INTRO` first anchors terminology and framing for the entire 1926 Urbano collation.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`INTRO` — "Introducción General"** (`Book · Cap. I / Intro`, mapped to `Phase 20: Intro & Cap. I`). Focus on all **`109` open items** (`72` prose, `20` headings, `17` footnotes; `100%` in `unreviewed_en`) and resolve the **`15` flagged items** (`4.64` flags per 1,000 words across `3,234` ES / `3,254` EN words, `1.01` ratio, `99.1%` clean word share). Work systematically through the `opening` (`22`), `middle` (`66`), and `closing` (`21`) position bands (`open_delta: 0`, `flagged_delta: 0`). Follow pre-1955 Catholic/Scholastic source rules only; include zero study questions and zero buy/sell language; end with what was completed and what failed.

---

### `P02` — `CAP1-ART1` (`Book · Cap. I`) — *Art. 1.º — De la relatividad en general*
* **Row Parameters:** `es_words: 1,929` | `en_words: 1,968` (`ratio: 1.02`) | `open_total: 47` (`by_kind: {"prose": 35, "heading": 6, "footnote": 6}`, `by_family: {"unreviewed_en": 47}`) | `flagged_count: 6` | `clean_word_share: 99.1%` | `flags_per_1k_words: 3.11` | `grade: "A"` | `ledger_phase: "Phase 20: Intro & Cap. I"` | `position_bands: {"opening": 9, "middle": 28, "closing": 10}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP1-ART1` is the second-largest open queue (`47` open items across `35` prose, `6` headings, `6` footnotes; `6` flags at `3.11`/1k words) and opens *Caput I* on relativity in general, making it the immediate logical successor to `INTRO`.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP1-ART1` — "Art. 1.º — De la relatividad en general"** (`Book · Cap. I`, mapped to `Phase 20: Intro & Cap. I`). Address all **`47` open items** (`35` prose, `6` headings, `6` footnotes; all `unreviewed_en`) and clear the **`6` flagged items** (`3.11` flags per 1,000 words across `1,929` ES / `1,968` EN words, `1.02` ratio, `99.1%` clean word share) across the `opening` (`9`), `middle` (`28`), and `closing` (`10`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with a concise summary of what succeeded and what failed.

---

### `P03` — `CAP1-ART2` (`Book · Cap. I`) — *Art. 2.º — Noción de la relatividad física*
* **Row Parameters:** `es_words: 1,732` | `en_words: 1,760` (`ratio: 1.02`) | `open_total: 39` (`by_kind: {"prose": 32, "heading": 5, "footnote": 2}`, `by_family: {"unreviewed_en": 39}`) | `flagged_count: 8` | `clean_word_share: 98.7%` | `flags_per_1k_words: 4.62` | `grade: "A"` | `ledger_phase: "Phase 20: Intro & Cap. I"` | `position_bands: {"opening": 8, "middle": 23, "closing": 8}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** With `39` open items (`32` prose, `5` headings, `2` footnotes) and `8` flags yielding a relatively elevated `4.62` flags per 1,000 words (`98.7%` clean word share), `CAP1-ART2` defines physical relativity—a central concept for both Urbano (1926) and the *Mensura* treatise.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP1-ART2` — "Art. 2.º — Noción de la relatividad física"** (`Book · Cap. I`, mapped to `Phase 20: Intro & Cap. I`). Process all **`39` open items** (`32` prose, `5` headings, `2` footnotes; all `unreviewed_en`) and resolve the **`8` flagged items** (`4.62` flags per 1,000 words across `1,732` ES / `1,760` EN words, `1.02` ratio, `98.7%` clean word share) across `opening` (`8`), `middle` (`23`), and `closing` (`8`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P04` — `CAP1-ART3` (`Book · Cap. I`) — *Art. 3.º — La relatividad restringida*
* **Row Parameters:** `es_words: 1,284` | `en_words: 1,304` (`ratio: 1.02`) | `open_total: 24` (`by_kind: {"prose": 19, "heading": 3, "footnote": 2}`, `by_family: {"unreviewed_en": 24}`) | `flagged_count: 1` | `clean_word_share: 99.6%` | `flags_per_1k_words: 0.78` | `grade: "A"` | `ledger_phase: "Phase 20: Intro & Cap. I"` | `position_bands: {"opening": 5, "middle": 14, "closing": 5}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP1-ART3` has high clean-word fidelity (`99.6%`, only `1` flag and `0.78` flags/1k words) and `24` open items (`19` prose, `3` headings, `2` footnotes), completing the core *Cap. I* sequence on restricted relativity before moving to *Cap. II*.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP1-ART3` — "Art. 3.º — La relatividad restringida"** (`Book · Cap. I`, mapped to `Phase 20: Intro & Cap. I`). Review all **`24` open items** (`19` prose, `3` headings, `2` footnotes; all `unreviewed_en`) and resolve the **`1` flagged item** (`0.78` flags per 1,000 words across `1,284` ES / `1,304` EN words, `1.02` ratio, `99.6%` clean word share) across `opening` (`5`), `middle` (`14`), and `closing` (`5`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P05` — `CAP2-ART1` (`Book · Cap. II`) — *Art. 1.º — La relatividad generalizada*
* **Row Parameters:** `es_words: 1,329` | `en_words: 1,364` (`ratio: 1.03`) | `open_total: 24` (`by_kind: {"prose": 19, "heading": 3, "footnote": 2}`, `by_family: {"unreviewed_en": 24}`) | `flagged_count: 7` | `clean_word_share: 98.5%` | `flags_per_1k_words: 5.27` | `grade: "A"` | `ledger_phase: "Phase 21: Cap. II"` | `position_bands: {"opening": 5, "middle": 14, "closing": 5}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** Although `open_total` (`24`) matches `CAP1-ART3`, `CAP2-ART1` has the **highest flag density (`5.27` flags per 1,000 words; `7` flags; `98.5%` clean word share)** of any open unit and opens *Cap. II* (`Phase 21: Cap. II`) on generalized relativity, warranting early attention right after *Cap. I*.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP2-ART1` — "Art. 1.º — La relatividad generalizada"** (`Book · Cap. II`, mapped to `Phase 21: Cap. II`). Address all **`24` open items** (`19` prose, `3` headings, `2` footnotes; all `unreviewed_en`) with special care on the **`7` flagged items** (`5.27` flags per 1,000 words across `1,329` ES / `1,364` EN words, `1.03` ratio, `98.5%` clean word share) across `opening` (`5`), `middle` (`14`), and `closing` (`5`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P06` — `CAP2-ART2` (`Book · Cap. II`) — *Art. 2.º — Crítica de la teoría de la relatividad*
* **Row Parameters:** `es_words: 1,452` | `en_words: 1,496` (`ratio: 1.03`) | `open_total: 25` (`by_kind: {"prose": 20, "heading": 3, "footnote": 2}`, `by_family: {"unreviewed_en": 25}`) | `flagged_count: 5` | `clean_word_share: 98.9%` | `flags_per_1k_words: 3.44` | `grade: "A"` | `ledger_phase: "Phase 21: Cap. II"` | `position_bands: {"opening": 5, "middle": 15, "closing": 5}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP2-ART2` holds `25` open items (`20` prose, `3` headings, `2` footnotes) and `5` flags (`3.44`/1k words, `98.9%` clean word share) and directly treats the *critique* of relativity in *Cap. II* (`Phase 21: Cap. II`), making it high-value for philosophical rigor.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP2-ART2` — "Art. 2.º — Crítica de la teoría de la relatividad"** (`Book · Cap. II`, mapped to `Phase 21: Cap. II`). Process all **`25` open items** (`20` prose, `3` headings, `2` footnotes; all `unreviewed_en`) and resolve the **`5` flagged items** (`3.44` flags per 1,000 words across `1,452` ES / `1,496` EN words, `1.03` ratio, `98.9%` clean word share) across `opening` (`5`), `middle` (`15`), and `closing` (`5`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P07` — `CAP2-ART3` (`Book · Cap. II`) — *Art. 3.º — Valoración filosófica y teológica*
* **Row Parameters:** `es_words: 989` | `en_words: 1,005` (`ratio: 1.02`) | `open_total: 15` (`by_kind: {"prose": 11, "heading": 2, "footnote": 2}`, `by_family: {"unreviewed_en": 15}`) | `flagged_count: 1` | `clean_word_share: 99.5%` | `flags_per_1k_words: 1.01` | `grade: "A"` | `ledger_phase: "Phase 21: Cap. II"` | `position_bands: {"opening": 3, "middle": 9, "closing": 3}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP2-ART3` is a compact `15`-item queue (`11` prose, `2` headings, `2` footnotes) with strong clean-word share (`99.5%`, `1` flag at `1.01`/1k words) and completes *Cap. II* (`Phase 21: Cap. II`) on philosophical and theological valuation under strict pre-1955 rules.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP2-ART3` — "Art. 3.º — Valoración filosófica y teológica"** (`Book · Cap. II`, mapped to `Phase 21: Cap. II`). Review all **`15` open items** (`11` prose, `2` headings, `2` footnotes; all `unreviewed_en`) and resolve the **`1` flagged item** (`1.01` flags per 1,000 words across `989` ES / `1,005` EN words, `1.02` ratio, `99.5%` clean word share) across `opening` (`3`), `middle` (`9`), and `closing` (`3`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P08` — `CAP3-ART1` (`Book · Cap. III`) — *Art. 1.º — Relatividad y metafísica tomista*
* **Row Parameters:** `es_words: 599` | `en_words: 616` (`ratio: 1.03`) | `open_total: 11` (`by_kind: {"prose": 8, "heading": 2, "footnote": 1}`, `by_family: {"unreviewed_en": 11}`) | `flagged_count: 1` | `clean_word_share: 99.3%` | `flags_per_1k_words: 1.67` | `grade: "A"` | `ledger_phase: "Phase 22: Cap. III Articles"` | `position_bands: {"opening": 3, "middle": 6, "closing": 2}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP3-ART1` has `11` open items (`8` prose, `2` headings, `1` footnote; `1` flag at `1.67`/1k words, `99.3%` clean word share) and opens *Cap. III* (`Phase 22: Cap. III Articles`) on relativity and Thomistic metaphysics.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP3-ART1` — "Art. 1.º — Relatividad y metafísica tomista"** (`Book · Cap. III`, mapped to `Phase 22: Cap. III Articles`). Review all **`11` open items** (`8` prose, `2` headings, `1` footnote; all `unreviewed_en`) and resolve the **`1` flagged item** (`1.67` flags per 1,000 words across `599` ES / `616` EN words, `1.03` ratio, `99.3%` clean word share) across `opening` (`3`), `middle` (`6`), and `closing` (`2`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P09` — `CAP3-ART2` (`Book · Cap. III`) — *Art. 2.º — Conclusiones sobre espacio, tiempo y movimiento*
* **Row Parameters:** `es_words: 433` | `en_words: 444` (`ratio: 1.03`) | `open_total: 7` (`by_kind: {"prose": 5, "heading": 1, "footnote": 1}`, `by_family: {"unreviewed_en": 7}`) | `flagged_count: 1` | `clean_word_share: 99.1%` | `flags_per_1k_words: 2.31` | `grade: "A"` | `ledger_phase: "Phase 22: Cap. III Articles"` | `position_bands: {"opening": 2, "middle": 4, "closing": 1}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP3-ART2` has `7` open items (`5` prose, `1` heading, `1` footnote) and `1` flag (`2.31`/1k words, `99.1%` clean word share), directly addressing conclusions on space, time, and motion in `Phase 22: Cap. III Articles`.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP3-ART2` — "Art. 2.º — Conclusiones sobre espacio, tiempo y movimiento"** (`Book · Cap. III`, mapped to `Phase 22: Cap. III Articles`). Review all **`7` open items** (`5` prose, `1` heading, `1` footnote; all `unreviewed_en`) and resolve the **`1` flagged item** (`2.31` flags per 1,000 words across `433` ES / `444` EN words, `1.03` ratio, `99.1%` clean word share) across `opening` (`2`), `middle` (`4`), and `closing` (`1`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.

---

### `P10` — `CAP3-ART3` (`Book · Cap. III`) — *Art. 3.º — Síntesis final y conclusión*
* **Row Parameters:** `es_words: 280` | `en_words: 294` (`ratio: 1.05`) | `open_total: 4` (`by_kind: {"prose": 3, "heading": 1}`, `by_family: {"unreviewed_en": 4}`) | `flagged_count: 1` | `clean_word_share: 98.9%` | `flags_per_1k_words: 3.57` | `grade: "A"` | `ledger_phase: "Phase 22: Cap. III Articles"` | `position_bands: {"opening": 1, "middle": 2, "closing": 1}` | `delta_since_baseline: {"open_delta": 0, "flagged_delta": 0}`
* **Relevance of Parameters:** `CAP3-ART3` is the smallest open queue (`4` open items: `3` prose, `1` heading; `1` flag at `3.57`/1k words, `98.9%` clean word share, `1.05` EN/ES ratio) and closes *Cap. III* (`Phase 22: Cap. III Articles`), making it a fast final sweep after `P01`–`P09` clear the preceding chapters.
* **Claude Ready Prompt:**
  > In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, complete the recertification review for **`CAP3-ART3` — "Art. 3.º — Síntesis final y conclusión"** (`Book · Cap. III`, mapped to `Phase 22: Cap. III Articles`). Review all **`4` open items** (`3` prose, `1` heading; all `unreviewed_en`) and resolve the **`1` flagged item** (`3.57` flags per 1,000 words across `280` ES / `294` EN words, `1.05` ratio, `98.9%` clean word share) across `opening` (`1`), `middle` (`2`), and `closing` (`1`) bands (`open_delta: 0`, `flagged_delta: 0`). Strictly pre-1955 Catholic/Scholastic sources; no study questions; no buy/sell language; end with what was done and what failed.
