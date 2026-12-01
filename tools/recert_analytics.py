#!/usr/bin/env python3
"""recert_analytics.py -- the numbers behind the Urbano recertification dashboard.

Measures every open item exactly as tools/urbano_ledger.py does (same scanner,
same accepted flags), and summarizes them for the site:

  * one row per unit (33 book sections, the Divus Thomas modules, the index):
    items, Spanish and English words, English/Spanish ratio, open items by kind
    and by family, items with at least one flag, share of the Spanish text in
    clean items, flags per thousand Spanish words, grade, and ledger phase;
  * roll-ups by chapter and by source, totals by kind and family;
  * the Pareto curve of open items over units;
  * where flags fall within each section (ten bands of the item sequence);
  * the change since the stored baseline scan (data/recertification/scan_report.json).

Writes data/recertification/analytics.json, read by the site (docs/app.js).

Usage:  python3 tools/recert_analytics.py           # write
        python3 tools/recert_analytics.py --check   # exit 1 if the file is out of date
"""
import argparse, json, sys
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import urbano_ledger as L  # noqa: E402

OUT = ROOT / 'data' / 'recertification' / 'analytics.json'

FAMILIES = {
    'Continuity': ['ABRUPT_OPEN_ES', 'ABRUPT_OPEN_EN', 'TRUNCATED_OR_SPLIT_ES', 'TRUNCATED_OR_SPLIT_EN',
                   'ORPHAN_FRAGMENT', 'WORD_SPLIT', 'EMBEDDED_FN', 'SHORT_JUNK', 'DUPLICATE'],
    'Translation': ['MISALIGNED_EN', 'HIGH_WC_RATIO', 'LOW_WC_RATIO', 'UNTRANSLATED', 'UNTRANSLATED_ES'],
    'Apparatus': ['TITLE_NO_BRACKET', 'INDEX_EN_MISSING', 'CITE_ARTIFACT'],
}
FAMILY_OF = {k: f for f, ks in FAMILIES.items() for k in ks}
KIND_ORDER = [k for ks in FAMILIES.values() for k in ks]
CHAPTER = {'INTRO': 'Introducción', 'C1': 'Cap. I — Space', 'C2': 'Cap. II — Time',
           'C3': 'Cap. III — Motion', 'AP': 'Apéndice'}
BANDS = 10


def chapter_of(sec, src):
    if src != 'book':
        return src
    if sec == 'INTRO':
        return CHAPTER['INTRO']
    if sec.startswith('AP'):
        return CHAPTER['AP']
    return CHAPTER.get(sec[:2], 'Other')


def grade(n_items, flagged_items, n_flags):
    """The scanner's rule (scan_report.json 'states'), applied to the full measure."""
    if n_flags == 0:
        return 'clean'
    return 'minor' if flagged_items <= n_items / 2 else 'restructure'


