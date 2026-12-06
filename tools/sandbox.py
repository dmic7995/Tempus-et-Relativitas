#!/usr/bin/env python3
"""Translation sandbox for the Urbano edition: proposed corrections, kept apart until checked.

Nothing here changes data/book_data.json except `apply`, and `apply` writes only proposals
marked approved whose English is still exactly what the proposal was written against.

  python3 tools/sandbox.py queue
      Rebuild data/sandbox/queue.json from the triage worker's verdicts (FLAG, LONG, UNPARSED),
      with each item's Spanish, English, page and the model's reason. Needs the worker's local
      data/recertification/triage_state.json, so run it on the Mac and commit the queue.

  python3 tools/sandbox.py propose KEY --en-file new.txt --note "why" --by claude [--checked "what"]
      Write data/sandbox/proposals/KEY.json: the Spanish, the current English, the proposed English,
      the reason, who proposed it and what it was checked against. KEY is e.g. INTRO:21.
      --verdict keep records that the current English is right (no change proposed).

  python3 tools/sandbox.py show KEY      the proposal, with a word-level diff
  python3 tools/sandbox.py approve KEY --by claude [--note "..."]
  python3 tools/sandbox.py reject KEY --by claude --note "why"
  python3 tools/sandbox.py list          every proposal and its status
  python3 tools/sandbox.py apply [--dry-run]
      Write approved proposals into data/book_data.json (same formatting), mark them applied,
      then run tools/scan_recertify.py on the result. Skips any whose English has changed.

Who does what (CLAUDE.md, GEMINI.md): the local model only flags; Gemini (agy) or Claude may
propose; Claude approves after checking against the 1926 text; Daniel merges the pull request.
"""
import argparse
import datetime
import difflib
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOK = ROOT / "data" / "book_data.json"
STATE = ROOT / "data" / "recertification" / "triage_state.json"
SANDBOX = ROOT / "data" / "sandbox"
QUEUE = SANDBOX / "queue.json"
PROPOSALS = SANDBOX / "proposals"
TAG = re.compile(r"<[^>]+>")
SUP = re.compile(r"<sup>(\d+)</sup>")


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load_book():
    return json.loads(BOOK.read_text(encoding="utf-8"))


def save_book(book):
    # the repository's own format: indent 1, UTF-8 unescaped, no trailing newline
    BOOK.write_text(json.dumps(book, indent=1, ensure_ascii=False), encoding="utf-8")


def sections(book):
    out = {}
    if book.get("intro"):
        out[book["intro"]["id"]] = book["intro"]
    for cap in book.get("caps") or []:
        for art in cap.get("arts") or []:
            out[art["id"]] = art
    ap = book.get("apendice") or {}
    if ap.get("id") and ap.get("seq"):
        out[ap["id"]] = ap                 # the appendix's own paragraphs (APENDICE)
    for art in ap.get("arts") or []:
        out[art["id"]] = art
    return out


def item(book, key):
    sid, _, i = key.rpartition(":")
    sec = sections(book).get(sid)
    if sec is None or not i.isdigit() or int(i) >= len(sec.get("seq") or []):
        sys.exit(f"no item {key} in book_data.json")
    return sec["seq"][int(i)]


def h(text):
    return hashlib.sha256((text or "").encode("utf-8")).hexdigest()[:16]


def plain(t):
    return TAG.sub("", SUP.sub(r"[\1]", t or "")).strip()


def ppath(key):
    return PROPOSALS / (key.replace(":", "_") + ".json")


def read_prop(key):
    p = ppath(key)
    if not p.exists():
        sys.exit(f"no proposal for {key}")
    return json.loads(p.read_text(encoding="utf-8"))


