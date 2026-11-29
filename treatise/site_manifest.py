#!/usr/bin/env python3
"""site_manifest.py -- after a build, describe the two PDFs for the site.

  python3 site_manifest.py OUT.json [--commit SHA]

Reads pars1.toc / pars2.toc and pdfinfo, and writes the chapters (with their numbers,
titles and starting pages), the page counts, the counts of equation boxes and experiments,
and the build time. The site's Treatise tab reads this file (pdf/build.json).
"""
import json, re, subprocess, sys, datetime, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
         'XVI', 'XVII', 'XVIII', 'XIX', 'XX']


def clean(t):
    t = re.sub(r'\\numberline\s*\{[^}]*\}', '', t)
    t = re.sub(r'\\(textit|emph|textbf|fellsc|fell)\s*', '', t)
    t = re.sub(r'\\[a-zA-Z]+\*?', '', t)
    return re.sub(r'[{}~]', ' ', t).replace('\\', '').replace('  ', ' ').strip()


def balanced(s, i):
    """Return (content, end) of the brace group starting at s[i] == '{'."""
    depth = 0
    for j in range(i, len(s)):
        if s[j] == '{':
            depth += 1
        elif s[j] == '}':
            depth -= 1
            if depth == 0:
                return s[i + 1:j], j + 1
    return s[i + 1:], len(s)


def toc_entries(path):
    out = []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding='utf-8', errors='replace'):
        if not line.startswith('\\contentsline'):
            continue
        i = line.index('{')
        kind, i = balanced(line, i)
        title, i = balanced(line, line.index('{', i))
        page, i = balanced(line, line.index('{', i))
        out.append((kind, title, page))
    return out


def pages(pdf):
    try:
        info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
        return int(re.search(r'Pages:\s+(\d+)', info).group(1))
    except Exception:
        return None


def part(name):
    entries = toc_entries(os.path.join(HERE, f'{name}.toc'))
    chapters, n = [], 0
    for kind, title, page in entries:
        if kind != 'chapter':
            continue
        numbered = re.match(r'\s*\\numberline\s*\{([^}]*)\}', title)
        label = numbered.group(1).strip() if numbered else ''
        chapters.append({'label': label, 'title': clean(title), 'page': page})
    counts = {k: sum(1 for e in entries if e[0] == k) for k in ('eqn',)}
    exl = os.path.join(HERE, f'{name}.exl')
    exp = sum(1 for l in open(exl, encoding='utf-8', errors='replace') if 'exitem' in l) if os.path.exists(exl) else 0
    return {'pages': pages(os.path.join(HERE, f'{name}.pdf')), 'chapters': chapters,
            'equation_boxes': counts['eqn'], 'experiments_and_models': exp}


def main():
    out = sys.argv[1]
    sha = (sys.argv[sys.argv.index('--commit') + 1] if '--commit' in sys.argv else '')[:7]
    data = {
        'built_at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),
        'commit': sha,
        'files': {'pars_prima': 'Mensura_Numerus_Pondus_Pars_Prima.pdf',
                  'pars_secunda': 'Mensura_Numerus_Pondus_Pars_Secunda.pdf'},
        'pars_prima': part('pars1'),
        'pars_secunda': part('pars2'),
    }
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f"{out}: {data['pars_prima']['pages']} + {data['pars_secunda']['pages']} pages, "
          f"{len(data['pars_prima']['chapters'])} + {len(data['pars_secunda']['chapters'])} chapters")


if __name__ == '__main__':
    main()
