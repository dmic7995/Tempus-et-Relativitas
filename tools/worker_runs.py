#!/usr/bin/env python3
"""Archive the triage worker's runs: a finished run moves from data/recertification/runs/ (live)
to data/recertification/archive/runs/ (finished), one folder each.

  python3 tools/worker_runs.py list
  python3 tools/worker_runs.py archive ID [--legacy] [--title "..."]

A run folder holds:
  run.json        the run's items in order, counts, start and finish (the worker keeps it live)
  chunks/         its staging chunks
  state.json      the verdicts of the run's items at archive time
  progress.json   worker_progress.json at archive time
  plan.json       worker_plan.json at archive time (legacy runs)
  control.json    worker_control.json at archive time
  rate_log.jsonl  the rate-log lines the run produced
  summary.json    counts, timing and the flagged items, for the status board and for the record
  code/           the worker code that produced the run (copied at archive time; --code-from to choose)

The archive (data/recertification/archive/) has two categories, described in its README.md:
  runs/  finished runs, as above        code/  retired code, each with a README on what it did

--legacy archives the first, pre-run triage pass (the 584-item queue of 3-5 December 2026):
its state is the whole of triage_state.json, its chunks are the loose ones in
data/staging/raw/TRIAGE/ (moved, not copied), and its rate-log lines are those without a run id.
Nothing is deleted: triage_state.json and rate_log.jsonl stay in place, so the worker resumes as before.
"""
import argparse
import datetime
import json
import shutil
import statistics
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
RECERT = REPO / "data" / "recertification"
RUNS = RECERT / "runs"
ARCHIVE = RECERT / "archive"
ARUNS = ARCHIVE / "runs"
RAW = REPO / "data" / "staging" / "raw" / "TRIAGE"


def now():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def load(p, default=None):
    try:
        return json.loads(Path(p).read_text(encoding="utf-8"))
    except Exception:
        return default


