---
name: "search-identify-translate"
description: "End-to-end pipeline for digitized book processing: OCR ingestion, structural cleanup, ES->EN translation, quality verification, citation extraction, bracket translations, fix scripts, and artifact rebuild — applicable to any article in book_data.json."
---

# Search-Identify-Translate Pipeline

Complete 9-stage modular pipeline for Fr. Luis Urbano, O.P., *Einstein y Santo Tomás* (1926).

## Data Model
- `data['intro']`, `data['caps'][n]['arts'][m]`, `data['apendice']['arts'][m]`, `data['front_matter']`, `data['back_matter']`
- Article IDs: `INTRO`, `C1P`, `C1A1–C1A6`, `C2P`, `C2A1–C2A6`, `C3P`, `C3A1–C3A6`, `APENDICE`, `AP1–AP9`
- Each `seq` item: `{k: 'p'|'fn'|'h'|'sh', es, pg, en?}`

## Pipeline Stages
1. **OCR Ingestion:** Extract paragraphs, footnotes, and headings from HathiTrust / Google Drive `Urbano_seq_*.pdf` scans.
2. **Structural Cleanup (Recertification Focus):** Remove duplicates and running headers; rejoin hyphenated word splits; merge orphan fragments and split sentences; untangle complex chains; extract embedded footnotes (` N Author:`); complete truncated page-boundary lines.
3. **Translation (ES -> EN):** Natural English word order (no Spanish calques), preserve `-ísimo` superlatives, avoid false cognates (`interrogaciones` = inquiries, `conferencias` = lectures, `actual` = current), keep Latin/Greek quotes verbatim, preserve `$...$` / `$$...$$` MathJax delimiters.
4. **Quality Verification:** Check `en_wc / es_wc` (flag `<0.65` or `>1.4`), sentence counts, numbers, untranslated Spanish stopwords, proper names, and Latin alignment. Run `python3 tools/scan_recertify.py data/book_data.json`.
5. **Bracket Translations:** Append `[English translation]` after French/German/Italian titles in EN text (first occurrence, longest matches first).
6. **Language-Conditional Labels:** All UI strings switch dynamically on `es` / `en` / `both`.
7. **Front Matter & Appendix:** Maintain `_en` counterparts for all `front_matter` fields and numbered AP1–AP9 TOC entries.
8. **PDF Generation:** Bilingual ES|EN columns with abbreviation-aware `split_footnotes()` and Playwright Letter PDF export.
9. **Fix Script & Rebuild:** Versioned backup, `fix_vNN.py`, verification scan, and commit to `dmic7995/Tempus-et-Relativitas`.
