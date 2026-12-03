#!/usr/bin/env python3
"""Rate log for local model runs: one JSON line per model call, for later optimization.

Each observation records the configuration, the item and its text features, which phrase tags it
matched, and how long it took (as measured by the caller and, where the server reports them, its
token counts and time breakdown). Tools and add-ons read the file directly; the format is below.

File:    data/recertification/rate_log.jsonl   (append-only; one JSON object per line; git-ignored)
Phrases: data/recertification/rate_phrases.json (committed; {"tags": [{"id", "label", "pattern"}]},
         Python regular expressions matched against the Spanish and English plain text)

Record, schema 1:
  v            1
  at           UTC time the call ended (ISO 8601, Z)
  source       "worker" (live) or "backfill" (rebuilt from triage_state.json; no server data)
  task         "triage"
  config       {model, backend, engine, reply, max_tokens, max_prompt_tokens, temperature, host, cpus}
  config_id    short hash of config (group observations by it)
  item         {key, section, seq, kind, pg}
  text         {es_chars, en_chars, es_words, en_words, est_tokens, note_calls, digits, latin_ratio}
  tags         phrase tag ids that matched
  result       {verdict, reply_chars}
  timing       {wall_s, s_per_est_token}
  usage        {prompt_tokens, completion_tokens} when the server returns them
  server       the server's last_turn breakdown when available (wall_s, prompt_tokens,
               completion_tokens, expert_disk_s, expert_matmul_s, attention_s, forwards, ...)
  load         1-minute load average of the machine when the call ended

CLI:  python3 tools/rate_log.py              summary by configuration, kind, section and tag
      python3 tools/rate_log.py --json       the same summary as JSON (for other tools)
"""
import hashlib
import json
import os
import re
import statistics
import sys
from datetime import datetime, timezone
from pathlib import Path

SCHEMA = 1
REPO = Path(__file__).resolve().parent.parent
LOG = REPO / "data" / "recertification" / "rate_log.jsonl"
PHRASES = REPO / "data" / "recertification" / "rate_phrases.json"
LATIN = re.compile(r"\b(quod|est|non|sed|enim|autem|ergo|quia|sicut|esse|ad|secundum|ratio|motus|tempus)\b", re.I)


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def config_id(cfg):
    return hashlib.sha1(json.dumps(cfg, sort_keys=True).encode()).hexdigest()[:8]


def load_phrases():
    try:
        tags = json.loads(PHRASES.read_text(encoding="utf-8")).get("tags") or []
        return [(t["id"], re.compile(t["pattern"], re.I)) for t in tags if t.get("id") and t.get("pattern")]
    except Exception:
        return []


def features(es, en, est_tokens, phrases=None):
    """Text features of an item (es, en are plain text with note calls as [n])."""
    words = es.split()
    text = {"es_chars": len(es), "en_chars": len(en), "es_words": len(words), "en_words": len(en.split()),
            "est_tokens": int(est_tokens), "note_calls": len(re.findall(r"\[\d+\]", es + " " + en)),
            "digits": sum(c.isdigit() for c in es),
            "latin_ratio": round(len(LATIN.findall(es)) / max(1, len(words)), 3)}
    tags = [tid for tid, rx in (phrases if phrases is not None else load_phrases()) if rx.search(es) or rx.search(en)]
    return text, tags


def append(rec):
    """Append one observation. Never raises: logging must not stop the worker."""
    try:
        rec = {"v": SCHEMA, "at": now(), **rec}
        LOG.parent.mkdir(parents=True, exist_ok=True)
        with LOG.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False, separators=(",", ":")) + "\n")
    except Exception as e:  # pragma: no cover
        print(f"rate_log: could not write ({e})", file=sys.stderr)


def read(path=LOG):
    out = []
    try:
        for line in Path(path).read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line:
                try:
                    out.append(json.loads(line))
                except ValueError:
                    pass
    except FileNotFoundError:
        pass
    return out


def find_last_turn(obj):
    """The server's last_turn breakdown, wherever it sits in a status document."""
    if isinstance(obj, dict):
        if isinstance(obj.get("last_turn"), dict):
            return obj["last_turn"]
        for v in obj.values():
            r = find_last_turn(v)
            if r:
                return r
    return None


def _group(rows, keyf):
    groups = {}
    for r in rows:
        for k in (keyf(r) if callable(keyf) else [r.get(keyf)]) or []:
            groups.setdefault(k, []).append(r)
    out = []
    for k, g in groups.items():
        spt = [r["timing"]["s_per_est_token"] for r in g if r.get("timing", {}).get("s_per_est_token")]
        wall = [r["timing"]["wall_s"] for r in g if r.get("timing", {}).get("wall_s")]
        out.append({"key": k, "n": len(g), "median_s_per_token": round(statistics.median(spt), 4) if spt else None,
                    "median_wall_s": round(statistics.median(wall), 1) if wall else None,
                    "total_wall_s": round(sum(wall), 1)})
    return sorted(out, key=lambda x: -x["n"])


def summary(rows):
    rows = [r for r in rows if r.get("timing", {}).get("wall_s")]
    return {"observations": len(rows),
            "by_config": _group(rows, lambda r: [r.get("config_id")]),
            "by_kind": _group(rows, lambda r: [r.get("item", {}).get("kind")]),
            "by_section": _group(rows, lambda r: [r.get("item", {}).get("section")]),
            "by_tag": _group(rows, lambda r: r.get("tags") or ["(none)"])}


if __name__ == "__main__":
    s = summary(read())
    if "--json" in sys.argv:
        print(json.dumps(s, ensure_ascii=False, indent=2))
    else:
        print(f"{s['observations']} observations in {LOG}")
        for name in ("by_config", "by_kind", "by_section", "by_tag"):
            print(f"\n{name}")
            for g in s[name]:
                print(f"  {str(g['key'])[:24]:24s} n={g['n']:4d}  s/token={g['median_s_per_token']}  median {g['median_wall_s']} s  total {g['total_wall_s']} s")
