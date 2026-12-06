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
import difflib
import json
import re
import shutil
import subprocess
import sys
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
OCR = REPO / "data" / "sources" / "urbano1926" / "ocr.json"
PDF = REPO / "sources" / "urbano1926" / "Einstein_y_Santo_Tomas_1926.pdf"
BOOK = REPO / "data" / "book_data.json"
TESS_DIR = REPO / "sources" / "urbano1926" / "tesseract"            # pNNN.txt from run_ocr.sh (local, untracked)
TESS = REPO / "data" / "sources" / "urbano1926" / "ocr_tesseract.json"  # the same, committed (second reading)
AUDIT = REPO / "data" / "sources" / "urbano1926" / "audit.json"         # audit all: leads per section
JUNK = re.compile(r"digitized|g\s?o+\s?g\s?le|original from|university of california|hathitrust|public domain|"
                  r"generated (through|on)|hdl\.handle|babel\.", re.I)


def norm(t):
    t = unicodedata.normalize("NFC", re.sub(r"<[^>]+>", " ", t or "")).lower()
    t = re.sub(r"-\s*\n\s*", "", t)                 # rejoin words hyphenated across lines
    return re.sub(r"[^a-záéíóúñüàèç]+", " ", t).strip()


def load():
    if not OCR.exists():
        sys.exit(f"missing {OCR.relative_to(REPO)}")
    pages = json.loads(OCR.read_text(encoding="utf-8"))["pages"]
    tess = {t["pdf"]: t for t in json.loads(TESS.read_text(encoding="utf-8"))["pages"]} if TESS.exists() else {}
    for p in pages:
        p["norm"] = norm(p["text"])
        t = tess.get(p["pdf"]) or {}
        p["tess"] = t.get("body") or ""
        p["tnorm"] = norm(p["tess"])
    return pages


def body(text):
    """Tesseract page text without the running head (first line), page number and library stamps."""
    lines = [l for l in (text or "").splitlines() if l.strip() and not JUNK.search(l)]
    for k in range(min(2, len(lines))):          # the running head is one of the first two lines
        head = lines[k].strip()
        letters = [c for c in head if c.isalpha()]
        if (len(letters) >= 4 and re.search(r"\b([0-9]{1,3}|[IVXLC]{1,7})\b", head)
                and sum(c.isupper() for c in letters) / len(letters) > .6):
            del lines[k]
            break
    return "\n".join(lines)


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
    hits = [p for p in pages if probe in p["norm"] or probe in p.get("tnorm", "")]
    if not hits and len(w) > 4:                     # a phrase may run over a page break: try its start alone
        probe = " ".join(w[:4])
        hits = [p for p in pages if probe in p["norm"] or probe in p.get("tnorm", "")]
    return hits


def cmd_find(a):
    hits = find(load(), a.words, 99)
    if not hits:
        print("not found in either reading (try fewer or different words)")
    for p in hits:
        print(f"p. {p['printed'] or '(front matter)'}  (PDF page {p['pdf']})")


def cmd_page(a):
    pages = load()
    p = pages[to_pdf(a.page) - 1]
    print(f"--- p. {p['printed']}  (PDF page {p['pdf']}) ---\n{p['text']}")
    if p.get("tess"):
        print(f"\n--- Tesseract reading ---\n{p['tess']}")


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


