# Pre-1955 Liturgical & Ambient Aesthetics Selector — Integration Guide

This branch (`feat/pre55-aesthetics-selector`) adds a self-contained, drop-in Aesthetics & Typography Selector tailored to **Tempus et Relativitas** (`docs/styles.css`) without modifying any existing files on `main`.

## What Was Added
- `docs/aesthetics-selector.css` — Floating, collapsible 60-30-10 control bar plus scoped overrides mapped directly onto `docs/styles.css` semantic tokens (`--paper`, `--card`, `--ink`, `--soft`, `--red`, `--red-hover`, `--gold`, `--hair`, `--tint`, `--grey`, `--shadow`) and treatise selectors (`.mnp-title`, `.mnp-body .mx-init`, `.mnp-body h3/h4`, `.mx-box-title`, `.mnp-chapter`, `.reader-nav-*`).
- `docs/aesthetics-selector.js` — All **33 pre-1955 color schemas** (Universal Roman Rite Vestments, Order-Proper Temporal Vestments, Mendicant/Monastic/Active Congregations, Sanctuary & Press), each in **Candlelit Night** and **Cloister Parchment**, plus **16 non-duplicate curated font pairings** (6 Calm & Low-Strain Reading Flow + 10 Pre-1955 Historical Presses), individual Heading/Body/UI selectors, and Size/Line-Height sliders.

## Deduplication & Compatibility Notes
- **Native Default Preserved & Deduplicated:** The studio's *Pustet Regensburg Missal* (`UnifrakturMaguntia` + `IM Fell English SC` + `EB Garamond`) duplicates the existing `docs/index.html` stack, so it has been replaced by **Treatise Default (Original Parchment / Nocturne)** as Option 1. Selecting Default clears all custom overrides so native `docs/styles.css` applies untouched.
- **Nocturne Diagrams Synced:** Selecting any Candlelit Night schema sets `data-theme="nocturne"` on `<html>` so existing Nocturne diagram dimming (`.mx-fig img`, `.mx-dia img`) continues to work automatically.
- **Zero Initial Font Overhead:** Non-default Google Fonts are lazy-loaded only when selected.
- **Phone-Friendly:** Auto-collapses to a compact `Aesthetics` pill on viewports `<= 680px`.

## How to Wire Into `docs/index.html` (2 Lines)
When you are ready to enable the selector on the live site, add these two lines inside `docs/index.html`:

1. Inside `<head>` (right after `<link rel="stylesheet" href="styles.css">`):
```html
<link rel="stylesheet" href="aesthetics-selector.css">
```

2. Before `</body>` (right after `<script src="app.js"></script>`):
```html
<script src="aesthetics-selector.js" defer></script>
```
