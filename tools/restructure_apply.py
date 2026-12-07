#!/usr/bin/env python3
"""Certify a repaired restructure draft and apply it to data/book_data.json.

The last two stages of the restructure pipeline (data/recertification/PLAN.md):
  agent_done (Gemini) -> verified (local worker) -> certified (Claude) -> applied (this tool, in a PR Daniel merges)

  python3 tools/restructure_apply.py status                     every draft: stage, items, worker verdicts
  python3 tools/restructure_apply.py certify C2P --by claude --checked "1926 scan pp. 54-55" --note "..."
  python3 tools/restructure_apply.py apply C2P [--dry-run]

certify needs: status agent_done or verified, and a worker verdict OK for every item whose hash matches the
item's current text (data/sandbox/restructure/verify/<SID>.json). A flag the certifier judges wrong after reading
the page image can be overruled with --accept ID[,ID] --reason "..."; both are recorded in the draft's history. It moves "verify" and "certify" from each
item's todo to done and sets the status to certified.

apply needs: status certified, and the section in book_data.json unchanged since the draft was built
(base_hash). It replaces the section's seq with the draft's items (k, pg, es, en), sets the draft to applied,
updates data/recertification/translation_plan.json, and runs scan_recertify.py. Commit the result in one PR.
"""
import argparse
import datetime
import hashlib
import json
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
DRAFTS = REPO / "data" / "sandbox" / "restructure"
VERIFY = DRAFTS / "verify"
PLAN = REPO / "data" / "recertification" / "translation_plan.json"
sys.path.insert(0, str(Path(__file__).resolve().parent))
import restructure_drafts  # noqa: E402
import sandbox  # noqa: E402


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def item_hash(it):     # the worker's hash (coli_background_worker.draft_hash)
    return hashlib.sha256(((it.get("es") or "") + "\x00" + (it.get("en") or "")).encode()).hexdigest()[:16]


def load_draft(sid):
    p = DRAFTS / f"{sid}.json"
    if not p.exists():
        sys.exit(f"no draft {p.relative_to(REPO)}")
    return p, json.loads(p.read_text(encoding="utf-8"))


def save_json(p, d):
    p.write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def verdicts(sid, draft):
    res = json.loads((VERIFY / f"{sid}.json").read_text(encoding="utf-8")).get("items", {}) if (VERIFY / f"{sid}.json").exists() else {}
    ok, bad = [], []
    for it in draft["items"]:
        r = res.get(it["id"]) or {}
        (ok if r.get("verdict") == "OK" and r.get("hash") == item_hash(it) else bad).append(
            (it["id"], r.get("verdict") or "none", "current" if r.get("hash") == item_hash(it) else "stale"))
    return ok, bad


def set_plan(sid, stage, extra=None):
    if not PLAN.exists():
        return
    raw = PLAN.read_text(encoding="utf-8")
    plan = json.loads(raw)
    for r in plan.get("lane_a_restructure") or []:
        if r.get("section") == sid:
            r.update({"stage": stage, "owner": {"certified": "claude", "applied": None}.get(stage, r.get("owner")), **(extra or {})})
    PLAN.write_text(json.dumps(plan, indent=2 if raw.startswith('{\n  "') else 1, ensure_ascii=False) + ("\n" if raw.endswith("\n") else ""), encoding="utf-8")


