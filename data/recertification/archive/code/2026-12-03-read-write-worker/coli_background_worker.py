#!/Library/Frameworks/Python.framework/Versions/3.15/bin/python3.15
import json, os, subprocess, time, urllib.request
from datetime import datetime, timezone

REPO_DIR = os.path.expanduser("~/Tempus-et-Relativitas")
BOOK_PATH = os.path.join(REPO_DIR, "data", "book_data.json")
DOCS_BOOK_PATH = os.path.join(REPO_DIR, "docs", "data", "book_data.json")
PROGRESS_PATH = os.path.join(REPO_DIR, "data", "recertification", "worker_progress.json")
CONTROL_PATH = os.path.join(REPO_DIR, "data", "recertification", "worker_control.json")
COLI_BIN = os.path.expanduser("~/colibri/c/coli")
PY_BIN = "/Library/Frameworks/Python.framework/Versions/3.15/bin/python3.15"
INKLING_DIR = os.path.expanduser("~/colibri-models/inkling2-mini-iq2")

SYSTEM_PROMPT = (
    "You are auditing and refining a formal pre-1955 Scholastic English translation of "
    "Fr. Luis Urbano's 1926 treatise 'Einstein y Santo Tomás'. Compare the Spanish source "
    "and existing English draft, preserve exact philosophical, theological, and mathematical "
    "terminology, and return ONLY the verified/refined English text with no commentary."
)

def now_iso():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

def is_paused():
    if not os.path.exists(CONTROL_PATH):
        return False
    try:
        return bool(json.load(open(CONTROL_PATH)).get("paused", False))
    except Exception:
        return False

def get_loaded_model_id():
    try:
        with urllib.request.urlopen("http://127.0.0.1:8000/v1/models", timeout=2.0) as r:
            data = json.loads(r.read().decode("utf-8"))
            ids = [m.get("id", "") for m in data.get("data", []) if m.get("id")]
            return ids[0] if ids else ""
    except Exception:
        return ""

def ensure_server():
    loaded = get_loaded_model_id()
    if loaded and "inkling" in loaded.lower():
        return loaded, "inkling2-mini-iq2"

    subprocess.run(["pkill", "-9", "-f", "openai_server|qwen36|qwen38|inkling"], stderr=subprocess.DEVNULL)
    time.sleep(1.5)
    log_f = open("/tmp/coli_background_worker.log", "a")
    cmd = [PY_BIN, COLI_BIN, "serve", "--model", INKLING_DIR, "--port", "8000", "--ctx", "2048", "--no-think"]
    subprocess.Popen(cmd, stdout=log_f, stderr=subprocess.STDOUT)

    for _ in range(90):
        loaded = get_loaded_model_id()
        if loaded:
            return loaded, "inkling2-mini-iq2"
        time.sleep(1)
    raise RuntimeError("Timed out waiting for local inkling server on 127.0.0.1:8000")

def iter_seq_items(book):
    idx = 0
    intro = book.get("intro") or {}
    for i, item in enumerate(intro.get("seq") or []):
        if isinstance(item, dict):
            idx += 1
            yield idx, f"{intro.get('id', 'INTRO')}-{i+1}", item

    for cap in book.get("caps") or []:
        cnum = cap.get("num", "C")
        for a_i, art in enumerate(cap.get("arts") or []):
            aid = art.get("id", f"CAP{cnum}-ART{a_i+1}")
            for i, item in enumerate(art.get("seq") or []):
                if isinstance(item, dict):
                    idx += 1
                    yield idx, f"{aid}-{i+1}", item

    ap = book.get("apendice") or {}
    for i, item in enumerate(ap.get("seq") or []):
        if isinstance(item, dict):
            idx += 1
            yield idx, f"{ap.get('id', 'AP')}-{i+1}", item
    for a_i, art in enumerate(ap.get("arts") or []):
        aid = art.get("id", f"AP-ART{a_i+1}")
        for i, item in enumerate(art.get("seq") or []):
            if isinstance(item, dict):
                idx += 1
                yield idx, f"{aid}-{i+1}", item

