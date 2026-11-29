#!/usr/bin/env python3
"""Urbano edition: weighted phase ledger and item-level worklist.

The plan lives in data/urbano_phases.json (hand-edited: status, claimed_by,
branch, runs).  This tool measures what is still open in the data and writes
the measured fields back, together with the item-level worklist that Claude
and Gemini both work from:

    data/urbano_phases.json                 phases, weights, % complete, runs
    data/recertification/worklist.json      every open item, by phase

Usage:
    python3 tools/urbano_ledger.py            # measure and write both files
    python3 tools/urbano_ledger.py --check    # CI: fail if a Done phase has open items
    python3 tools/urbano_ledger.py --phase U4 # print the open items of one phase

What counts as an open item
    * every flag of tools/scan_recertify.py in the phase's sections and
      Divus Thomas modules (split sentences, orphan fragments, embedded notes …);
    * MISALIGNED_EN: the English does not render the Spanish beside it
      (heuristic: the note numbers, years and Latin words of the Spanish are
      mostly missing from the English);
    * CITE_ARTIFACT: a stray "[cite: N]" tag in the text;
    * UNTRANSLATED: an item whose English field is empty;
    * INDEX_EN_MISSING: an entry of the analytical index without English;
    * TITLE_NO_BRACKET: a foreign title in the English notes without the
      [English translation] that skills/search-identify-translate.md Stage 5
      requires.

A flag that is checked by hand and found not to be a defect is recorded in
data/recertification/accepted_flags.json and no longer counts as open.

Weights are thousands of Spanish words handled by the phase (book words
when a phase covers both the book and the identical Divus Thomas text, so
the same text is not counted twice); a few phases have a fixed weight.
"""
import argparse
import datetime as dt
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
from scan_recertify import iter_articles, scan_article  # noqa: E402

BOOK = ROOT / 'data' / 'book_data.json'
DT = ROOT / 'data' / 'divus_thomas.json'
PHASES = ROOT / 'data' / 'urbano_phases.json'
WORKLIST = ROOT / 'data' / 'recertification' / 'worklist.json'
ACCEPTED = ROOT / 'data' / 'recertification' / 'accepted_flags.json'

TAG = re.compile(r'<[^>]+>')
SUP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
LATIN = re.compile(r'\b\w+(?:tur|ibus|orum|arum)\b')
FOREIGN = re.compile(r'\b(de la|des|der|die|das|und|del|los|las|della|delle|du|le|les|sur|über|sobre|zur|zum|et la|di)\b', re.I)


def plain(s):
    return re.sub(r'\s+', ' ', TAG.sub('', str(s or ''))).strip()


def words(s):
    return len(plain(s).split())


def misaligned(es, en):
    """True when the English plainly renders some other passage (heuristic)."""
    if not en:
        return False
    es_t, en_t = plain(es).translate(SUP), plain(en).translate(SUP)
    a, b = set(re.findall(r'\d+', es_t)), set(re.findall(r'\d+', en_t))
    la, lb = set(LATIN.findall(es_t)), set(LATIN.findall(en_t))
    return (len(a) >= 3 and len(a & b) / len(a) < 0.5) or (len(la) >= 3 and len(la & lb) / len(la) < 0.4)


def item_key(section, kind, es):
    """Stable key for accepted flags: survives re-indexing of the section."""
    return f'{section}|{kind}|{plain(es)[:48]}'


def sections(book, dtd):
    """(section id, source, seq) for every book section and Divus Thomas module."""
    out = [(aid, 'book', seq) for aid, seq in iter_articles(book)]
    for d in dtd['docs']:
        for m in d['mods']:
            out.append((m['id'], f"Divus Thomas {d['key']}", m.get('seq', [])))
    return out


