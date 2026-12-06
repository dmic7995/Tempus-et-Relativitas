#!/usr/bin/env python3
"""Work markers for the restructure sections of the Urbano edition (U4-U15).

For every item of every section graded "restructure" in data/recertification/scan_report.json, combine
  - the scanner's faults (tools/scan_recertify.py: split sentences, lowercase openings, orphan
    fragments, notes run into the text, split words, junk, word-count mismatch), and
  - the 1926 scan (data/sources/urbano1926/ocr.json via tools/urbano_scan.py): the printed page of the
    item's Spanish, or that it cannot be found there,
into markers: what must be done to the item, in what order, and by whom.

  python3 tools/restructure_markers.py                 write data/recertification/markers/<SECTION>.json and summary.json
  python3 tools/restructure_markers.py --section C2P   one section, printed

Each marker: {"op", "who", "why", ...}. Executors:
  code   mechanical and safe: tools apply it as a sandbox proposal (set_pg, join_word, merge_next)
  agent  needs reading the scan or translating: Gemini (agy) proposes, Claude checks
             (restore_from_scan, extract_note, retranslate, delete_junk, check_by_eye)
  local  the local model's overnight OK/FLAG pass after the repair (verify)
  claude the final check against the page image before the section is marked Done (certify)
Order within an item: code ops, then agent ops, then verify, then certify.
Nothing here changes data/book_data.json.
"""
import argparse
import datetime
import json
import subprocess
import sys
from collections import Counter
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO / "tools"))
import urbano_scan  # noqa: E402

BOOK = REPO / "data" / "book_data.json"
SCAN = REPO / "data" / "recertification" / "scan_report.json"
LEDGER = REPO / "data" / "urbano_phases.json"
OUT = REPO / "data" / "recertification" / "markers"
ORDER = {"code": 0, "agent": 1, "local": 2, "claude": 3}


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def scanner_issues(section):
    r = subprocess.run([sys.executable, str(REPO / "tools" / "scan_recertify.py"), str(BOOK), "--article", section, "--json"],
                       capture_output=True, text=True)
    try:
        rep = json.loads(r.stdout)
    except Exception:
        return []
    return [i for a in rep for i in a.get("issues", [])]