def build():
    book = json.loads(L.BOOK.read_text(encoding='utf-8'))
    dtd = json.loads(L.DT.read_text(encoding='utf-8'))
    plan = json.loads(L.PHASES.read_text(encoding='utf-8'))
    accepted = {a['key'] for a in json.loads(L.ACCEPTED.read_text(encoding='utf-8')).get('accepted', [])} \
        if L.ACCEPTED.exists() else set()
    items = L.measure(book, dtd, accepted)

    titles = {}
    if book.get('intro'):
        titles['INTRO'] = 'Introducción General'
    for c in book.get('caps', []):
        for a in c.get('arts', []):
            titles[a['id']] = a.get('title', '')
    for a in (book.get('apendice') or {}).get('arts', []):
        titles[a.get('id', '')] = a.get('title', '')
    for d in dtd['docs']:
        for m in d['mods']:
            titles[m['id']] = m.get('title', m['id'])
    status = json.loads((ROOT / 'data' / 'urbano_status.json').read_text(encoding='utf-8'))
    pages = {s['id']: s.get('pages', '') for s in status.get('sections', [])}

    phase_of = {}
    for p in plan['phases']:
        sc = p.get('scope') or {}
        for s in sc.get('book', []) + sc.get('dt', []):
            phase_of.setdefault(s, p['phase'])

    by_sec = defaultdict(list)
    for it in items:
        by_sec[it['section']].append(it)
    by_phase, _ = L.assign(plan['phases'], items)
    phase_counts = defaultdict(Counter)
    for ph, its in by_phase.items():
        for it in its:
            phase_counts[it['section']][ph] += 1

    units = []
    for sec, src, seq in L.sections(book, dtd):
        its = by_sec.get(sec, [])
        n = len(seq)
        es_w = [L.words(x.get('es')) for x in seq]
        en_w = sum(L.words(x.get('en')) for x in seq)
        flagged = sorted({it['index'] for it in its if isinstance(it['index'], int)})
        flagged_w = sum(es_w[i] for i in flagged if i < n)
        kinds = Counter(it['kind'] for it in its)
        bands = [0] * BANDS
        for it in its:
            if isinstance(it['index'], int) and n:
                bands[min(BANDS - 1, it['index'] * BANDS // n)] += 1
        tot_w = sum(es_w)
        units.append({
            'id': sec, 'source': src, 'chapter': chapter_of(sec, src), 'title': titles.get(sec, ''),
            'pages': pages.get(sec, ''), 'phase': phase_of.get(sec, ''),
            'phases': dict(phase_counts.get(sec, {})),
            'items': n, 'es_words': tot_w, 'en_words': en_w,
            'en_es_ratio': round(en_w / tot_w, 3) if tot_w else None,
            'open': len(its), 'flagged_items': len(flagged),
            'flagged_share': round(len(flagged) / n, 3) if n else 0,
            'clean_word_pct': round(100 * (tot_w - flagged_w) / tot_w, 1) if tot_w else 100.0,
            'per_kwords': round(1000 * len(its) / tot_w, 1) if tot_w else 0,
            'grade': grade(n, len(flagged), len(its)),
            'by_kind': {k: kinds[k] for k in KIND_ORDER if kinds.get(k)},
            'by_family': {f: sum(kinds.get(k, 0) for k in ks) for f, ks in FAMILIES.items()},
            'bands': bands,
        })
    # the analytical index (back matter) is a unit of its own
    idx = by_sec.get('INDEX', [])
    if idx:
        kinds = Counter(it['kind'] for it in idx)
        units.append({'id': 'INDEX', 'source': 'book back matter', 'chapter': 'Index', 'title': 'Índice analítico',
                      'pages': '', 'phase': phase_of.get('INDEX', 'U17'), 'phases': dict(phase_counts.get('INDEX', {})), 'items': None, 'es_words': None,
                      'en_words': None, 'en_es_ratio': None, 'open': len(idx), 'flagged_items': len(idx),
                      'flagged_share': None, 'clean_word_pct': None, 'per_kwords': None, 'grade': 'restructure',
                      'by_kind': {k: kinds[k] for k in KIND_ORDER if kinds.get(k)},
                      'by_family': {f: sum(kinds.get(k, 0) for k in ks) for f, ks in FAMILIES.items()},
                      'bands': None})

    def rollup(rows):
        w = sum(r['es_words'] or 0 for r in rows)
        cw = sum((r['es_words'] or 0) * (r['clean_word_pct'] or 0) / 100 for r in rows if r['es_words'])
        return {'units': len(rows), 'items': sum(r['items'] or 0 for r in rows), 'es_words': w,
                'en_words': sum(r['en_words'] or 0 for r in rows), 'open': sum(r['open'] for r in rows),
                'flagged_items': sum(r['flagged_items'] for r in rows if r['items']),
                'clean_word_pct': round(100 * cw / w, 1) if w else None,
                'grades': dict(Counter(r['grade'] for r in rows)),
                'by_family': {f: sum(r['by_family'][f] for r in rows) for f in FAMILIES}}

    chapters, sources = defaultdict(list), defaultdict(list)
    for u in units:
        chapters[u['chapter']].append(u)
        sources[u['source']].append(u)
    order = [CHAPTER[k] for k in ('INTRO', 'C1', 'C2', 'C3', 'AP')]
    ch_rows = [dict(chapter=c, **rollup(chapters[c])) for c in order if c in chapters] + \
              [dict(chapter=c, **rollup(rs)) for c, rs in chapters.items() if c not in order]
    src_rows = [dict(source=s, **rollup(rs)) for s, rs in sources.items()]

    book_units = [u for u in units if u['source'] == 'book']
    kinds_total = Counter(it['kind'] for it in items)
    ranked = sorted(units, key=lambda u: -u['open'])
    total = sum(u['open'] for u in units) or 1
    cum, pareto = 0, []
    for u in ranked:
        if not u['open']:
            break
        cum += u['open']
        pareto.append({'id': u['id'], 'open': u['open'], 'cum_pct': round(100 * cum / total, 1)})
    k80 = next((i + 1 for i, p in enumerate(pareto) if p['cum_pct'] >= 80), len(pareto))

    base = json.loads((ROOT / 'data' / 'recertification' / 'scan_report.json').read_text(encoding='utf-8'))
    scan_now = {a['article']: a['issue_count'] for a in
                (L.scan_article(sec, seq) | {'article': sec} for sec, src, seq in L.sections(book, dtd) if src == 'book')}
    delta = [{'id': a['id'], 'baseline': a['flags'], 'now': scan_now.get(a['id']), 'state_baseline': a['state']}
             for a in base['articles']]

    bands_book = [sum(u['bands'][b] for u in book_units) for b in range(BANDS)]
    book_roll = rollup(book_units)
    return {
        'generated_by': 'tools/recert_analytics.py',
        'as_of': date.today().isoformat(),
        'measure': 'tools/urbano_ledger.py measure() (scan_recertify.py flags plus translation and apparatus checks), '
                   'accepted flags excluded',
        'families': FAMILIES,
        'totals': {
            'open': len(items), 'units': len(units),
            'book': book_roll,
            'divus_thomas': rollup([u for u in units if u['source'].startswith('Divus Thomas')]),
            'by_kind': {k: kinds_total[k] for k in KIND_ORDER if kinds_total.get(k)},
            'by_family': {f: sum(kinds_total.get(k, 0) for k in ks) for f, ks in FAMILIES.items()},
            'pareto_80_units': k80,
            'baseline_scan': {'date': base.get('generated_at'), 'flags': sum(a['flags'] for a in base['articles']),
                              'now': sum(v for v in scan_now.values() if v is not None)},
            'ledger': {k: plan.get(k) for k in ('overall_complete_pct', 'completed_phases', 'total_phases', 'next_phase')},
        },
        'chapters': ch_rows, 'sources': src_rows, 'units': units, 'pareto': pareto,
        'bands_book': bands_book, 'baseline_delta': delta,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    data = build()
    if a.check:
        if not OUT.exists():
            print('recert_analytics: data/recertification/analytics.json missing; run the tool'); return 1
        old = json.loads(OUT.read_text(encoding='utf-8'))
        strip = lambda d: {k: v for k, v in d.items() if k != 'as_of'}
        if strip(old) != strip(data):
            print('recert_analytics: analytics.json is out of date; run python3 tools/recert_analytics.py and commit it')
            return 1
        print(f'recert_analytics: up to date ({data["totals"]["open"]} open items)'); return 0
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    t = data['totals']
    print(f'recert_analytics: {t["open"]} open items in {t["units"]} units; book clean-word share '
          f'{t["book"]["clean_word_pct"]}%; {t["pareto_80_units"]} units hold 80% of open items')
    return 0


if __name__ == '__main__':
    sys.exit(main())