def cmd_status(a):
    for p in sorted(DRAFTS.glob("*.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        ok, bad = verdicts(d["section"], d)
        print(f"{d['section']:<6} {d['status']:<11} {len(d['items']):>3} items  worker OK {len(ok):>3}  not yet {len(bad):>3}")


def cmd_certify(a):
    p, d = load_draft(a.section)
    if d["status"] not in ("agent_done", "verified"):
        sys.exit(f"{a.section} is {d['status']}; only an agent_done or verified draft can be certified")
    ok, bad = verdicts(a.section, d)
    accept = {x.strip() for x in (a.accept or "").split(",") if x.strip()}
    if accept and not a.reason:
        sys.exit("--accept needs --reason: why the worker's flag is wrong, checked against the page image")
    stale = [b for b in bad if b[2] == "stale" or b[1] == "none"]
    if stale:
        sys.exit(f"{a.section}: {len(stale)} items have no verdict on their current text yet (the worker has not re-checked them): {stale[:8]}")
    unknown = accept - {b[0] for b in bad}
    if unknown:
        sys.exit(f"{a.section}: --accept names items the worker did not flag: {sorted(unknown)}")
    left = [b for b in bad if b[0] not in accept]
    if left:
        sys.exit(f"{a.section}: {len(left)} items are flagged by the worker; fix them, or after checking the page image "
                 f"pass --accept {','.join(b[0] for b in left)} --reason \"...\": {left[:8]}")
    for it in d["items"]:
        left = [t for t in it.get("todo") or [] if t.get("op") not in ("verify", "certify")]
        moved = [t for t in it.get("todo") or [] if t.get("op") in ("verify", "certify")]
        for t in moved:
            t.update({"by": "worker" if t.get("op") == "verify" else a.by, "at": now()})
        it["todo"], it["done"] = left, (it.get("done") or []) + moved
    d["status"] = "certified"
    d.setdefault("history", []).append({"status": "certified", "by": a.by, "at": now(), "checked_against": a.checked, "note": a.note,
                                        **({"accepted_over_worker_flag": sorted(accept), "accept_reason": a.reason} if accept else {})})
    save_json(p, d)
    set_plan(a.section, "certified")
    print(f"{a.section}: certified ({len(ok)} items OK from the worker on their current text"
          + (f"; {len(accept)} flags overruled after checking the page image: {sorted(accept)}" if accept else "") + ")")


def cmd_apply(a):
    p, d = load_draft(a.section)
    if d["status"] != "certified":
        sys.exit(f"{a.section} is {d['status']}; only a certified draft can be applied")
    book = sandbox.load_book()
    sec = sandbox.sections(book).get(a.section)
    if sec is None:
        sys.exit(f"no section {a.section} in book_data.json")
    if restructure_drafts.section_hash(sec) != d["base_hash"]:
        sys.exit(f"{a.section} changed in book_data.json since the draft was built; rebuild or merge by hand")
    left = [(it["id"], t.get("op")) for it in d["items"] for t in it.get("todo") or []]
    if left:
        sys.exit(f"{a.section}: tasks still open: {left[:8]}")
    new = [{"es": it["es"], "en": it["en"], "pg": it["pg"], "k": it["k"]} for it in d["items"]]
    print(f"{a.section}: {len(sec.get('seq') or [])} items in book_data.json -> {len(new)} repaired items")
    if a.dry_run:
        return
    sec["seq"] = new
    sandbox.save_book(book)
    d["status"] = "applied"
    d["applied_hash"] = restructure_drafts.section_hash(sec)
    d.setdefault("history", []).append({"status": "applied", "by": a.by, "at": now()})
    save_json(p, d)
    set_plan(a.section, "applied")
    subprocess.run([sys.executable, str(REPO / "tools" / "scan_recertify.py"), str(sandbox.BOOK), "--summary"])


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("status")
    c = sub.add_parser("certify"); c.add_argument("section"); c.add_argument("--by", required=True)
    c.add_argument("--checked", required=True); c.add_argument("--note", default="")
    c.add_argument("--accept", default="", help="comma-separated item ids whose worker FLAG you overrule after checking the page image")
    c.add_argument("--reason", default="", help="required with --accept: why each flag is wrong")
    c = sub.add_parser("apply"); c.add_argument("section"); c.add_argument("--by", default="claude")
    c.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    {"status": cmd_status, "certify": cmd_certify, "apply": cmd_apply}[a.cmd](a)


if __name__ == "__main__":
    main()