def write_prop(prop):
    PROPOSALS.mkdir(parents=True, exist_ok=True)
    ppath(prop["key"]).write_text(json.dumps(prop, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def cmd_queue(a):
    if not STATE.exists():
        sys.exit("triage_state.json not found: run this where the worker runs (the Mac)")
    state = json.loads(STATE.read_text(encoding="utf-8"))
    state = state.get("items", state)
    book = load_book()
    rows = []
    for key, rec in state.items():
        if not isinstance(rec, dict) or rec.get("verdict") not in ("FLAG", "LONG", "UNPARSED"):
            continue
        it = item(book, key)
        prop = ppath(key)
        rows.append({"key": key, "pg": it.get("pg"), "kind": it.get("k"), "verdict": rec.get("verdict"),
                     "reason": rec.get("reason"), "previous": (rec.get("previous") or {}).get("verdict"),
                     "model": rec.get("model"), "at": rec.get("at"),
                     "proposal": json.loads(prop.read_text(encoding="utf-8"))["status"] if prop.exists() else None,
                     "es": it.get("es"), "en": it.get("en")})
    order = {sid: n for n, sid in enumerate(sections(book))}
    rows.sort(key=lambda r: (order.get(r["key"].rpartition(":")[0], 999), int(r["key"].rpartition(":")[2])))
    SANDBOX.mkdir(parents=True, exist_ok=True)
    QUEUE.write_text(json.dumps({"updated_at": now(), "source": "triage_state.json (local worker)",
                                 "counts": {v: sum(r["verdict"] == v for r in rows) for v in ("FLAG", "LONG", "UNPARSED")},
                                 "items": rows}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"queue: {len(rows)} items -> {QUEUE.relative_to(ROOT)}")


def cmd_propose(a):
    book = load_book()
    it = item(book, a.key)
    if a.verdict == "keep":
        new = it.get("en") or ""
    else:
        if not a.en_file:
            sys.exit("--en-file is required unless --verdict keep")
        new = Path(a.en_file).read_text(encoding="utf-8").strip()
    prop = {"key": a.key, "pg": it.get("pg"), "status": "proposed", "verdict": a.verdict,
            "es": it.get("es"), "en_current": it.get("en"), "en_current_hash": h(it.get("en")),
            "en_proposed": new, "note": a.note, "checked_against": a.checked or "",
            "proposed_by": a.by, "proposed_at": now(), "history": []}
    if getattr(a, "es_file", None):        # the Spanish itself is damaged: a corrected transcription from the scan
        prop.update({"es_current_hash": h(it.get("es")),
                     "es_proposed": Path(a.es_file).read_text(encoding="utf-8").strip()})
    if ppath(a.key).exists():
        old = read_prop(a.key)
        prop["history"] = old.get("history", []) + [{k: old.get(k) for k in ("status", "en_proposed", "note", "proposed_by", "proposed_at")}]
    write_prop(prop)
    print(f"proposed {a.key} ({a.verdict}) -> {ppath(a.key).relative_to(ROOT)}")


def cmd_show(a):
    prop = read_prop(a.key)
    print(f"{prop['key']}  p.{prop.get('pg')}  {prop['status']}  by {prop['proposed_by']}  ({prop['verdict']})")
    print(f"note: {prop['note']}\nchecked against: {prop.get('checked_against')}\n")
    print("ES:", plain(prop["es"]), "\n")
    if prop.get("es_proposed"):
        print("ES (proposed):", diff_words(prop["es"], prop["es_proposed"]), "\n")
    print("EN:", diff_words(prop["en_current"], prop["en_proposed"]))


def diff_words(a, b):
    old, new = plain(a).split(), plain(b).split()
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, old, new).get_opcodes():
        if op == "equal":
            out.append(" ".join(old[i1:i2]))
        else:
            if i2 > i1:
                out.append("[-" + " ".join(old[i1:i2]) + "-]")
            if j2 > j1:
                out.append("{+" + " ".join(new[j1:j2]) + "+}")
    return " ".join(out)


def set_status(a, status):
    prop = read_prop(a.key)
    if status == "approved" and prop["status"] not in ("proposed", "approved"):
        sys.exit(f"{a.key} is {prop['status']}; only a proposed item can be approved")
    prop["history"].append({"status": prop["status"], "at": now()})
    prop.update({"status": status, f"{status}_by": a.by, f"{status}_at": now()})
    if a.note:
        prop[f"{status}_note"] = a.note
    write_prop(prop)
    print(f"{a.key}: {status}")


def cmd_list(a):
    for p in sorted(PROPOSALS.glob("*.json")) if PROPOSALS.exists() else []:
        prop = json.loads(p.read_text(encoding="utf-8"))
        print(f"{prop['key']:<12} {prop['status']:<9} {prop['verdict']:<7} {prop['proposed_by']:<8} {prop['note'][:70]}")


def cmd_apply(a):
    book = load_book()
    done, skipped = [], []
    for p in sorted(PROPOSALS.glob("*.json")) if PROPOSALS.exists() else []:
        prop = json.loads(p.read_text(encoding="utf-8"))
        if prop["status"] != "approved":
            continue
        it = item(book, prop["key"])
        if h(it.get("en")) != prop["en_current_hash"]:
            skipped.append(f"{prop['key']}: English changed since the proposal; propose again")
            continue
        if prop.get("es_proposed") and h(it.get("es")) != prop.get("es_current_hash"):
            skipped.append(f"{prop['key']}: Spanish changed since the proposal; propose again")
            continue
        if prop.get("es_proposed"):
            it["es"] = prop["es_proposed"]
        if prop["verdict"] != "keep":
            it["en"] = prop["en_proposed"]
        done.append(prop)
    if a.dry_run:
        print(f"would apply {len(done)}; skip {len(skipped)}")
        for s in skipped:
            print("  skip", s)
        return
    if done:
        save_book(book)
        for prop in done:
            prop["history"].append({"status": "approved", "at": now()})
            prop.update({"status": "applied", "applied_at": now()})
            write_prop(prop)
    print(f"applied {len(done)}; skipped {len(skipped)}")
    for s in skipped:
        print("  skip", s)
    if done:
        subprocess.run([sys.executable, str(ROOT / "tools" / "scan_recertify.py"), str(BOOK), "--summary"])


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("queue")
    p = sub.add_parser("propose")
    p.add_argument("key"); p.add_argument("--en-file"); p.add_argument("--es-file"); p.add_argument("--note", required=True)
    p.add_argument("--by", required=True); p.add_argument("--checked")
    p.add_argument("--verdict", choices=["change", "keep"], default="change")
    for name in ("show",):
        sub.add_parser(name).add_argument("key")
    for name in ("approve", "reject"):
        q = sub.add_parser(name); q.add_argument("key"); q.add_argument("--by", required=True); q.add_argument("--note")
    sub.add_parser("list")
    sub.add_parser("apply").add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    {"queue": cmd_queue, "propose": cmd_propose, "show": cmd_show, "list": cmd_list, "apply": cmd_apply,
     "approve": lambda a: set_status(a, "approved"), "reject": lambda a: set_status(a, "rejected")}[a.cmd](a)


if __name__ == "__main__":
    main()
