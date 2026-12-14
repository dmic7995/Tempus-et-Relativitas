#!/usr/bin/env python3
"""Local colibri triage worker for the Urbano edition (L0, read-only).

Asks the model one short question per paragraph -- does the English follow the Spanish
completely and faithfully? -- and records the answer (OK / FLAG: reason / LONG / UNPARSED).
Answers are a handful of tokens, so even a slow CPU model gets through many items a day.

What it never does: write data/book_data.json, start or kill a model server, or change git (it only fetches the recertify/* branches to read finished drafts).
Corrections to flagged items go through the translation sandbox (tools/sandbox.py,
data/sandbox/README.md): proposed, checked by Claude, then applied in a pull request.

Which segments: the worker builds its queue from the repository's own records each loop
(worker_plan.json shows it):
  - only sections whose structure is sound in scan_report.json (state "minor" or "clean");
    "restructure" sections are left until their U-phase rebuilds them from the scan;
  - the minor sections of U16 first, then the clean sections, in book order;
  - not a section in the scope of a ledger phase someone has claimed (urbano_phases.json
    claimed_by), and not an item marked claimed_by "claude-cloud";
  - an item is triaged again if its Spanish or English has changed since its verdict.
  worker_control.json may set "sections": [...] to override the order, or "skip_sections".
  Re-check: "recheck": ["LONG", "FLAG"] with a "recheck_tag" (any new string) sends every item whose
  verdict is in the list back through the model once, before the rest of the queue; the earlier
  verdict is kept under "previous". A LONG item is re-asked if it now fits under max_prompt_tokens.
  A re-check is a run ("run_title" names it): it keeps data/recertification/runs/<recheck_tag>/run.json (its items in
  order, counts, start and finish) and writes its chunks to runs/<recheck_tag>/chunks/.
  tools/worker_runs.py archives a finished run (state, progress, rate-log slice, summary).

Files (under data/recertification/ unless stated):
  worker_control.json   {"paused": false, "emit_every_n": 25, "max_prompt_tokens": 1800, "model": "",
                         "reply": "word" (OK/FLAG only, fastest) or "reason" (adds a short reason)}
  worker_progress.json  live progress: cursor, rolling seconds per item, counts
  triage_state.json     every verdict so far (the worker resumes from it)
  data/staging/raw/TRIAGE/chunk-NNN.json   handoff chunks, as parallel_handoff.py emit writes them

Run:  python3 tools/coli_background_worker.py            (loops; pause via worker_control.json)
      python3 tools/coli_background_worker.py --once     (one item, for testing)
Server: start the model with colibri first (it serves an OpenAI API on 127.0.0.1:8000).
"""
import argparse
import hashlib
import http.client
import json
import os
import re
import signal
import socket
import sys
import threading
import time
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import rate_log  # noqa: E402  (one JSON line per model call: data/recertification/rate_log.jsonl)
import translation_checks  # noqa: E402  (checks that need no model: note calls, numbers, length)

REPO = Path(__file__).resolve().parent.parent
BOOK = REPO / "data" / "book_data.json"
RECERT = REPO / "data" / "recertification"
CONTROL = RECERT / "worker_control.json"
PROGRESS = RECERT / "worker_progress.json"
STATE = RECERT / "triage_state.json"
PLAN = RECERT / "worker_plan.json"
SCAN = RECERT / "scan_report.json"
LEDGER = REPO / "data" / "urbano_phases.json"
RAW = REPO / "data" / "staging" / "raw" / "TRIAGE"
RUNS = RECERT / "runs"          # one folder per run: run.json, chunks/, summary.json when archived
API = os.environ.get("COLI_API", "http://127.0.0.1:8000")
UI = os.environ.get("COLI_UI", "http://127.0.0.1:8790")
COLI_SETUP = Path.home() / "Library" / "Application Support" / "colibri" / "setup.json"

