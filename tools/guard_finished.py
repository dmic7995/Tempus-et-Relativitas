#!/usr/bin/env python3
"""guard_finished.py -- stop any change from deleting or gutting finished work.

Checks the working tree against tools/guard_manifest.json:
  * every finished treatise file (the deliverables of phases marked Done in
    data/mensura_phases.json, and the files they \\input) still exists, keeps
    at least 95 % of its recorded words, and keeps every \\label it had;
  * every finished file still starts with the \\caput / \\epilogus heading it had
    (a chapter replaced by a stub fails here);
  * docs/index.html keeps every element id, and docs/app.js every render function,
    that the site had;
  * data/book_data.json keeps all its sections and at least 98 % of its Spanish
    and English words; data/urbano_phases.json and data/mensura_phases.json keep
    their phases.

Adding text never fails. Removing or rewriting finished text fails, with a message
saying what went missing.

Usage:
  python3 tools/guard_finished.py              # check (CI runs this)
  python3 tools/guard_finished.py --update     # re-record after a deliberate,
                                               # reviewed change (symmetric for all authors)
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAN = os.path.join(ROOT, 'tools', 'guard_manifest.json')
WORD_KEEP = 0.95
DATA_KEEP = 0.98


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def tex_words(s):
    s = re.sub(r'(?m)%.*$', '', s)
    return len(re.findall(r'[A-Za-zÀ-ÿ]{2,}', s))


def tex_inputs(path):
    """The file and the .tex files it inputs (one level deep, as the chapters use)."""
    out = [path]
    d = os.path.dirname(path)
    for m in re.findall(r'\\input\{([^}]+)\}', read(path)):
        q = os.path.join(d, m if m.endswith('.tex') else m + '.tex')
        if os.path.exists(os.path.join(ROOT, q)) and not m.startswith('figdata/'):
            out.append(q)
    return out


def finished_files():
    ph = json.loads(read('data/mensura_phases.json'))
    files = set()
    for p in ph['phases']:
        if p.get('status') != 'Done':
            continue
        m = re.match(r'(treatise/[\w./-]+\.tex)', p.get('deliverable', ''))
        if m and os.path.exists(os.path.join(ROOT, m.group(1))):
            files.update(tex_inputs(m.group(1)))
    # Pars structure and the Epilogue skeleton are referenced from finished text
    for f in ('treatise/pars1.tex', 'treatise/pars2.tex', 'treatise/epilogus.tex', 'treatise/bib.tex',
              'treatise/preamble.tex', 'treatise/apptheorems.tex'):
        if os.path.exists(os.path.join(ROOT, f)):
            files.add(f)
    return sorted(files)


def heading(s):
    m = re.search(r'\\(caput|epilogus|section)\{([^}]*)\}', s)
    return m.group(0) if m else None


def book_stats():
    d = json.loads(read('data/book_data.json'))
    secs, es, en = 0, 0, 0

    def walk(o):
        nonlocal es, en
        if isinstance(o, dict):
            for k, v in o.items():
                if k == 'es' and isinstance(v, str):
                    es += len(v.split())
                elif k == 'en' and isinstance(v, str):
                    en += len(v.split())
                else:
                    walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(d)
    secs = (1 if d.get('intro') else 0) + sum(len(c.get('arts', [])) for c in d.get('caps', [])) \
        + len((d.get('apendice') or {}).get('arts', []))
    return dict(sections=secs, es_words=es, en_words=en)


def snapshot():
    snap = {'treatise': {}, 'site': {}, 'data': {}}
    for f in finished_files():
        s = read(f)
        snap['treatise'][f] = dict(words=tex_words(s), labels=sorted(set(re.findall(r'\\label\{([^}]+)\}', s))),
                                   heading=heading(s))
    html = read('docs/index.html'); js = read('docs/app.js')
    snap['site']['ids'] = sorted(set(re.findall(r'\bid="([^"]+)"', html)))
    snap['site']['functions'] = sorted(set(re.findall(r'const (render\w+) = ', js)))
    snap['data']['book'] = book_stats()
    snap['data']['urbano_phases'] = len(json.loads(read('data/urbano_phases.json'))['phases'])
    snap['data']['mensura_phases'] = len(json.loads(read('data/mensura_phases.json'))['phases'])
    return snap


def check():
    man = json.load(open(MAN, encoding='utf-8'))
    errs = []
    for f, rec in man['treatise'].items():
        if not os.path.exists(os.path.join(ROOT, f)):
            errs.append(f'{f}: finished file deleted'); continue
        s = read(f); w = tex_words(s)
        if w < WORD_KEEP * rec['words']:
            errs.append(f'{f}: {w} words, was {rec["words"]} (more than {100 - 100 * WORD_KEEP:.0f} % of finished text removed)')
        lost = sorted(set(rec['labels']) - set(re.findall(r'\\label\{([^}]+)\}', s)))
        if lost:
            errs.append(f'{f}: labels removed: {", ".join(lost[:12])}{" ..." if len(lost) > 12 else ""}')
        if rec.get('heading') and heading(s) != rec['heading']:
            errs.append(f'{f}: opening heading changed from {rec["heading"]!r} to {heading(s)!r} (chapter replaced?)')
    html = read('docs/index.html'); js = read('docs/app.js')
    lost = sorted(set(man['site']['ids']) - set(re.findall(r'\bid="([^"]+)"', html)))
    if lost:
        errs.append(f'docs/index.html: elements removed: {", ".join(lost)}')
    lost = sorted(set(man['site']['functions']) - set(re.findall(r'const (render\w+) = ', js)))
    if lost:
        errs.append(f'docs/app.js: render functions removed: {", ".join(lost)}')
    b, rb = book_stats(), man['data']['book']
    if b['sections'] < rb['sections']:
        errs.append(f'data/book_data.json: {b["sections"]} sections, was {rb["sections"]}')
    for k in ('es_words', 'en_words'):
        if b[k] < DATA_KEEP * rb[k]:
            errs.append(f'data/book_data.json: {k} {b[k]}, was {rb[k]}')
    for k, f in (('urbano_phases', 'data/urbano_phases.json'), ('mensura_phases', 'data/mensura_phases.json')):
        n = len(json.loads(read(f))['phases'])
        if n < man['data'][k]:
            errs.append(f'{f}: {n} phases, was {man["data"][k]}')
    if errs:
        print('GUARD: finished work was removed or replaced:')
        for e in errs:
            print('  - ' + e)
        print('\nAdd new material in new files or new sections; do not delete or overwrite finished text.\n'
              'If the removal is deliberate and has been reviewed, record it with\n'
              '  python3 tools/guard_finished.py --update\n'
              'in the same pull request, and say why in its description.')
        return 1
    print(f'GUARD: ok ({len(man["treatise"])} finished treatise files, {len(man["site"]["ids"])} site elements, '
          f'{man["data"]["book"]["sections"]} Urbano sections protected)')
    return 0


if __name__ == '__main__':
    if '--update' in sys.argv:
        old = json.load(open(MAN, encoding='utf-8')) if os.path.exists(MAN) else None
        snap = snapshot()
        with open(MAN, 'w', encoding='utf-8') as f:
            json.dump(snap, f, indent=1, ensure_ascii=False)
            f.write('\n')
        print(f'GUARD: manifest recorded ({len(snap["treatise"])} treatise files).')
        sys.exit(0)
    sys.exit(check())