def save_book(book):
    json.dump(book, open(BOOK_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    if os.path.exists(DOCS_BOOK_PATH):
        json.dump(book, open(DOCS_BOOK_PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

def verify_chunk(model_id, es_text, en_text):
    user_msg = f"SPANISH SOURCE:\n{es_text}\n\nCURRENT ENGLISH:\n{en_text}" if en_text else f"SPANISH SOURCE:\n{es_text}"
    payload = json.dumps({
        "model": model_id,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_msg}
        ],
        "max_tokens": 900,
        "temperature": 0.2
    }).encode("utf-8")
    req = urllib.request.Request(
        "http://127.0.0.1:8000/v1/chat/completions",
        data=payload,
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=600) as resp:
        body = json.loads(resp.read().decode("utf-8"))
    return body["choices"][0]["message"]["content"].strip()

def git_sync_and_push(commit_msg):
    os.chdir(REPO_DIR)
    subprocess.run(["git", "checkout", "-B", "local/coli-worker"], check=False)
    files = ["data/book_data.json", "data/recertification/worker_progress.json"]
    if os.path.exists(DOCS_BOOK_PATH):
        files.append("docs/data/book_data.json")
    subprocess.run(["git", "add"] + files, check=False)
    res = subprocess.run(["git", "commit", "-m", commit_msg], capture_output=True, text=True)
    if res.returncode == 0:
        subprocess.run(["git", "pull", "--rebase", "origin", "local/coli-worker"], check=False)
        subprocess.run(["git", "push", "-u", "origin", "local/coli-worker"], check=False)

def main():
    os.makedirs(os.path.dirname(PROGRESS_PATH), exist_ok=True)
    if not os.path.exists(CONTROL_PATH):
        json.dump({"paused": False, "commit_every_n": 3}, open(CONTROL_PATH, "w"), indent=2)

    durations = []
    completed_since_push = 0

    while True:
        if is_paused():
            time.sleep(30)
            continue

        model_id, model_label = ensure_server()
        book = json.load(open(BOOK_PATH, "r", encoding="utf-8"))

        total_items = 0
        recertified_items = 0
        work_item = None

        for idx, unit_id, item in iter_seq_items(book):
            total_items += 1
            es = (item.get("es") or "").strip()
            en = (item.get("en") or "").strip()
            done_flag = bool(item.get("recertified_by")) or item.get("claimed_by") == "claude-cloud"
            if done_flag:
                recertified_items += 1
            elif es and work_item is None:
                work_item = (idx, unit_id, item, es, en)

        if not work_item:
            progress = {
                "status": "complete",
                "total_seq_items": total_items,
                "recertified_seq_items": recertified_items,
                "local_cursor_index": total_items,
                "active_model": model_label,
                "updated_at": now_iso()
            }
            json.dump(progress, open(PROGRESS_PATH, "w", encoding="utf-8"), indent=2)
            print(f"[{now_iso()}] All {recertified_items}/{total_items} items recertified. Sleeping 300s.", flush=True)
            time.sleep(300)
            continue

        idx, unit_id, item_obj, es_text, en_text = work_item
        item_obj["claimed_by"] = "coli-local"
        save_book(book)

        t0 = time.time()
        print(f"[{now_iso()}] Recertifying {unit_id} (index {idx}/{total_items}) via {model_label}...", flush=True)
        verified_en = verify_chunk(model_id, es_text, en_text)
        elapsed = round(time.time() - t0, 2)

        item_obj["en"] = verified_en
        item_obj["recertified_by"] = f"coli:{model_label}"
        item_obj["recertified_at"] = now_iso()
        save_book(book)

        durations.append(elapsed)
        if len(durations) > 20:
            durations.pop(0)
        avg_sec = round(sum(durations) / len(durations), 2)

        progress = {
            "status": "running",
            "total_seq_items": total_items,
            "recertified_seq_items": recertified_items + 1,
            "local_cursor_index": idx,
            "local_cursor_id": unit_id,
            "active_model": model_label,
            "last_elapsed_sec": elapsed,
            "rolling_avg_sec_per_para": avg_sec,
            "est_paras_per_hour": round(3600.0 / max(avg_sec, 1.0), 2),
            "updated_at": now_iso()
        }
        json.dump(progress, open(PROGRESS_PATH, "w", encoding="utf-8"), indent=2)

        completed_since_push += 1
        if completed_since_push >= 3:
            git_sync_and_push(f"data(coli): recertify up to {unit_id} ({avg_sec}s/item)")
            completed_since_push = 0

if __name__ == "__main__":
    main()
