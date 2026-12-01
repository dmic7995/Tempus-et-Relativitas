# Cascade Branch Check & Merge Protocol — *Tempus et Relativitas*
**Repository:** `dmic7995/Tempus-et-Relativitas`
**Current Branch:** `gemini/nocturne-diagrams-backup` (branched from `main` at `a4eb056e23bf1c6faad3a6e21d380340716cb416`)

---

## 1. Purpose
Configure branch verification and merging so checking or merging the **most recent branch** in a lineage automatically pulls in and checks every **preceding branch** in sequence—preventing skipped commits, stale ledger states, or partial merges.

---

## 2. How to Make a Target Branch Cover Preceding Branches Automatically

### A. Sequential Cascade Merge Script (`scripts/cascade_merge_check.py` / Shell Pattern)
When given a target branch `<target_branch>` and a base branch `<base_branch>` (defaulting to `main`):
1. Compute the ordered list of ancestor/preceding branches or commits between `<base_branch>` and `<target_branch>` (`git rev-list --topo-order --reverse <base_branch>..<target_branch>` or a declared branch chain).
2. Walk through each preceding branch in chronological order first, merging/cherry-picking or verifying its changes into a working integration branch or `<target_branch>` before evaluating the tip of `<target_branch>`.
3. Run repository checks (`treatise/check.py`, `tools/scan_recertify.py`, `tools/verify_cursus.py` where applicable, and JSON/schema/HTML/JS sanity checks) after each step so any conflict or regression on an earlier branch is caught immediately.
4. Only after every preceding branch in the chain is integrated and verified, run the final check on `<target_branch>`.

### B. GitHub Actions Workflow Pattern (`.github/workflows/cascade-branch-check.yml`)
* Trigger on `pull_request` or `workflow_dispatch` targeting `main` (or a release/integration branch).
* Fetch full history (`fetch-depth: 0`) and all remote branches (`git fetch --all --prune`).
* Walk preceding branches in chronological order up to `${{ github.head_ref || github.ref_name }}`, verifying each step and running the required repository checks so checking or merging the latest branch automatically covers earlier branches in the chain.

---

## 3. Claude Ready Prompt — Run Cascade Check & Merge on Latest Branch
Paste this into your **"Relativity and Physics"** Claude project when you want Claude to execute the cascade check and merge:

> In the **"Relativity and Physics"** project on `dmic7995/Tempus-et-Relativitas`, run a **cascade branch check and merge** starting from the most recent branch (`gemini/nocturne-diagrams-backup`) and covering all preceding branches in chronological order before final verification. Fetch full history (`git fetch --all --prune`), identify all preceding commits/branches between `main` and the latest branch in topological/chronological order, merge/integrate each preceding branch sequentially without skipping steps, run the repository's verification checks at each stage, and end with a concise summary of what succeeded and what failed (strictly pre-1955 Catholic/Scholastic sources if referencing theology/philosophy; no study questions; no buy/sell language).