def measure(book, dtd, accepted):
    """All open items, as dicts with section/index/kind/…"""
    items = []

    def add(section, src, idx, x, kind, detail):
        es = x.get('es', '') if isinstance(x, dict) else ''
        if item_key(section, kind, es) in accepted:
            return
        items.append({'section': section, 'source': src, 'index': idx,
                      'pg': x.get('pg') if isinstance(x, dict) else None,
                      'k': x.get('k') if isinstance(x, dict) else None,
                      'kind': kind, 'detail': detail[:160], 'es': plain(es)[:110]})

    for sec, src, seq in sections(book, dtd):
        for iss in scan_article(sec, seq)['issues']:
            add(sec, src, iss['index'], seq[iss['index']], iss['kind'], iss['detail'])
        for i, x in enumerate(seq):
            es, en = x.get('es', ''), x.get('en', '')
            if x.get('k') in ('p', 'fn') and misaligned(es, en):
                add(sec, src, i, x, 'MISALIGNED_EN', f'EN begins: "{plain(en)[:90]}"')
            if re.search(r'\[cite[:_]', es + en):
                add(sec, src, i, x, 'CITE_ARTIFACT', 'stray "[cite: N]" tag in the text')
            if plain(es) and not plain(en) and x.get('k') not in ('eq', 'svg', 'fig'):
                add(sec, src, i, x, 'UNTRANSLATED', 'no English')
            for m in re.finditer(r'<i>([^<]{6,})</i>(\s*,?\s*\[)?', en or ''):
                if FOREIGN.search(m.group(1)) and not m.group(2):
                    add(sec, src, i, x, 'TITLE_NO_BRACKET', f'<i>{m.group(1)[:80]}</i>')

    def walk(o, path):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'page' or k.endswith('_en'):
                    continue
                if isinstance(v, str) and re.search('[a-záéíóúñ]{3}', v) and not o.get(k + '_en'):
                    add('INDEX', 'book back matter', f'{path}/{k}', {'es': v}, 'INDEX_EN_MISSING', v[:120])
                else:
                    walk(v, f'{path}/{k}')
        elif isinstance(o, list):
            for i, v in enumerate(o):
                walk(v, f'{path}[{i}]')
    walk(book.get('back_matter', {}), 'back_matter')
    return items


def section_words(book, dtd):
    return {sec: sum(words(x.get('es')) for x in seq) for sec, _, seq in sections(book, dtd)}


