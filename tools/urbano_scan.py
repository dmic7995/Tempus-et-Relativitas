#!/usr/bin/env python3
"""The 1926 scan of Urbano, Einstein y Santo Tomás: find a passage, read a page, check page numbers.

The scan itself (86 MB) is not in git. It lives on Daniel's Mac at
  sources/urbano1926/Einstein_y_Santo_Tomas_1926.pdf      (ignored by git)
and its text layer and page map are committed at
  data/sources/urbano1926/ocr.json                         (one entry per PDF page: pdf, printed, text)

Page map: Roman pages IX-XXXI are PDF pages 13-35 (PDF = n + 4); Arabic pages 1-236 are PDF pages 37-272
(PDF = n + 36). The text layer is the scan's own OCR, unedited: use it to find a passage, then read the page image.

  python3 tools/urbano_scan.py find "primer cielo influye"     printed pages where the words occur
  python3 tools/urbano_scan.py page 110                         the scan's text of printed page 110 (or XII)
  python3 tools/urbano_scan.py render 110 [--out p110.png]      page image (needs pdftoppm: brew install poppler)
  python3 tools/urbano_scan.py check C2A5                       each item's pg in book_data.json against the scan
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OCR = REPO / "data" / "sources" / "urbano1926" / "ocr.json"
PDF = REPO / "sources" / "urbano1926" / "Einstein_y_Santo_Tomas_1926.pdf"
BOOK = REPO / "data" / "book_data.json"


def norm(t):
    t = unicodedata.normalize("NFC", re.sub(r"<[^>]+>", " ", t or "")).lower()
    t = re.sub(r"-\s*\n\s*", "", t)                 # rejoin words hyphenated across lines
    return re.sub(r"[^a-záéíóúñüàèç]+", " ", t).strip()


def load():
    if not OCR.exists():
        sys.exit(f"missing {OCR.relative_to(REPO)}")
    pages = json.loads(OCR.read_text(encoding="utf-8"))["pages"]
    for p in pages:
        p["norm"] = norm(p["text"])
    return pages


def to_pdf(printed):
    s = str(printed).strip().upper()
    if s.isdigit():
        return int(s) + 36
    vals = {"I": 1, "V": 5, "X": 10, "L": 50}
    if s and all(c in vals for c in s):
        n = 0
        for i, c in enumerate(s):
            v = vals[c]
            n += -v if i + 1 < len(s) and vals[s[i + 1]] > v else v
        return n + 4
    sys.exit(f"not a page number: {printed}")


def find(pages, words, n=7):
    w = norm(words).split()
    if len(w) < 2:
        return []
    probe = " ".join(w[:n])
    hits = [p for p in pages if probe in p["norm"]]
    if not hits and len(w) > 4:                     # a phrase may run over a page break: try its start alone
        probe = " ".join(w[:4])
        hits = [p for p in pages if probe in p["norm"]]
    return hits


def cmd_find(a):
    hits = find(load(), a.words, 99)
    if not hits:
        print("not found (the text layer has OCR errors: try fewer or different words)")
    for p in hits:
        print(f"p. {p['printed'] or '(front matter)'}  (PDF page {p['pdf']})")


def cmd_page(a):
    pages = load()
    p = pages[to_pdf(a.page) - 1]
    print(f"--- p. {p['printed']}  (PDF page {p['pdf']}) ---\n{p['text']}")


def cmd_render(a):
    if not PDF.exists():
        sys.exit(f"the scan is not at {PDF.relative_to(REPO)} on this machine")
    n = to_pdf(a.page)
    out = Path(a.out or f"urbano1926-p{a.page}.png")
    if shutil.which("pdftoppm"):
        subprocess.run(["pdftoppm", "-f", str(n), "-l", str(n), "-r", str(a.dpi), "-png", "-singlefile",
                        str(PDF), str(out.with_suffix(""))], check=True)
        print(f"wrote {out}")
    else:
        print(f"pdftoppm not found (brew install poppler). Or open the scan at PDF page {n}:\n  open -a Preview '{PDF}'")


def sections(book):
    yield book["intro"]["id"], book["intro"]
    for cap in book.get("caps") or []:
        for art in cap.get("arts") or []:
            yield art["id"], art
    ap = book.get("apendice") or {}
    if ap.get("id") and ap.get("seq"):
        yield ap["id"], ap                 # the appendix's own paragraphs (APENDICE)
    for art in ap.get("arts") or []:
        yield art["id"], art


def cmd_check(a):
    pages = load()
    book = json.loads(BOOK.read_text(encoding="utf-8"))
    sec = dict(sections(book)).get(a.section)
    if sec is None:
        sys.exit(f"no section {a.section}")
    ok = wrong = unfound = 0
    for i, it in enumerate(sec.get("seq") or []):
        w = norm(it.get("es")).split()
        if len(w) < 10:
            continue
        hits = find(pages, " ".join(w[2:12]))
        pg = str(it.get("pg") or "").strip()
        found = [p["printed"] for p in hits]
        if not hits:
            unfound += 1
            if a.verbose:
                print(f"  [{i}] pg {pg}: not found in the text layer")
        elif pg and any(f and abs(to_pdf(f) - to_pdf(pg)) <= 1 for f in found):   # a paragraph may start on the page before
            ok += 1
        else:
            wrong += 1
            print(f"  [{i}] pg {pg or '?'} in book_data.json; the scan has it on p. {', '.join(map(str, found))}")
    print(f"{a.section}: {ok} right, {wrong} wrong, {unfound} not found in the text layer (check by eye)")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("find").add_argument("words")
    sub.add_parser("page").add_argument("page")
    r = sub.add_parser("render"); r.add_argument("page"); r.add_argument("--out"); r.add_argument("--dpi", type=int, default=150)
    c = sub.add_parser("check"); c.add_argument("section"); c.add_argument("-v", "--verbose", action="store_true")
    a = ap.parse_args()
    {"find": cmd_find, "page": cmd_page, "render": cmd_render, "check": cmd_check}[a.cmd](a)


if __name__ == "__main__":
    main()