def save(p, obj):
    Path(p).write_text(json.dumps(obj, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")


def summarize(run_id, title, state_items, log_lines, kind):
    recs = list(state_items.values())
    counts = {}
    for r in recs:
        counts[r.get("verdict")] = counts.get(r.get("verdict"), 0) + 1
    asked = [l for l in log_lines if (l.get("timing") or {}).get("wall_s")]
    seen, dup = set(), []
    for l in sorted(asked, key=lambda l: l.get("at_original") or l.get("at") or ""):
        k = (l.get("item") or {}).get("key")
        if k in seen:
            dup.append(l)
        else:
            seen.add(k)
    dup_hours = round(sum(l["timing"]["wall_s"] for l in dup) / 3600, 2)
    spt = [l["timing"]["s_per_est_token"] for l in asked if l["timing"].get("s_per_est_token")]
    secs = [l["timing"]["wall_s"] for l in asked]
    times = sorted(r.get("at") for r in recs if r.get("at"))
    by_sec = {}
    for r in recs:
        b = by_sec.setdefault(r.get("section", "?"), {})
        b[r.get("verdict")] = b.get(r.get("verdict"), 0) + 1
    return {
        "id": run_id, "title": title, "kind": kind, "archived_at": now(),
        "items": len(recs), "counts": counts,
        "started_at": times[0] if times else None, "finished_at": times[-1] if times else None,
        "model_calls": len(asked), "model_hours": round(sum(secs) / 3600, 2) if secs else 0,
        "repeat_calls": len(dup), "repeat_hours": dup_hours,
        "note": "repeat calls: an item asked again (a second worker running at once, or its text changed)" if dup else "",
        "median_s_per_item": round(statistics.median(secs), 1) if secs else None,
        "median_s_per_token": round(statistics.median(spt), 4) if spt else None,
        "models": sorted({r.get("model") for r in recs if r.get("model")}),
        "by_section": by_sec,
        "set_aside": [{"key": r["key"], "pg": r.get("pg"), "verdict": r["verdict"], "reason": r.get("reason"),
                       "previous": (r.get("previous") or {}).get("verdict")}
                      for r in recs if r.get("verdict") in ("FLAG", "LONG", "UNPARSED")],
    }


def read_log():
    p = RECERT / "rate_log.jsonl"
    out = []
    if p.exists():
        for line in p.read_text(encoding="utf-8").splitlines():
            try:
                out.append(json.loads(line))
            except Exception:
                pass
    return out


def cmd_archive(a):
    d = ARUNS / a.id if (ARUNS / a.id).exists() else RUNS / a.id
    d.mkdir(parents=True, exist_ok=True)
    state = load(RECERT / "triage_state.json", {})
    state = state.get("items", state)
    log = read_log()
    if a.legacy:
        items = state
        lines = [l for l in log if not l.get("run")]
        moved = 0
        if RAW.exists():
            (d / "chunks").mkdir(exist_ok=True)
            for c in sorted(RAW.glob("chunk-*.json")):
                shutil.move(str(c), str(d / "chunks" / c.name))
                moved += 1
        run = load(d / "run.json", {}) or {"id": a.id, "kind": "triage", "keys": list(items),
                                          "total": len(items), "done": len(items)}
        for src, dst in (("worker_plan.json", "plan.json"),):
            if (RECERT / src).exists():
                shutil.copy2(RECERT / src, d / dst)
        print(f"moved {moved} chunks from data/staging/raw/TRIAGE/")
        kind = "triage"
    else:
        run = load(d / "run.json")
        if not run:
            sys.exit(f"no run.json in {d}: is {a.id} a run the worker kept?")
        items = {k: state[k] for k in run.get("keys", []) if k in state}
        lines = [l for l in log if l.get("run") == a.id]
        kind = run.get("kind", "recheck")
    for src, dst in (("worker_progress.json", "progress.json"), ("worker_control.json", "control.json")):
        if (RECERT / src).exists():
            shutil.copy2(RECERT / src, d / dst)
    save(d / "state.json", items)
    (d / "rate_log.jsonl").write_text("".join(json.dumps(l, ensure_ascii=False) + "\n" for l in lines), encoding="utf-8")
    run.setdefault("finished_at", now())
    run["archived_at"] = now()
    save(d / "run.json", run)
    summary = summarize(a.id, a.title or run.get("title") or a.id, items, lines, kind)
    code = Path(a.code_from) if a.code_from else REPO / "tools" / "coli_background_worker.py"
    if code.exists() and not (d / "code").exists():
        (d / "code").mkdir()
        shutil.copy2(code, d / "code" / "coli_background_worker.py")
        summary["code"] = f"code/coli_background_worker.py (copied from {code.name} at archive time)"
    save(d / "summary.json", summary)
    if d.parent != ARUNS:
        ARUNS.mkdir(parents=True, exist_ok=True)
        dest = ARUNS / a.id
        shutil.move(str(d), str(dest))
        d = dest
    print(f"archived {a.id}: {summary['items']} items {summary['counts']}, {summary['model_hours']} model hours -> {d.relative_to(REPO)}")
    if kind == "recheck":
        print("The worker will not reopen this run. Clear \"recheck\" and \"recheck_tag\" in worker_control.json before the next task.")


def cmd_list(a):
    dirs = (sorted(RUNS.glob("*/")) if RUNS.exists() else []) + (sorted(ARUNS.glob("*/")) if ARUNS.exists() else [])
    for d in dirs:
        s = load(d / "summary.json") or {}
        r = load(d / "run.json") or {}
        state = "archived" if s else ("finished" if r.get("finished_at") else "running")
        print(f"{d.name:<34} {state:<9} {r.get('done', s.get('items', '?'))}/{r.get('total', s.get('items', '?'))} {s.get('counts') or r.get('counts') or ''}")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("archive")
    p.add_argument("id"); p.add_argument("--legacy", action="store_true"); p.add_argument("--title")
    p.add_argument("--code-from", help="worker file that produced the run (default: tools/coli_background_worker.py)")
    sub.add_parser("list")
    a = ap.parse_args()
    {"archive": cmd_archive, "list": cmd_list}[a.cmd](a)


if __name__ == "__main__":
    main()