# Each output token costs a full pass through the model (about 19 s on the Mac's CPU, measured
# 2026-12-03), so the default asks for one word; "reply": "reason" adds a short reason.
SYSTEM_WORD = (
    "You check one paragraph of an English translation of a Spanish book (Urbano, 1926, "
    "'Einstein y Santo Tomas'). Answer with one word only: OK or FLAG. Say FLAG if the English leaves "
    "out or adds a sentence or clause, stops mid-sentence, drops or changes a footnote number [n], or "
    "renders a philosophical, theological or scientific term wrongly."
)
SYSTEM = (
    "You check one paragraph of an English translation of a Spanish book (Urbano, 1926, "
    "'Einstein y Santo Tomas'). Answer with exactly one line: OK, or FLAG: followed by a reason "
    "of at most twelve words. FLAG if the English leaves out or adds a sentence or clause, stops "
    "mid-sentence, drops or changes a footnote number [n], or renders a philosophical, theological "
    "or scientific term wrongly. Do not rewrite the text."
)
DEFAULT_CONTROL = {"paused": False, "emit_every_n": 25, "max_prompt_tokens": 1800, "model": "", "reply": "word"}
SUP = re.compile(r"<sup[^>]*>\s*(\d+)\s*</sup>")
TAG = re.compile(r"<[^>]+>")


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


class WorkerPaused(Exception):
    pass


class WorkerStopped(Exception):
    pass


_wake_event = threading.Event()
_stop_requested = threading.Event()
_active_conn_lock = threading.Lock()
_active_conn = None


def is_paused():
    return bool(load(CONTROL, {}).get("paused"))


def _abort_active_conn():
    with _active_conn_lock:
        conn = _active_conn
    if conn is not None:
        try:
            if conn.sock is not None:
                conn.sock.shutdown(socket.SHUT_RDWR)
        except Exception:
            pass
        try:
            conn.close()
        except Exception:
            pass


def _handle_sigusr1(_signum, _frame):
    _wake_event.set()


def _handle_sigterm(_signum, _frame):
    _stop_requested.set()
    _wake_event.set()


def _control_watcher():
    last_mtime = None
    while not _stop_requested.is_set():
        _wake_event.wait(0.25)
        try:
            mtime = CONTROL.stat().st_mtime_ns
        except OSError:
            mtime = None
        if mtime != last_mtime or _wake_event.is_set() or _stop_requested.is_set():
            last_mtime = mtime
            if _stop_requested.is_set() or is_paused():
                _abort_active_conn()
        _wake_event.clear()


def interruptible_sleep(seconds, break_when_paused=True):
    deadline = time.monotonic() + seconds
    while not _stop_requested.is_set():
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            break
        _wake_event.wait(min(0.25, remaining))
        _wake_event.clear()
        cur_paused = is_paused()
        if break_when_paused and cur_paused:
            break
        if not break_when_paused and not cur_paused:
            break


def load(path, default):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except Exception:
        return default


def save(path, data):
    """Write JSON atomically, so a reader never sees half a file."""
    path = Path(path)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    os.replace(tmp, path)


def items(book):
    """(book-order index, key, section, seq index, item) for every paragraph and note."""
    sections = []
    intro = book.get("intro") or {}
    sections.append((intro.get("id") or "INTRO", intro))
    for cap in book.get("caps") or []:
        for art in cap.get("arts") or []:
            sections.append((art.get("id"), art))
    ap = book.get("apendice") or {}
    if ap.get("seq"):
        sections.append((ap.get("id") or "AP", ap))
    for art in ap.get("arts") or []:
        sections.append((art.get("id"), art))
    n = 0
    for sid, sec in sections:
        for i, it in enumerate(sec.get("seq") or []):
            if isinstance(it, dict):
                n += 1
                yield n, f"{sid}:{i}", sid, i, it


def text_hash(it):
    return hashlib.sha1(((it.get("es") or "") + "\x00" + (it.get("en") or "")).encode("utf-8")).hexdigest()[:12]


def build_plan(book, ctl):
    """The ordered segments to triage, from scan_report.json and the ledger."""
    scan = {a["id"]: a for a in (load(SCAN, {}).get("articles") or [])}
    ledger = load(LEDGER, {}).get("phases") or []
    claimed, phase_of = {}, {}
    for ph in ledger:
        book_scope = (ph.get("scope") or {}).get("book") or []
        for sid in book_scope:
            phase_of.setdefault(sid, ph.get("phase"))
            if ph.get("claimed_by") and ph.get("status") != "Done":
                claimed[sid] = f'{ph.get("phase")} claimed by {ph.get("claimed_by")}'
    order = [sid for sid, *_ in dict.fromkeys((sid,) for _, _, sid, _, _ in items(book))]
    u16 = next(((ph.get("scope") or {}).get("book") or [] for ph in ledger if ph.get("phase") == "U16"), [])
    skip = set(ctl.get("skip_sections") or [])
    segs = []
    for sid in order:
        st = (scan.get(sid) or {}).get("state")
        why = ("skipped in worker_control.json" if sid in skip else claimed.get(sid) or
               (f"restructure first ({phase_of.get(sid, 'its phase')})" if st == "restructure" else
                None if st in ("minor", "clean") else "no scan grade"))
        segs.append({"section": sid, "state": st, "phase": phase_of.get(sid) or ("U16" if sid in u16 else ""),
                     "eligible": why is None, "why_not": why or ""})
    rank = {sid: i for i, sid in enumerate(ctl.get("sections") or [])}
    elig = [g for g in segs if g["eligible"]]
    elig.sort(key=lambda g: (0, rank[g["section"]]) if g["section"] in rank else
              (1, 0 if g["state"] == "minor" else 1, order.index(g["section"])))
    for n, g in enumerate(elig):
        g["order"] = n + 1
    return elig, [g for g in segs if not g["eligible"]]