def cmd_import(a):
    """Collect sources/urbano1926/tesseract/pNNN.txt into data/sources/urbano1926/ocr_tesseract.json."""
    printed = {p["pdf"]: p["printed"] for p in json.loads(OCR.read_text(encoding="utf-8"))["pages"]}
    out = []
    for f in sorted(TESS_DIR.glob("p[0-9][0-9][0-9].txt")):
        n = int(f.stem[1:])
        raw = f.read_text(encoding="utf-8", errors="replace")
        out.append({"pdf": n, "printed": printed.get(n), "text": raw, "body": body(raw)})
    TESS.write_text(json.dumps({"source": "Tesseract 5.5.5, tessdata_best spa, 300 dpi grey (sources/urbano1926/run_ocr.sh)",
                                "pages": out}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(out)} pages -> {TESS.relative_to(REPO)}")


def spans(a, b, minimum):
    """Runs of at least `minimum` words in a that b lacks. A run left over by the first alignment (a footnote
    placed elsewhere, OCR noise inside it) is aligned again against the whole of b; only what still has no
    counterpart there is reported."""
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op not in ("delete", "replace") or i2 - i1 < minimum:
            continue
        run = a[i1:i2]
        hit = [False] * len(run)
        for m in difflib.SequenceMatcher(None, run, b, autojunk=False).get_matching_blocks():
            if m.size >= 2:
                hit[m.a:m.a + m.size] = [True] * m.size
        k = 0
        while k < len(run):
            if hit[k]:
                k += 1
                continue
            e = k
            while e < len(run) and (not hit[e] or (e + 1 < len(run) and not hit[e + 1])):  # bridge one-word matches
                e += 1
            if e - k >= minimum:
                out.append((i1 + k, " ".join(run[k:e])))
            k = e
    return out


def cmd_compare(a):
    """Where the scan's text layer and the Tesseract reading disagree, page by page."""
    pages = load()
    if not TESS.exists():
        sys.exit(f"missing {TESS.relative_to(REPO)}: run 'import' first")
    rows = []
    sel = [pages[to_pdf(a.page) - 1]] if a.page else pages
    for p in sel:
        g, t = p["norm"].split(), p["tnorm"].split()
        if not t:
            continue
        ratio = difflib.SequenceMatcher(None, g, t, autojunk=False).ratio() if g else 0.0
        rows.append((p, ratio, len(g), len(t)))
        if a.page:
            print(f"p. {p['printed']} (PDF {p['pdf']}): agreement {ratio:.0%}; text layer {len(g)} words, Tesseract {len(t)}")
            for _, run in spans(t, g, 3):
                print("  only Tesseract:", run)
            for _, run in spans(g, t, 3):
                print("  only text layer:", run)
    if not a.page:
        blank = [r for r in rows if r[2] < 20]
        low = [r for r in rows if r[2] >= 20 and r[1] < .85]
        print(f"{len(rows)} pages compared; text layer blank or nearly so on {len(blank)}; agreement under 85% on {len(low)}")
        for p, ratio, ng, nt in blank + sorted(low, key=lambda r: r[1]):
            print(f"  p. {p['printed'] or '-'} (PDF {p['pdf']}): agreement {ratio:.0%}, text layer {ng} words, Tesseract {nt}")


def audit_one(pages, sec, minimum, pages_arg=None):
    items = [it for it in sec.get("seq") or [] if norm(it.get("es"))]
    ed = norm(" ".join(it.get("es") or "" for it in items)).split()
    # Place the section: find every paragraph's opening and closing words in the scan and keep the largest
    # cluster of nearby pages (a common phrase can also match a page far away).
    hits = []
    for it in items:
        w = norm(it["es"]).split()
        if len(w) >= 8:
            for probe in (w[:8], w[-8:]):
                found = find(pages, " ".join(probe))
                if 0 < len(found) <= 3:
                    hits += [p["pdf"] for p in found]
    first = last = None
    if hits:
        clusters, cur = [], [sorted(hits)[0]]
        for n in sorted(hits)[1:]:
            if n - cur[-1] <= 4:
                cur.append(n)
            else:
                clusters.append(cur); cur = [n]
        clusters.append(cur)
        best = max(clusters, key=len)
        first, last = best[0], best[-1]
    if not pages_arg and first is None:
        return None
    lo, hi = (to_pdf(pages_arg[0]), to_pdf(pages_arg[1])) if pages_arg else (first, last)
    if hi < lo:
        lo, hi = hi, lo
    pr = [p for p in pages if lo <= p["pdf"] <= hi]
    sc = " ".join(p["tnorm"] for p in pr).split()
    return {"pages": [pr[0]["printed"], pr[-1]["printed"]],
            "missing": [run for _, run in spans(sc, ed, minimum)], "extra": [run for _, run in spans(ed, sc, minimum)]}


def cmd_audit(a):
    """Text in the printed book that the edition's Spanish lacks, and Spanish the print does not have (Tesseract reading).
    'audit all' audits every section and writes data/sources/urbano1926/audit.json (read by the status board)."""
    pages = load()
    book = json.loads(BOOK.read_text(encoding="utf-8"))
    secs = dict(sections(book))
    if a.section == "all":
        out = {}
        for sid, sec in secs.items():
            r = audit_one(pages, sec, a.min)
            if r is None:
                print(f"{sid}: could not place it in the scan")
                continue
            out[sid] = {"pages": r["pages"], "missing_runs": len(r["missing"]), "missing_words": sum(len(x.split()) for x in r["missing"]),
                        "extra_runs": len(r["extra"]), "missing": r["missing"], "extra": r["extra"]}
            print(f"{sid}: pp. {r['pages'][0]}-{r['pages'][1]}, {len(r['missing'])} runs in the print not in the edition "
                  f"({out[sid]['missing_words']} words), {len(r['extra'])} the other way")
        AUDIT.write_text(json.dumps({"at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "min_words": a.min,
                                     "note": "Leads, not verdicts: OCR noise in notes also shows up. Confirm each on the page image.",
                                     "sections": out}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        print(f"-> {AUDIT.relative_to(REPO)}")
        return
    sec = secs.get(a.section)
    if sec is None:
        sys.exit(f"no section {a.section}")
    r = audit_one(pages, sec, a.min, a.pages)
    if r is None:
        sys.exit("could not place the section in the scan; give --pages FIRST LAST (printed pages)")
    print(f"{a.section}: printed pp. {r['pages'][0]}-{r['pages'][1]} (the first and last pages also hold the neighbours' text)")
    for run in r["missing"]:
        print(f"  in the print, not in the edition: {run}")
    for run in r["extra"]:
        print(f"  in the edition, not in the print: {run}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("find").add_argument("words")
    sub.add_parser("page").add_argument("page")
    r = sub.add_parser("render"); r.add_argument("page"); r.add_argument("--out"); r.add_argument("--dpi", type=int, default=150)
    c = sub.add_parser("check"); c.add_argument("section"); c.add_argument("-v", "--verbose", action="store_true")
    sub.add_parser("import")
    c = sub.add_parser("compare"); c.add_argument("page", nargs="?")
    c = sub.add_parser("audit"); c.add_argument("section"); c.add_argument("--min", type=int, default=5)
    c.add_argument("--pages", nargs=2)
    a = ap.parse_args()
    {"find": cmd_find, "page": cmd_page, "render": cmd_render, "check": cmd_check, "import": cmd_import,
     "compare": cmd_compare, "audit": cmd_audit}[a.cmd](a)


if __name__ == "__main__":
    main()
