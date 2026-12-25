# Pre-1955 Liturgical & Ambient Aesthetics Selector — Integration Guide

This branch (`feat/pre55-aesthetics-selector`) adds a self-contained, drop-in Aesthetics & Typography Selector tailored to **Tempus et Relativitas** (`docs/styles.css`) without modifying any existing files on `main`.

## What Was Added
- `docs/aesthetics-selector.css` — Floating, collapsible 60-30-10 control bar plus scoped overrides mapped directly onto `docs/styles.css` semantic tokens (`--paper`, `--card`, `--ink`, `--soft`, `--red`, `--red-hover`, `--gold`, `--hair`, `--tint`, `--grey`, `--shadow`) and treatise selectors.
- `docs/aesthetics-selector.js` — All **33 pre-1955 color schemas** plus the **Cabinet of Instruments** palette (Cognac Noir `#1A120D`, Burnt Copper `#E08A52`, Amber Flame `#F2AE3D`, with a parchment light variant), WCAG AA `>= 4.65:1` contrast verified on every light & dark scheme, **16 non-duplicate curated font pairings** (6 Modern Low-Strain + 10 Pre-1955 Historical Presses & Revivals), independent Heading/Body/UI overrides, and independent Size/Line-Height sliders.

## Key Design & Compatibility Notes
- **Independent Font, Size & Line Controls:** Heading, Body, UI, Size, and Line-Height each use their own `data-aes-*` attribute, so changing one font never alters the others, and Size/Line-Height work even when using the native treatise fonts. Manual combinations display **Custom Selection** in the pairing menu.
- **Zero Theme-Button Clash:** The selector never mutates `data-theme="nocturne"`. Custom palettes take precedence cleanly over Mensura/Nocturne colors (including borders and dark-mode diagram dimming), and returning to **Treatise Default** restores the exact native state of the site's Mensura/Nocturne toggle.
- **Native Default Deduplicated:** The overlapping *Pustet Regensburg* stack is replaced by **Treatise Default** as Option 1.
- **Zero Initial Font Overhead & Phone-Friendly:** Non-default Google Fonts lazy-load only when selected; the bar auto-collapses on viewports `<= 680px`.

## How to Wire Into `docs/index.html` (2 Lines)
1. Inside `<head>` (right after `<link rel="stylesheet" href="styles.css">`):
```html
<link rel="stylesheet" href="aesthetics-selector.css">
```

2. Before `</body>` (right after `<script src="app.js"></script>`):
```html
<script src="aesthetics-selector.js" defer></script>
```