def plain(t):
    return TAG.sub("", SUP.sub(r"[\1]", t or "")).strip()


def server_model(wanted):
    with urllib.request.urlopen(API + "/v1/models", timeout=15) as r:
        ids = [m.get("id") for m in json.loads(r.read().decode()).get("data", []) if m.get("id")]
    if not ids:
        raise RuntimeError("no model loaded")
    if wanted:
        for i in ids:
            if wanted.lower() in i.lower():
                return i
        raise RuntimeError(f"model '{wanted}' not loaded (server has {ids})")
    return ids[0]


def ask(model, es, en, reply="word", est_tokens=0):
    global _active_conn
    if _stop_requested.is_set():
        raise WorkerStopped()
    if is_paused():
        raise WorkerPaused()
    body = json.dumps({
        "model": model,
        "messages": [{"role": "system", "content": SYSTEM if reply == "reason" else SYSTEM_WORD},
                     {"role": "user", "content": f"SPANISH:\n{es}\n\nENGLISH:\n{en}"}],
        "max_tokens": 24 if reply == "reason" else 3,
        "temperature": 0,
    }).encode()
    parsed = urllib.parse.urlparse(API)
    timeout = max(1800, int(est_tokens * 1.2))
    conn_cls = http.client.HTTPSConnection if parsed.scheme == "https" else http.client.HTTPConnection
    port = parsed.port or (443 if parsed.scheme == "https" else 80)
    conn = conn_cls(parsed.hostname, port, timeout=timeout)
    with _active_conn_lock:
        _active_conn = conn
    try:
        base_path = parsed.path.rstrip("/")
        conn.request("POST", base_path + "/v1/chat/completions", body=body, headers={"Content-Type": "application/json"})
        resp = conn.getresponse()
        raw = resp.read().decode()
        if resp.status >= 400:
            raise urllib.error.HTTPError(API + "/v1/chat/completions", resp.status, resp.reason, resp.headers, None)
        data = json.loads(raw)
        return data["choices"][0]["message"]["content"].strip(), data.get("usage") or {}
    except Exception:
        if _stop_requested.is_set():
            raise WorkerStopped()
        if is_paused():
            raise WorkerPaused()
        raise
    finally:
        with _active_conn_lock:
            if _active_conn is conn:
                _active_conn = None
        try:
            conn.close()
        except Exception:
            pass


def run_config(model, ctl, reply):
    """What this observation ran under, for grouping rates by configuration."""
    setup = load(COLI_SETUP, {}).get("setup") or load(COLI_SETUP, {})
    return {"model": model, "weights": ((setup.get("model") or {}).get("id") if isinstance(setup.get("model"), dict) else setup.get("model")),
            "backend": setup.get("backend"), "engine": os.path.basename(str(setup.get("engine") or "")),
            "reply": reply, "max_tokens": 24 if reply == "reason" else 3, "max_prompt_tokens": ctl.get("max_prompt_tokens"),
            "temperature": 0, "host": os.uname().nodename if hasattr(os, "uname") else "", "cpus": os.cpu_count(),
            "prefix_block": int((setup.get("env") or {}).get("COLI_PREFIX_STORE_BLOCK") or 256),
            "code_checks": bool(ctl.get("code_checks", True))}


SERVE_LOG = COLI_SETUP.parent / "logs" / "serve.log"
_PREFIX = re.compile(r"\[PREFIX\] (\d+) of (\d+) prompt tokens from the store")