def markers_for(section, sec, pages, phase):
    items = sec.get("seq") or []
    by_item = {}
    for iss in scanner_issues(section):
        by_item.setdefault(iss["index"], []).append(iss)
    out = []
    for i, it in enumerate(items):
        iss = by_item.get(i, [])
        kinds = Counter(x["kind"] for x in iss)
        nxt = by_item.get(i + 1, [])
        m = []
        # page from the scan
        w = urbano_scan.norm(it.get("es")).split()
        printed = None
        if len(w) >= 10:
            hits = urbano_scan.find(pages, " ".join(w[2:12]))
            if hits:
                printed = [h["printed"] for h in hits]
                pg = str(it.get("pg") or "").strip()
                if not pg or not any(abs(urbano_scan.to_pdf(p) - urbano_scan.to_pdf(pg)) <= 1 for p in printed if p):
                    m.append({"op": "set_pg", "who": "code", "value": printed[0], "was": pg or None,
                              "why": f"the scan has this text on p. {', '.join(map(str, printed))}"})
            else:
                m.append({"op": "check_by_eye", "who": "agent", "why": "the Spanish is not found in the scan's text layer (OCR or a real difference)"})
        # split words
        for x in iss:
            if x["kind"] == "WORD_SPLIT":
                m.append({"op": "join_word", "who": "code", "why": x["detail"]})
        # a sentence split across this item and the next
        if any(x["kind"] == "ORPHAN_FRAGMENT" and x["detail"].startswith(f"[{i}]->") for x in iss) or (
                ("TRUNCATED_OR_SPLIT_ES" in kinds) and any(y["kind"] == "ABRUPT_OPEN_ES" for y in nxt)):
            m.append({"op": "merge_next", "who": "code", "with": i + 1,
                      "why": "the sentence runs on into the next item (ends without punctuation; the next opens in lowercase)"})
        # an opening with nothing before it in this section: the text before it is missing
        if i == 0 and "ABRUPT_OPEN_ES" in kinds:
            mk = {"op": "restore_from_scan", "who": "agent",
                  "why": "the section opens mid-sentence: its first line or two under the heading are missing; restore them from the printed page"
                         + (f" (p. {printed[0]})" if printed else "")}
            if printed:   # the scan's own text before the item's first words (OCR, unedited: read the image to confirm)
                page = pages[urbano_scan.to_pdf(printed[0]) - 1]
                k = page["norm"].find(" ".join(w[:6]))
                if k > 0:
                    mk["scan_before"] = page["norm"][max(0, k - 240):k].strip()
            m.append(mk)
        if "EMBEDDED_FN" in kinds:
            m.append({"op": "extract_note", "who": "agent", "why": "a footnote's text runs inside the paragraph; move it to its own note item"})
        if "SHORT_JUNK" in kinds:
            m.append({"op": "delete_junk", "who": "agent", "why": "a short fragment, probably a running head or page number: delete it if the scan confirms"})
        if set(kinds) & {"HIGH_WC_RATIO", "LOW_WC_RATIO"}:
            m.append({"op": "retranslate", "who": "agent", "why": "the English is much longer or shorter than the Spanish"})
        if any(o["op"] == "merge_next" for o in m) or (i > 0 and any(o["op"] == "merge_next" for o in out[-1]["markers"] if out)):
            if not any(o["op"] == "retranslate" for o in m):
                m.append({"op": "retranslate", "who": "agent",
                          "why": "translated in pieces: after the merge, translate the whole sentence afresh from the repaired Spanish"})
        if m:
            m.append({"op": "verify", "who": "local", "why": "overnight OK/FLAG pass with the code checks, after the repair"})
        m.append({"op": "certify", "who": "claude", "why": "checked against the page image before the section is marked Done"})
        m.sort(key=lambda o: ORDER[o["who"]])
        out.append({"index": i, "key": f"{section}:{i}", "kind": it.get("k"), "pg": it.get("pg"),
                    "printed": printed, "scanner": sorted(kinds), "markers": m})
    ops = Counter(o["op"] for r in out for o in r["markers"])
    return {"section": section, "phase": phase, "generated_at": now(), "items": len(items),
            "items_needing_work": sum(1 for r in out if len(r["markers"]) > 1), "ops": dict(ops), "markers": out}


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--section")
    a = ap.parse_args()
    book = json.loads(BOOK.read_text(encoding="utf-8"))
    secs = dict(urbano_scan.sections(book))
    grades = {x["id"]: x["state"] for x in json.loads(SCAN.read_text(encoding="utf-8"))["articles"]}
    phase_of = {}
    for ph in json.loads(LEDGER.read_text(encoding="utf-8")).get("phases", []):
        for sid in (ph.get("scope") or {}).get("book") or []:
            phase_of.setdefault(sid, ph["phase"])
    todo = [a.section] if a.section else [s for s in secs if grades.get(s) == "restructure"]
    pages = urbano_scan.load()
    OUT.mkdir(parents=True, exist_ok=True)
    summary = []
    for sid in todo:
        r = markers_for(sid, secs[sid], pages, phase_of.get(sid))
        if a.section:
            print(json.dumps(r, ensure_ascii=False, indent=1))
            return
        (OUT / f"{sid}.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        summary.append({k: r[k] for k in ("section", "phase", "items", "items_needing_work", "ops")})
    (OUT / "summary.json").write_text(json.dumps({"generated_at": now(), "sections": summary,
                                                  "ops": dict(sum((Counter(s["ops"]) for s in summary), Counter()))},
                                                 ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    w = max(len(s["section"]) for s in summary)
    for s in summary:
        print(f"{s['section']:<{w}} {s['phase'] or '':<4} {s['items_needing_work']:>3}/{s['items']:<3} items  " +
              ", ".join(f"{k} {v}" for k, v in sorted(s["ops"].items()) if k != "certify"))


if __name__ == "__main__":
    main()
