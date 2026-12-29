# Tempus et Relativitas — Design System & Architecture (`DESIGN.md`)

**Status:** Updated on branch `gemini/tempus-revamp-aesthetics-anatomy` for `dmic7995/Tempus-et-Relativitas`.  
**Scope:** Pre-1955 Catholic/Scholastic natural philosophy (*Mensura, Numerus, Pondus* and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926). Zero study questions; zero commercial/buy-sell language.

---

## 1. Design Thesis & Aesthetic Identity
*Tempus et Relativitas* pairs **Scholastic Treatises & Illuminated Folios** with **Precision Horological & Physical Apparatus** so readers can move between bilingual primary-source texts, treatise chapters, tracking views, and interactive isometric physical instruments without visual clutter or generic dashboard templates.

Two coherent modes honor the repository's dual-mode aesthetic while keeping strong contrast and legibility across desktop, tablet (`iPadOS`), and mobile (`iOS`):

* **Mensura (Light Mode):** Warm parchment ground (`#F6F0E2`), recessed vellum/ivory surface (`#FFFDF8`), primary deep ink (`#1B1612`), secondary slate-umber ink (`#4B4239`), rubricated crimson accent (`#9B1C20`), and burnished gilt rule (`#A67C2E`), with tabular lining figures (`font-variant-numeric: tabular-nums lining-nums`) across metrics, tables, and instrument readouts.
* **Nocturne (Dark Mode):** Marian night-sky ground (`#0B1528` with `#182D52` upper sanctuary vignette), sanctuary card surface (`#12213D`), crisp ivory ink (`#EEF4FC`), secondary mist ink (`#BDD0E8`), sky-azure accents (`#56A8DC`), and burnished gold borders/accents (`#DFB668`), paired with restrained semantic contrast accents (`#5FD394` emerald and `#F08277` coral).

* **Cabinet of Instruments (selector palette, opt-in):** Cognac Noir ground (`#1A120D`, cards `#2D1F16`), Burnt Copper rubric (`#E08A52`) and Amber Flame accent (`#F2AE3D`), with ivory ink (`#F6ECDF`); the light variant keeps parchment (`#F5ECE1`) with copper `#9A4A1E` and amber `#8A5410`. Chosen in the Aesthetics Selector (*Natural-Philosophy Cabinet*), it suits the brass-and-leather register of the apparatus figures. It never changes `data-theme`; every text colour clears 4.65:1 on page, panel and card.

---

## 2. Surface Modes & Optical Budget
| Surface Context | Role | Optical & Layout Rules |
| :--- | :--- | :--- |
| **Treatise & Bilingual Reader** (`docs/`) | **Read** | Comfortable reading measure (`58ch–68ch`), generous line height, clear Latin/Spanish/English hierarchy, and minimal chrome during active reading. |
| **Phase & Recertification Analytics** | **Operate** | Scannable hierarchy, explicit counts and status indicators, `>= 32px` desktop / `>= 44px` coarse-pointer hit targets, visible `:focus-visible` outlines, and reversible bulk actions where applicable. |
| **Isometric Apparatus & Physical Rigs** (`assets/anatomy/`) | **Experience** | Crafted physical instruments on a bench or optical table with four-tone shading (`lo`, `mid`, `hi`, `lit`), back-to-front painter's order, framed card metadata (`Fig n` top-left, title top-right, hint bottom-left, live readout bottom-right), and DOM-direct eased motion. |

---

## 3. Liquid-Glass Modular Housing & Accessibility Guardrails
* **Liquid-Glass Module Access & Metric Displays:**
  * Module access triggers, section/chapter selectors, and action pills use targeted Liquid-Glass housing (`backdrop-filter: blur(12px) saturate(140%)`, subtle top-edge specular highlight `inset 0 1px 0 var(--rim-top)`, hairline border, and pointer-reactive illumination `--lg-x` / `--lg-y`) while keeping underlying text crisp and readable.
  * Metric data displays, ratio/completion readouts, and recertification counters use `font-variant-numeric: tabular-nums lining-nums`, clear label-to-value hierarchy, and distinct status indicators without relying on color alone.
* **Smoother Chart & Data Displays (Impeccable & Anatomy):**
  * Apply calm, purposeful easing (`cubic-bezier(0.32, 0.72, 0, 1)` on enters/drawers; `cubic-bezier(0.2, 0, 0, 1)` on exits; `>= 32px` desktop and `>= 44px` coarse-pointer hit targets) with scoped updates so metrics and views transition smoothly without jitter or full-page layout thrashing.
  * Keep physical instruments and measurement rigs in **Anatomy** isometric SVG/3D views with four-tone shading (`lo`, `mid`, `hi`, `lit`) and back-to-front ordering, while keeping data/metric panels focused on clean numerical clarity rather than decorative 3D noise.
* **Platform & Accessibility Floors:**
  * Honor `prefers-reduced-motion: reduce` (freeze ambient drift/sweeps and use non-animated transitions).
  * Honor `prefers-reduced-transparency: reduce` (fall back to solid surface colors with zero blur).
  * Respect `env(safe-area-inset-*)` on iOS/iPadOS viewports and maintain keyboard focus rings (`:focus-visible`).
  * Keep heavy WebGL/3D canvases out of full-screen blur stacks to protect frame pacing on mobile and tablet devices.

---

## 4. The site as built (29 December 2026)
* **Domus is the open book.** Two facing leaves, *Mensura, Numerus, Pondus* and *Einstein y Santo Tomás*, each opened at its contents. A **leaf** (`.leaf`: double rule, diamond at each corner) is a page of the printed book and is used only for the two title leaves and the page being read, never as a generic card.
* **One slim bar** (56px): Domus, Read, Instruments, Progress; the theme button; **Aa** for colours and type, closed until asked for. On Domus the name in the bar waits until the large title has scrolled away.
* **Every view has an address:** `#domus`, `#read/<chapter id>`, `#notes`, `#instruments/<figure>`, `#progress/<view>`. Back and Forward work; new views must add theirs to `currentRoute` and `applyRoute`.
* **Reading:** 68ch measure. Spanish and English stand side by side, passage by passage, from 701px. Contents are a column from 1100px and a round button below that.
* **Fonts are the site's own** (`docs/fonts/`), the same faces as the PDF. No request goes to a font service unless a pairing is chosen under Aa.
* **Instruments** are `assets/anatomy/*.html`, copied to `instruments/` by the workflow. To add one, add its entry to `INSTRUMENTS` in `docs/app.js` and two pictures (day, night) to `assets/anatomy/thumbs/`.
* **Smaller screens:** below 1100px the chapter buttons go to the bottom corner; below 701px the leaves stack.
* **The scholar's tools** are in `docs/folio.js`, which listens to `app.js` (`ter:ready`, `ter:chapter`, `ter:maths`): search (Ctrl/⌘ K), sources, equations and terms opened in place, plates, *Copy with citation*, notes, place-keeping, chronology.
* **A passage has an address:** `#read/<id>/p<n>`; sections, equations (`eq-VI.1`), figures (`fig-VI.1`) and sources (`bib-…`) likewise. Citations go to page and paragraph; the page given is the one on which the passage begins.
* **The first page is written at publication** by `tools/site_index.py`. `docs/sw.js` keeps an offline copy; the network always comes first.
* **Sizes** come from `--fs-s` to `--fs-3x`, **spacing** from a 4px step. Chosen catalog options are in `.agents/ui-motion.yml`.
* **Measure it:** `python3 tools/site_score.py <address> --axe axe.min.js` (54 measurements). Run it before and after a change to the site; a score that falls needs a reason.
