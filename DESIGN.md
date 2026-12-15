# Tempus et Relativitas — Design System & Architecture (`DESIGN.md`)

**Status:** Drafted on branch `gemini/tempus-revamp-aesthetics-anatomy` for `dmic7995/Tempus-et-Relativitas`.  
**Scope:** Pre-1955 Catholic/Scholastic natural philosophy (*Mensura, Numerus, Pondus* and Fr. Luis Urbano, O.P., *Einstein y Santo Tomás*, 1926). Zero study questions; zero commercial/buy-sell language.

---

## 1. Design Thesis & Aesthetic Identity
*Tempus et Relativitas* pairs **Scholastic Treatises & Illuminated Folios** with **Precision Horological & Physical Apparatus** so readers can move between bilingual primary-source texts, treatise chapters, tracking views, and interactive isometric physical instruments without visual clutter or generic dashboard templates.

Two coherent modes honor the repository's dual-mode aesthetic while keeping strong contrast and legibility across desktop, tablet (`iPadOS`), and mobile (`iOS`):

* **Mensura (Light Mode):** Warm parchment ground (`#F6F0E2`), recessed vellum/ivory surface (`#FFFDF8`), primary deep ink (`#1B1612`), secondary slate-umber ink (`#4B4239`), rubricated crimson accent (`#9B1C20`), and burnished gilt rule (`#A67C2E`), with tabular lining figures (`font-variant-numeric: tabular-nums lining-nums`) across metrics, tables, and instrument readouts.
* **Nocturne (Dark Mode):** Marian night-sky ground (`#0B1528` with `#182D52` upper sanctuary vignette), sanctuary card surface (`#12213D`), crisp ivory ink (`#EEF4FC`), secondary mist ink (`#BDD0E8`), sky-azure accents (`#56A8DC`), and burnished gold borders/accents (`#DFB668`), paired with restrained semantic contrast accents (`#5FD394` emerald and `#F08277` coral).

---

## 2. Surface Modes & Optical Budget
| Surface Context | Role | Optical & Layout Rules |
| :--- | :--- | :--- |
| **Treatise & Bilingual Reader** (`docs/`) | **Read** | Comfortable reading measure (`58ch–68ch`), generous line height, clear Latin/Spanish/English hierarchy, and minimal chrome during active reading. |
| **Phase & Recertification Analytics** | **Operate** | Scannable hierarchy, explicit counts and status indicators, `>= 32px` desktop / `>= 44px` coarse-pointer hit targets, visible `:focus-visible` outlines, and reversible bulk actions where applicable. |
| **Isometric Apparatus & Physical Rigs** (`assets/anatomy/`) | **Experience** | Crafted physical instruments on a bench or optical table with four-tone shading (`lo`, `mid`, `hi`, `lit`), back-to-front painter's order, framed card metadata (`Fig n` top-left, title top-right, hint bottom-left, live readout bottom-right), and DOM-direct eased motion. |

---

## 3. Liquid-Glass Modular Housing & Accessibility Guardrails
* **Targeted Specular Housing:** Augment existing cards, drawers, and panels with subtle top-edge specular catch, hairline inner border, and optional pointer-reactive illumination (`--lg-x`, `--lg-y`) without obscuring underlying text or altering existing status semantics.
* **Platform & Accessibility Floors:**
  * Honor `prefers-reduced-motion: reduce` (freeze ambient drift/sweeps and use non-animated transitions).
  * Honor `prefers-reduced-transparency: reduce` (fall back to solid surface colors with zero blur).
  * Respect `env(safe-area-inset-*)` on iOS/iPadOS viewports and maintain keyboard focus rings (`:focus-visible`).
  * Keep heavy WebGL/3D canvases out of full-screen blur stacks to protect frame pacing on mobile and tablet devices.