def prefix_hit(usage):
    """How many of this call's prompt tokens the server took from its prompt store (COLI_PREFIX_LOG=1)."""
    try:
        with open(SERVE_LOG, "rb") as f:
            f.seek(0, 2); f.seek(max(0, f.tell() - 8192))
            hits = _PREFIX.findall(f.read().decode("utf-8", "replace"))
    except Exception:
        return None
    if not hits:
        return None
    got, of = map(int, hits[-1])
    if (usage or {}).get("prompt_tokens") not in (None, of):
        return None                       # the last line was for another call
    return {"from_store": got, "prompt_tokens": of}


def server_turn():
    for url in (API + "/profile", UI + "/web/status"):
        try:
            with urllib.request.urlopen(url, timeout=3) as r:
                found = rate_log.find_last_turn(json.loads(r.read().decode()))
                if found:
                    return found
        except Exception:
            continue
    return None


def backfill_rates(book, state):
    """Seed the rate log from verdicts made before it existed (timings only, no server data)."""
    if rate_log.LOG.exists() or not state:
        return
    phrases = rate_log.load_phrases()
    meta = {key: (sid, i, it) for _, key, sid, i, it in items(book)}
    for key, rec in sorted(state.items(), key=lambda kv: kv[1].get("at", "")):
        if key not in meta or not rec.get("sec"):
            continue
        sid, i, it = meta[key]
        es, en = plain(it.get("es")), plain(it.get("en"))
        est = (len(es) + len(en)) / 3.5 + 150
        text, tags = rate_log.features(es, en, est, phrases)
        cfg = {"model": rec.get("model"), "reply": "word", "note": "backfilled"}
        rate_log.append({"source": "backfill", "task": "triage", "config": cfg, "config_id": rate_log.config_id(cfg),
                         "item": {"key": key, "section": sid, "seq": i, "kind": it.get("k"), "pg": it.get("pg")},
                         "text": text, "tags": tags, "result": {"verdict": rec.get("verdict")},
                         "timing": {"wall_s": rec["sec"], "s_per_est_token": round(rec["sec"] / est, 4)},
                         "at_original": rec.get("at")})


def verdict(reply):
    line = (reply or "").strip().splitlines()[0].strip() if (reply or "").strip() else ""
    up = line.upper().lstrip("*# ")
    if up.startswith("OK"):
        return "OK", ""
    if up.startswith("FLAG"):
        return "FLAG", line.split(":", 1)[1].strip()[:160] if ":" in line else ""
    return "UNPARSED", line[:160]


