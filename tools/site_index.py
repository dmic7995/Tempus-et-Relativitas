#!/usr/bin/env python3
"""site_index.py -- write the two contents lists into the assembled site's first page, so they show at once.

  python3 tools/site_index.py _site        # after docs/, data/ and pdf/web/ are in place

docs/app.js (renderDomusIndex) draws the same lists when this has not been run, for instance on a local copy.
"""
import html, json, os, re, sys

S = sys.argv[1]
rd = lambda p: json.load(open(os.path.join(S, p), encoding='utf-8'))
esc = lambda s: html.escape(str(s or ''), quote=True)
text, book, dt = rd('pdf/web/mensura_text.json')['chapters'], rd('data/book_data.json'), rd('data/divus_thomas.json')


def line(id, no, title, note=''):
    return f'<li><a href="#read/{esc(id)}"><span class="ix-no">{esc(no)}</span><span class="ix-t">{esc(title)}</span>' + (f'<span class="ix-n">{esc(note)}</span>' if note else '') + '</a></li>'


def group(title, lines, open_=True):
    return f'<details{" open" if open_ else ""}><summary>{title}</summary><ol>{"".join(lines)}</ol></details>'


def chapter(c):
    named = re.match('Caput|Appendix', c['label'] or '')
    title = (c.get('short') or c['title']) if named else (c['title'] if c['label'] == c['title'] else f"{c['label']}: {c['short']}")
    return line(c['id'], c['number'] if named else '', title, 'draft' if c.get('status') and c['status'] != 'Done' else '')


NAMES = r'\b(newton|einstein|dios|minkowski|weyl|lorentz|michelson|santo tomás|aristóteles|urbano|luna)\b'


def calm(s):
    """Capitals to lower case, as calm() in app.js."""
    def part(p):
        letters = ''.join(ch for ch in p if ch.isalpha())
        if len(letters) < 4 or letters != letters.upper():
            return p
        low = p.lower(); i = next(k for k, ch in enumerate(low) if ch.isalpha())
        return re.sub(NAMES, lambda m: m.group(0).title(), low[:i] + low[i].upper() + low[i + 1:])
    return ''.join(part(p) for p in re.split(r'(?<=[.:·] )', str(s or '')))


mnp = group('Part One: the theories, 1600&ndash;1935', [chapter(c) for c in text if c['part'] == 'pars1']) + \
    group('Part Two: 1935&ndash;1955, and the appendices', [chapter(c) for c in text if c['part'] == 'pars2'])
arts = lambda xs: [line(a['id'], a.get('num') or '', a['title']) for a in xs]
urb = f'<ol class="ix-lone">{line("INTRO", "", "General introduction")}</ol>' + \
    ''.join(group(f'Chapter {r}: {w}', arts(c['arts'])) for r, w, c in zip(('I', 'II', 'III'), ('space', 'time', 'motion'), book['caps'])) + \
    group('Appendix: reply to a critic', arts(book['apendice']['arts']), False) + \
    group('The articles in <i>Divus Thomas</i>, 1925&ndash;27', [line(m['id'], m['id'], m.get('t') or calm(m['es_t']), 'p. ' + str(m['pp']).replace('libro pp. ', '') if m.get('pp') else '') for d in dt['docs'] for m in d['mods']], False)
# on a phone the groups start closed; this runs before the first paint, so nothing jumps
fold = "<script>if(matchMedia('(max-width: 700px)').matches)document.querySelectorAll('#%s details').forEach(function(d){d.open=false})</script>"
p = os.path.join(S, 'index.html'); t = open(p, encoding='utf-8').read()
for name, el, body in (('MNP', 'mnp-index', mnp), ('URB', 'urb-index', urb)):
    mark = f'<div class="leaf-index" id="{el}"><!--{name}-INDEX--></div>'
    assert t.count(mark) == 1, f'{mark} not found once in index.html'
    t = t.replace(mark, f'<div class="leaf-index" id="{el}" data-built="yes">{body}{fold % el}</div>')
open(p, 'w', encoding='utf-8').write(t)
print(f'site_index: {t.count("href=" + chr(34) + "#read/")} links written into the first page')
