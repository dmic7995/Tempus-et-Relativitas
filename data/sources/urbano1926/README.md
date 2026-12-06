# The 1926 scan of *Einstein y Santo Tomás*

**Source.** Fr. Luis Urbano, O.P., *Einstein y Santo Tomás. Estudio crítico de las teorías relativistas*
(Madrid, 1926; Biblioteca de Tomistas Españoles, vol. II). Scan of the University of California copy,
digitized by Google, through HathiTrust (public domain in the United States). 272 pages at 300 dpi.

**Where it is.** The PDF (86 MB, SHA-256 `33191def2b45f646fb3cdba3c097929964783d1d969f3b0e51a8b24ae412b079`)
is kept out of git, on Daniel's Mac at `sources/urbano1926/Einstein_y_Santo_Tomas_1926.pdf`.
This folder holds what is small enough to share:

- `ocr.json`: one entry per PDF page, with its printed page number and the scan's own text layer
  (unedited OCR; use it to find a passage, then read the page image).
- `ocr_tesseract.json`: a second, independent reading of every page by Tesseract 5.5.5 with the
  `tessdata_best` Spanish model at 300 dpi (`text`, and `body` without the running head and library
  stamps). Made on the Mac by `tools/run_ocr.sh` (conda env `ocr`), collected with
  `python3 tools/urbano_scan.py import`. It also reads the pages whose text layer is blank (e.g. p. 122).

**Page map.** Front matter has no page numbers (PDF 1–12). Introduction: printed IX–XXXI are PDF 13–35
(PDF = n + 4). Body, appendices and index: printed 1–236 are PDF 37–272 (PDF = n + 36).

**Tool.** `python3 tools/urbano_scan.py` finds a passage (`find`), prints a page's text (`page 110`),
renders a page image (`render 110`, needs `brew install poppler`) and checks a section's page numbers
against the scan (`check C2A5`). With the second reading it also:
- `compare` lists the pages where the two OCRs disagree most (and the blank ones); `compare 110` shows
  the disagreements on one page. Where the readings agree, the text is almost certainly what is printed.
- `audit C2A5` aligns a section's Spanish in `book_data.json` with the Tesseract reading of its pages and
  lists text **in the print but not in the edition** (dropped lines, lost notes) and **in the edition but
  not in the print**. Runs of 5 words or more by default (`--min`). OCR noise in a note can still appear
  as a difference: confirm each item on the page image before changing anything.

**What it showed on 5 December 2026.** Every item in the twelve "restructure" sections (U4–U15) has a
wrong `pg` in `data/book_data.json`, shifted by 19 to 43 pages (Cap. II's prologue is on p. 54, not 73;
Cap. III, Art. 4 starts on p. 164, not 204). The minor and clean sections are almost all right
(a few items in INTRO, C1A3, AP4 and AP8 to check). Restructure work sets `pg` from the scan.

**What the second reading showed on 6 December 2026.** `audit all` (in `audit.json`) found printed text
missing from the edition in most sections. Some of it is OCR noise or the neighbouring section's text on a
shared first or last page, but much is real: a lost footnote in INTRO (Wien, p. XV), the opening of the
*Studiorum Ducem* note (p. XVIII), most of a paragraph on p. XIX, a subheading and its lead-in on p. XXIII,
the Latin notes from *In De Caelo* and *ST* I q. 32 (pp. XXIII-XXIV), and a long passage on Maritain's
*Réflexions sur l'intelligence* in Cap. II, Art. 3 (pp. 63-83). Each lead is to be confirmed on the page
image and restored as part of that section's restructure or sandbox work.
