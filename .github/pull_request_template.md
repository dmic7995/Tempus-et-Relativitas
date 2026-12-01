## What this changes

## Checks (required before merge)
- [ ] `cd treatise && ./build.sh 3 && python3 check.py` → `HARD FAILURES: none`
- [ ] `python3 tools/guard_finished.py` → `GUARD: ok` (no finished chapter, site section or Urbano data removed)
- [ ] No finished file was rewritten from an old copy; new material is in new files or new sections
- [ ] If `tools/guard_manifest.json` changed: why (phase marked Done, or a reviewed deliberate removal)