def assign(phases, items):
    """Give each open item to the first phase (in ledger order) whose scope covers it.

    A phase marked Done that still receives items fails --check."""
    pending = [p for p in phases if p.get('scope')]
    by_phase = {p['phase']: [] for p in phases}
    unassigned = []
    for it in items:
        for p in pending:
            kinds = p.get('kinds')
            sc = p.get('scope', {})
            in_scope = it['section'] in sc.get('book', []) + sc.get('dt', []) or sc.get('all')
            if kinds and it['kind'] not in kinds:
                continue
            if not kinds and it['kind'] in ('TITLE_NO_BRACKET', 'INDEX_EN_MISSING', 'UNTRANSLATED'):
                continue                              # these have phases of their own
            if in_scope:
                by_phase[p['phase']].append(it)
                break
        else:
            unassigned.append(it)
    return by_phase, unassigned


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--check', action='store_true', help='do not write; exit 1 if a Done phase still has open items')
    ap.add_argument('--phase', help='print the open items of one phase')
    ap.add_argument('--rebaseline', action='store_true', help='reset baseline_open to the current count (only when a phase is first added)')
    args = ap.parse_args()

    book = json.loads(BOOK.read_text(encoding='utf-8'))
    dtd = json.loads(DT.read_text(encoding='utf-8'))
    plan = json.loads(PHASES.read_text(encoding='utf-8'))
    accepted = {a['key'] for a in json.loads(ACCEPTED.read_text(encoding='utf-8')).get('accepted', [])} if ACCEPTED.exists() else set()

    items = measure(book, dtd, accepted)
    phases = plan['phases']
    by_phase, unassigned = assign(phases, items)
    sw = section_words(book, dtd)

    if args.phase:
        for it in by_phase.get(args.phase, []):
            print(f"{it['section']:6} [{it['index']}] p.{it['pg']} {it['kind']:22} {it['detail'][:100]}")
        print(f"{len(by_phase.get(args.phase, []))} open items in {args.phase}")
        return

    failures = []
    for p in phases:
        sc = p.get('scope', {})
        if p.get('weight_basis') == 'words':
            ws = p.get('weight_scope', sc)
            secs = ws.get('book') or ws.get('dt') or []
            if ws.get('all_book'):
                secs = [s for s, src, _ in sections(book, dtd) if src == 'book']
            if ws.get('all_dt'):
                secs = secs + [s for s, src, _ in sections(book, dtd) if src != 'book']
            p['weight'] = round(sum(sw.get(s, 0) for s in secs) / 1000, 1)
        if p['status'] == 'Done':
            p['complete'] = 100
            p['open'] = len(by_phase[p['phase']])
            continue
        n = len(by_phase[p['phase']])
        if p.get('manual'):                           # collation phases: no measurable items
            p['open'] = None
            continue
        if p.get('after_all'):                        # the closing phase waits for every other phase
            others = [q for q in phases if q is not p]
            p['open'] = n
            p['complete'] = 0 if any(q['status'] != 'Done' for q in others) else (100 if not n else 50)
            continue
        if args.rebaseline or p.get('baseline_open') in (None, 0):
            p['baseline_open'] = max(n, 1)
        p['open'] = n
        p['complete'] = max(0, min(99, round(100 * (p['baseline_open'] - n) / p['baseline_open']))) if n else 99
        if p['status'] == 'Planned' and 0 < p['complete']:
            p['status'] = 'In progress'
    for p in phases:
        if p['status'] == 'Done' and p.get('open'):
            failures.append(f"{p['phase']} is marked Done but has {p['open']} open items")

    total_w = sum(p['weight'] for p in phases) or 1
    plan['overall_complete_pct'] = round(sum(p['weight'] * p['complete'] for p in phases) / total_w, 1)
    plan['total_phases'] = len(phases)
    plan['completed_phases'] = sum(p['status'] == 'Done' for p in phases)
    nxt = next((p for p in phases if p['status'] not in ('Done', 'Blocked') and not p.get('claimed_by')), None)
    plan['next_phase'] = f"{nxt['phase']}: {nxt['work']}" if nxt else 'All phases complete or claimed'
    plan['open_items_total'] = len(items)
    plan['open_by_kind'] = dict(Counter(i['kind'] for i in items).most_common())
    plan['as_of'] = dt.date.today().isoformat()

    worklist = {
        'generated_by': 'tools/urbano_ledger.py',
        'as_of': plan['as_of'],
        'how_to_use': 'One phase per pull request. Fix the items listed for the phase in data/book_data.json '
                      '(and data/divus_thomas.json where listed), re-run the tool, commit both files. '
                      'Procedure: data/recertification/WORKPLAN.md.',
        'phases': [{'phase': p['phase'], 'work': p['work'], 'status': p['status'],
                    'claimed_by': p.get('claimed_by', ''), 'open': len(by_phase[p['phase']]),
                    'by_kind': dict(Counter(i['kind'] for i in by_phase[p['phase']]).most_common()),
                    'items': by_phase[p['phase']]} for p in phases if p['status'] != 'Done'],
        'unassigned': unassigned,
    }

    if unassigned:
        print(f'note: {len(unassigned)} open items belong to no pending phase:',
              dict(Counter(f"{i['section']}:{i['kind']}" for i in unassigned).most_common(8)))
    if args.check:
        stale = json.loads(PHASES.read_text(encoding='utf-8'))
        if stale.get('open_items_total') != plan['open_items_total']:
            print(f"warning: data/urbano_phases.json is stale (says {stale.get('open_items_total')} open items, "
                  f"the data has {plan['open_items_total']}); run python3 tools/urbano_ledger.py")
        for f in failures:
            print('FAIL:', f)
        print(f"Urbano ledger: {plan['overall_complete_pct']}% weighted, {plan['completed_phases']}/{plan['total_phases']} phases, "
              f"{plan['open_items_total']} open items")
        sys.exit(1 if failures else 0)

    PHASES.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    WORKLIST.write_text(json.dumps(worklist, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    for f in failures:
        print('FAIL:', f)
    print(f"{plan['overall_complete_pct']}% weighted · {plan['completed_phases']}/{plan['total_phases']} phases done · "
          f"{plan['open_items_total']} open items · next: {plan['next_phase']}")
    for p in phases:
        print(f"  {p['phase']:4} {p['status']:12} {p['complete']:3}%  w {p['weight']:6}  open {p.get('open')}  {p['work']}")


if __name__ == '__main__':
    main()