def emit(pending, model, run_id=""):
    """Write a staging chunk (no git: Claude/Gemini commit it); a run's chunks go in its own folder."""
    out = RUNS / run_id / "chunks" if run_id else RAW
    out.mkdir(parents=True, exist_ok=True)
    nums = [int(m.group(1)) for p in out.glob("chunk-*.json") for m in [re.match(r"chunk-(\d+)", p.stem)] if m]
    chunk = out / f"chunk-{(max(nums) if nums else 0) + 1:03d}.json"
    envelope = {"batch_id": run_id or "TRIAGE", "chunk": chunk.stem, "source": f"{pending[0]['key']}..{pending[-1]['key']}",
                "collected_by": f"coli:{model}", "collected_at": now(),
                "data": {"kind": "triage", "writes_book_data": False, "items": pending}}
    chunk.write_text(json.dumps(envelope, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    return chunk


# ---- verifying repaired drafts of the restructure sections (tools/restructure_drafts.py) ----------
# Gemini (agy) works in its own folder and sets a draft's status to "agent_done"; the worker reads the
# draft there (never writes it) and keeps its verdicts in data/sandbox/restructure/verify/<SECTION>.json.
VERIFY = REPO / "data" / "sandbox" / "restructure" / "verify"


def verify_dir(ctl):
    """Where this run's draft verdicts go. A second model is given its own folder (worker_control.json
    "verify_dir", e.g. data/sandbox/restructure/verify_qwen36) so its verdicts never mix with the first's."""
    d = ctl.get("verify_dir")
    return (REPO / d) if d else VERIFY


BRANCH_DRAFTS = REPO / "data" / "sandbox" / "restructure" / "from_branches"
_branch_sync = {"at": 0.0}


def sync_branch_drafts(ctl):
    """Copy each finished draft from the recertify/* branches on GitHub into from_branches/.

    agy starts every section on a fresh branch from main, so a finished draft lives only on its
    branch: its own folder falls back to the unfinished copy as soon as it moves on. Reading the
    branches lets the worker verify a draft before anything is merged. Read-only: it fetches and
    runs git show; it never checks out, merges or pushes. At most once every
    branch_sync_minutes (default 10); if git or the network fails, the last copies stay."""
    every = 60 * float(ctl.get("branch_sync_minutes", 10))
    if time.time() - _branch_sync["at"] < every:
        return
    _branch_sync["at"] = time.time()
    import subprocess
    env = {**os.environ, "GIT_TERMINAL_PROMPT": "0"}

    def git(*a, timeout=60):
        return subprocess.run(["git", "-C", str(REPO), *a], capture_output=True, text=True,
                              timeout=timeout, env=env)
    try:
        git("fetch", "-q", "origin", "+refs/heads/recertify/*:refs/remotes/origin/recertify/*", timeout=120)
        refs = git("for-each-ref", "--sort=committerdate", "--format=%(refname:short)", "refs/remotes/origin/recertify/").stdout.split()
    except Exception as e:  # noqa: BLE001
        print(f"[drafts] branch sync skipped: {e}", flush=True)
        return
    BRANCH_DRAFTS.mkdir(parents=True, exist_ok=True)
    for ref in refs:
        try:
            if git("merge-base", "--is-ancestor", ref, "origin/main").returncode == 0:
                continue                     # merged: main has this draft (and any later review of it)
            names = git("ls-tree", "--name-only", ref, "data/sandbox/restructure/").stdout.split()
        except Exception:  # noqa: BLE001
            continue
        for name in names:
            if not name.endswith(".json"):
                continue
            try:
                draft = json.loads(git("show", f"{ref}:{name}").stdout)
            except Exception:  # noqa: BLE001
                continue
            if draft.get("status") != "agent_done" or not draft.get("section"):
                continue
            if not ref.endswith("-" + draft["section"]):
                continue                     # a branch carries other sections' drafts from main: take only its own
            draft["_from_branch"] = ref
            out = BRANCH_DRAFTS / f"{draft['section']}.json"
            if load(out, {}) != draft:
                out.write_text(json.dumps(draft, indent=1, ensure_ascii=False))
                print(f"[drafts] {draft['section']} finished on {ref}", flush=True)


def draft_dirs(ctl):
    return [Path(os.path.expanduser(d)) if os.path.isabs(os.path.expanduser(d)) else REPO / d
            for d in (ctl.get("verify_drafts") or ["data/sandbox/restructure/from_branches",
                                                    "~/Tempus-gemini/data/sandbox/restructure",
                                                    "data/sandbox/restructure"])]


def draft_hash(item):
    return hashlib.sha256(((item.get("es") or "") + "\x00" + (item.get("en") or "")).encode()).hexdigest()[:16]


def draft_next(ctl):
    """The first item of a finished draft (agent_done) that has a verify task and no verdict for its current text."""
    if ctl.get("branch_drafts", True):
        sync_branch_drafts(ctl)
    # The same section can be in several places (its branch, agy's folder, main). Use the copy whose last
    # history entry is newest, so a later edit (for example a review merged into main) wins over the branch.
    best = {}
    for d in draft_dirs(ctl):
        for f in sorted(d.glob("*.json")) if d.exists() else []:
            draft = load(f, {})
            sid = draft.get("section")
            if not sid or draft.get("status") != "agent_done":
                continue
            stamp = max([h.get("at") or "" for h in draft.get("history") or []] or [""])
            if sid not in best or stamp > best[sid][0]:
                best[sid] = (stamp, f, draft)
    only = set(ctl.get("verify_sections") or [])       # optional: limit a run to these sections
    for sid in sorted(best):
        if only and sid not in only:
            continue
        _, f, draft = best[sid]
        res = load(verify_dir(ctl) / f"{sid}.json", {}).get("items", {})
        for it in draft.get("items") or []:
            if any(t.get("op") == "verify" for t in it.get("todo") or []) and (res.get(it["id"]) or {}).get("hash") != draft_hash(it):
                return {"file": str(f), "section": sid, "item": it}
    return None


def verify_draft_item(dv, ctl, base):
    sid, it = dv["section"], dv["item"]
    es, en = plain(it.get("es")), plain(it.get("en"))
    est = (len(es) + len(en)) / 3.5 + 150
    key = f"{sid}/{it['id']}"
    by, reply, usage, el, model = "model", "", {}, 0.0, ""
    cf = translation_checks.code_flags(it.get("es"), it.get("en"))
    if cf:
        v, reason, by = "FLAG", "code: " + cf, "code"
    elif translation_checks.code_only(it, ctl):
        v, reason, by = "OK", "code checks (no model needed)", "code"
    elif est > ctl["max_prompt_tokens"]:
        v, reason = "LONG", f"~{int(est)} tokens, over the local limit: Claude reads it"
    else:
        try:
            model = server_model(ctl.get("model") or "")
        except Exception as e:
            save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "waiting_for_server", "asking_id": None, "asking_draft": None, "error": str(e)[:200], "pid": os.getpid()})
            interruptible_sleep(60)
            return
        prev = {k: val for k, val in load(PROGRESS, {}).items() if k != "error"}
        save(PROGRESS, {**prev, **base, "status": "asking", "asking_id": None, "asking_draft": key,
                        "asking_since": now(), "active_model": model, "pid": os.getpid()})
        t0 = time.time()
        try:
            reply, usage = ask(model, es, en, ctl.get("reply") or "word", est)
        except WorkerPaused:
            save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "paused", "asking_id": None, "asking_draft": None, "updated_at": now()})
            return
        except WorkerStopped:
            raise
        except Exception as e:
            save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "error", "error": str(e)[:200], "pid": os.getpid()})
            interruptible_sleep(60)
            return
        el = round(time.time() - t0, 1)
        v, reason = verdict(reply)
        text, tags = rate_log.features(es, en, est)
        cfg = run_config(model, ctl, ctl.get("reply") or "word")
        rate_log.append({"source": "worker", "task": "verify-draft", "run": "", "config": cfg, "config_id": rate_log.config_id(cfg),
                         "item": {"key": key, "section": sid, "seq": it["id"], "kind": it.get("k"), "pg": it.get("pg")},
                         "text": text, "tags": tags, "result": {"verdict": v, "reply_chars": len(reply)},
                         "timing": {"wall_s": el, "s_per_est_token": round(el / max(1.0, est), 4)},
                         "usage": usage, "server": server_turn(), "prefix": prefix_hit(usage),
                         "load": round(os.getloadavg()[0], 2) if hasattr(os, "getloadavg") else None})
    vd = verify_dir(ctl)
    vd.mkdir(parents=True, exist_ok=True)
    rf = vd / f"{sid}.json"
    res = load(rf, {}) or {"section": sid, "draft": dv["file"], "items": {}}
    rec = {"verdict": v, "reason": reason, "by": by, "reply": reply[:200], "sec": el,
           "hash": draft_hash(it), "pg": it.get("pg"), "at": now()}
    if model:
        rec["model"] = model
    res["items"][it["id"]] = rec
    res["updated_at"] = now()
    save(rf, res)
    prev = {k: val for k, val in load(PROGRESS, {}).items() if k != "error"}
    prog = {**prev, **base, "status": "running", "asking_id": None, "asking_draft": None,
            "last_draft": key, "last_draft_verdict": v, "pid": os.getpid()}
    if model:
        prog["active_model"] = model
        prog["last_elapsed_sec"] = el
    save(PROGRESS, prog)
    print(f"[{now()}] [draft] {key} {v} {reason} [{el}s]", flush=True)


