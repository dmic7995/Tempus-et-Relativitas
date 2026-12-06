#!/usr/bin/env python3
"""Draft repairs of the restructure sections: the code stage, before Gemini and the local model.

From data/recertification/markers/<SECTION>.json (tools/restructure_markers.py) it builds
data/sandbox/restructure/<SECTION>.json, a draft of the section with the mechanical markers done:
  set_pg      the page from the 1926 scan
  merge_next  an item whose sentence runs on into the next is joined to it (same kind only)
  join_word   the same, with the line-end hyphen removed ("men-" + "surae" -> "mensurae")
Everything else stays on the item as "todo" for the agent (restore_from_scan, extract_note,
delete_junk, retranslate, check_by_eye), then the local model (verify) and Claude (certify).
A merged item's English is the pieces joined, marked for retranslation: it is a draft, not a text.

data/book_data.json is not changed. The draft records the hash of the section it was built from;
tools/sandbox.py (restructure apply, later) refuses a draft whose section has changed since.

Draft status: code_done -> agent_done (Gemini sets it) -> verified (the worker's pass is clean or
answered) -> certified (Claude) -> applied.

  python3 tools/restructure_drafts.py              every section with markers (an existing draft past
                                                   code_done is never overwritten)
  python3 tools/restructure_drafts.py C2P          one section
"""
import datetime
import hashlib
import json
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
BOOK = REPO / "data" / "book_data.json"
MARK = REPO / "data" / "recertification" / "markers"
OUT = REPO / "data" / "sandbox" / "restructure"
sys.path.insert(0, str(REPO / "tools"))
import urbano_scan  # noqa: E402

CODE_OPS = {"set_pg", "merge_next", "join_word"}


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def section_hash(sec):
    return hashlib.sha256(json.dumps(sec.get("seq") or [], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]


def join(a, b):
    """Two pieces of one sentence: a line-end hyphen before a lowercase letter is a split word."""
    a, b = (a or "").rstrip(), (b or "").lstrip()
    if re.search(r"[A-Za-zÀ-ÿ]-$", a) and re.match(r"[a-zà-ÿ]", b):
        return a[:-1] + b
    return (a + " " + b).strip()


def build(section, book, marks):
    sec = dict(urbano_scan.sections(book))[section]
    items = sec.get("seq") or []
    rows = {r["index"]: r for r in marks["markers"]}
    out, i = [], 0
    while i < len(items):
        group = [i]
        while True:
            j = group[-1]
            ops = {o["op"] for o in rows.get(j, {}).get("markers", [])}
            nxt = j + 1
            if nxt < len(items) and ops & {"merge_next", "join_word"} and items[nxt].get("k") == items[j].get("k"):
                group.append(nxt)
            else:
                break
        es, en, todo = "", "", []
        for j in group:
            es = join(es, items[j].get("es")) if es else (items[j].get("es") or "")
            en = join(en, items[j].get("en")) if en else (items[j].get("en") or "")
            for o in rows.get(j, {}).get("markers", []):
                if o["op"] not in CODE_OPS and not any(t["op"] == o["op"] and t.get("why") == o.get("why") for t in todo):
                    todo.append(o)
        first = rows.get(group[0], {})
        pg_fix = next((o for o in first.get("markers", []) if o["op"] == "set_pg"), None)
        if len(group) > 1 and not any(t["op"] == "retranslate" for t in todo):
            todo.insert(0, {"op": "retranslate", "who": "agent", "why": "merged from pieces: translate the whole afresh"})
        order = {"agent": 0, "local": 1, "claude": 2}
        todo.sort(key=lambda o: order.get(o["who"], 3))
        out.append({"id": f"d{len(out)}", "from": group, "k": items[group[0]].get("k"),
                    "pg": pg_fix["value"] if pg_fix else items[group[0]].get("pg"),
                    "pg_was": items[group[0]].get("pg") if pg_fix else None,
                    "es": es, "en": en, "en_state": "pieces joined: retranslate" if len(group) > 1 else "unchanged",
                    "todo": todo, "done": []})
        i = group[-1] + 1
    return {"section": section, "phase": marks.get("phase"), "status": "code_done", "built_at": now(),
            "base_hash": section_hash(sec), "items_before": len(items), "items_after": len(out),
            "merged": sum(1 for r in out if len(r["from"]) > 1), "pages_set": sum(1 for r in out if r["pg_was"] is not None),
            "items": out, "history": [{"status": "code_done", "by": "restructure_drafts.py", "at": now()}]}


def main():
    book = json.loads(BOOK.read_text(encoding="utf-8"))
    wanted = sys.argv[1:] or sorted(p.stem for p in MARK.glob("*.json") if p.stem != "summary")
    OUT.mkdir(parents=True, exist_ok=True)
    for sid in wanted:
        dst = OUT / f"{sid}.json"
        if dst.exists() and json.loads(dst.read_text(encoding="utf-8")).get("status") != "code_done":
            print(f"{sid}: draft already past the code stage; left as it is")
            continue
        d = build(sid, book, json.loads((MARK / f"{sid}.json").read_text(encoding="utf-8")))
        dst.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        todo = sum(len([t for t in r["todo"] if t["who"] == "agent"]) for r in d["items"])
        print(f"{sid}: {d['items_before']} -> {d['items_after']} items ({d['merged']} merged, {d['pages_set']} pages set); {todo} agent tasks left")


if __name__ == "__main__":
    main()