LOCK = RECERT / "worker.lock"


def single_instance():
    """Hold an exclusive lock for the life of the process: a second worker would ask the model the
    same questions at the same time (on 4 December 2026 three ran at once for 19 hours)."""
    import fcntl
    f = open(LOCK, "a+")
    try:
        fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.seek(0)
        sys.exit(f"Another worker is already running (pid {f.read().strip() or '?'}); stop it first: pkill -f coli_background_worker")
    f.seek(0); f.truncate(); f.write(str(os.getpid())); f.flush()
    return f


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--once", action="store_true", help="triage one item and stop")
    args = ap.parse_args()
    _lock = single_instance()
    signal.signal(signal.SIGUSR1, _handle_sigusr1)
    signal.signal(signal.SIGTERM, _handle_sigterm)
    signal.signal(signal.SIGINT, _handle_sigterm)
    threading.Thread(target=_control_watcher, daemon=True).start()
    if not CONTROL.exists():
        save(CONTROL, DEFAULT_CONTROL)
    state = load(STATE, {})
    durations, pending = [], []
    try:
        while not _stop_requested.is_set():
            ctl = {**DEFAULT_CONTROL, **load(CONTROL, {})}
            if ctl.get("paused"):
                if pending:
                    emit(pending, pending[-1]["model"], pending[-1].get("run", "")); pending = []
                save(PROGRESS, {**load(PROGRESS, {}), "status": "paused", "asking_id": None, "asking_draft": None, "updated_at": now(), "pid": os.getpid()})
                if args.once:
                    return 0
                interruptible_sleep(30, break_when_paused=False)
                continue
            book = load(BOOK, None)
            if book is None:
                interruptible_sleep(30)
                continue
            backfill_rates(book, state)
            elig, held = build_plan(book, ctl)
            by_sec = {}
            for idx, key, sid, i, it in items(book):
                by_sec.setdefault(sid, []).append((idx, key, sid, i, it))
            total = sum(len(v) for v in by_sec.values())
            todo, counts, queue, qdone = None, {}, [], 0
            re_set, re_tag, re_todo, re_left = set(ctl.get("recheck") or []), ctl.get("recheck_tag") or "", None, 0
            run_keys, run_counts = [], {}
            for g in elig:
                g["items"] = g["triaged"] = 0
                for idx, key, sid, i, it in by_sec.get(g["section"], []):
                    if not ((it.get("es") or "").strip() and (it.get("en") or "").strip()) or it.get("claimed_by") == "claude-cloud":
                        continue
                    g["items"] += 1
                    queue.append(key)
                    rec = state.get(key)
                    if rec and re_tag and rec.get("recheck_tag") == re_tag:
                        run_keys.append(key)
                        run_counts[rec["verdict"]] = run_counts.get(rec["verdict"], 0) + 1
                    if rec and re_tag and rec.get("verdict") in re_set and rec.get("recheck_tag") != re_tag:
                        run_keys.append(key)
                        re_left += 1
                        if re_todo is None:
                            re_todo = (idx, key, sid, i, it)
                    if rec and rec.get("hash") in (None, text_hash(it)):
                        g["triaged"] += 1
                        qdone += 1
                        counts[rec["verdict"]] = counts.get(rec["verdict"], 0) + 1
                    elif todo is None:
                        todo = (idx, key, sid, i, it)
            main_todo = todo
            if re_todo is not None:
                todo = re_todo
            run_id = re_tag if run_keys else ""
            if run_id and (RECERT / "archive" / "runs" / run_id).exists():
                run_id, re_todo, re_left, todo = "", None, 0, main_todo   # archived: finished, do not reopen
            if run_id:
                rf = RUNS / run_id / "run.json"
                run = load(rf, {}) or {"id": run_id, "kind": "recheck", "recheck": sorted(re_set),
                                       "started_at": now(), "control": ctl}
                if ctl.get("run_title"):
                    run["title"] = ctl["run_title"]
                run.update({"keys": run_keys, "total": len(run_keys), "done": len(run_keys) - re_left,
                            "counts": run_counts, "updated_at": now()})
                if re_left == 0 and not run.get("finished_at"):
                    run["finished_at"] = now()
                rf.parent.mkdir(parents=True, exist_ok=True)
                save(rf, run)
            save(PLAN, {"updated_at": now(), "segments": elig, "held_back": held, "queue": queue})
            base = {"total_items": total, "queue_total": len(queue), "queue_done": qdone,
                    "triaged": sum(counts.values()), "counts": counts,
                    "segments": [g["section"] for g in elig], "writes_book_data": False, "updated_at": now(),
                    "recheck_left": re_left, "recheck_tag": re_tag,
                    "run_id": run_id, "run_total": len(run_keys), "run_done": len(run_keys) - re_left}
            if todo is None:
                if pending:
                    emit(pending, pending[-1]["model"], pending[-1].get("run", "")); pending = []
                dv = draft_next(ctl)                      # repaired drafts waiting to be verified (restructure)
                if dv and not ctl.get("paused") and not is_paused():
                    verify_draft_item(dv, ctl, base)
                    if args.once:
                        return 0
                    continue
                if is_paused():
                    continue
                prev = {k: val for k, val in load(PROGRESS, {}).items() if k != "error"}
                save(PROGRESS, {**prev, **base, "status": "complete", "asking_id": None, "asking_draft": None,
                                "local_cursor_index": total, "queue_position": len(queue), "pid": os.getpid()})
                if args.once:
                    return 0
                interruptible_sleep(300)
                continue
            idx, key, sid, i, it = todo
            es, en = plain(it.get("es")), plain(it.get("en"))
            est_tokens = (len(es) + len(en)) / 3.5 + 150
            try:
                model = server_model(ctl.get("model") or "")
            except Exception as e:
                save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "waiting_for_server", "asking_id": None, "asking_draft": None, "error": str(e)[:200], "pid": os.getpid()})
                if args.once:
                    return 1
                interruptible_sleep(60)
                continue
            t0 = time.time()
            # say what we are on before the (slow) model call, so a watcher can tell working from stopped
            prev = {k: val for k, val in load(PROGRESS, {}).items() if k != "error"}
            save(PROGRESS, {**prev, **base, "status": "asking", "asking_id": key, "asking_draft": None,
                            "asking_index": idx, "asking_since": now(), "active_model": model, "pid": os.getpid()})
            by = "model"
            checks = ctl.get("code_checks", True)
            cf = translation_checks.code_flags(it.get("es"), it.get("en")) if checks else ""
            in_run = bool(run_id) and key in run_keys
            if cf:
                v, reason, reply, el, by = "FLAG", "code: " + cf, "", 0.0, "code"
            elif checks and not in_run and translation_checks.code_only(it, ctl):
                v, reason, reply, el, by = "OK", "code checks (no model needed)", "", 0.0, "code"
            elif est_tokens > ctl["max_prompt_tokens"]:
                v, reason, reply, el = "LONG", f"~{int(est_tokens)} tokens, over the local limit: cloud review", "", 0.0
            else:
                try:
                    reply, usage = ask(model, es, en, ctl.get("reply") or "word", est_tokens)
                except WorkerPaused:
                    save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "paused", "asking_id": None, "asking_draft": None, "updated_at": now()})
                    continue
                except WorkerStopped:
                    raise
                except Exception as e:
                    save(PROGRESS, {**load(PROGRESS, {}), **base, "status": "error", "error": str(e)[:200]})
                    if args.once:
                        return 1
                    interruptible_sleep(60)
                    continue
                el = round(time.time() - t0, 1)
                v, reason = verdict(reply)
                text, tags = rate_log.features(es, en, est_tokens)
                cfg = run_config(model, ctl, ctl.get("reply") or "word")
                rate_log.append({"source": "worker", "task": "recheck" if run_id else "triage", "run": run_id, "config": cfg, "config_id": rate_log.config_id(cfg),
                                 "item": {"key": key, "section": sid, "seq": i, "kind": it.get("k"), "pg": it.get("pg")},
                                 "text": text, "tags": tags, "result": {"verdict": v, "reply_chars": len(reply)},
                                 "timing": {"wall_s": el, "s_per_est_token": round(el / max(1.0, est_tokens), 4)},
                                 "usage": usage, "server": server_turn(), "prefix": prefix_hit(usage),
                                 "load": round(os.getloadavg()[0], 2) if hasattr(os, "getloadavg") else None})
                durations = (durations + [el])[-20:]
            rec = {"key": key, "section": sid, "seq": i, "pg": it.get("pg"), "verdict": v, "reason": reason, "hash": text_hash(it),
                   "reply": reply[:200], "sec": el, "model": model, "at": now(), "by": by}
            old = state.get(key)
            if old and re_tag and old.get("verdict") in re_set and old.get("recheck_tag") != re_tag:
                rec["recheck_tag"] = re_tag
                rec["run"] = re_tag
                rec["previous"] = {k: old.get(k) for k in ("verdict", "reason", "reply", "model", "at")}
            state[key] = rec
            save(STATE, state)
            counts[v] = counts.get(v, 0) + 1
            avg = round(sum(durations) / len(durations), 1) if durations else None
            save(PROGRESS, {**base, "status": "running", "triaged": sum(counts.values()), "counts": counts,
                            "queue_done": qdone + 1, "queue_position": qdone + 1,
                            "local_cursor_index": idx, "local_cursor_id": key, "active_model": model,
                            "last_elapsed_sec": el, "rolling_avg_sec_per_para": avg,
                            "est_paras_per_hour": round(3600 / avg, 1) if avg else None})
            print(f"[{now()}] {key} (#{idx}/{total}) {v} {reason} [{el}s]", flush=True)
            pending.append(rec)
            if len(pending) >= int(ctl.get("emit_every_n") or 25) or (pending and pending[-1].get("run", "") != (pending[0].get("run", ""))):
                emit(pending, model, pending[0].get("run", "")); pending = []
            if args.once:
                if pending:
                    emit(pending, model, pending[0].get("run", ""))
                return 0
    except WorkerStopped:
        pass
    if pending:
        try:
            emit(pending, pending[-1]["model"], pending[-1].get("run", ""))
        except Exception:
            pass
    save(PROGRESS, {**load(PROGRESS, {}), "status": "stopped", "asking_id": None, "asking_draft": None, "updated_at": now(), "pid": os.getpid()})
    return 0


if __name__ == "__main__":
    sys.exit(main())
