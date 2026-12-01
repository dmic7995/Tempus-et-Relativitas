#!/usr/bin/env python3
"""web_export.py -- the full text of Mensura, Numerus, Pondus for the site's reader.

Run after ./build.sh (it needs the .aux files and PDFs of both Parts):

    python3 web_export.py [outdir]          # default outdir: web/

Writes <outdir>/mensura_text.json and <outdir>/fig/<part>-<n>.png.

Nothing is typed by hand: the text is converted from the chapter sources with
pandoc; equation, figure, section and experiment numbers, citations and page
numbers come from the build's .aux files; fitted values from figdata/ (as
\\regval prints them); the figures are cut out of the typeset PDF at the
positions recorded by the zref hook in preamble.tex. Mathematics is passed to
MathJax unchanged.
"""
import json, os, re, subprocess, sys
from html import escape

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'web')
PARTS = [('pars1', 'Mensura_Numerus_Pondus_Pars_Prima.pdf', 'Pars Prima'),
         ('pars2', 'Mensura_Numerus_Pondus_Pars_Secunda.pdf', 'Pars Secunda')]
DPI = 144
SITE_PDF = 'pdf/'          # where the Pages job puts the PDFs (and web/ beside them)
SITE_FIG = 'pdf/web/fig/'
SP_TO_BP = 72.0 / 72.27 / 65536.0
SKIP_FILES = {'preamble', 'front_common', 'front1', 'front2', 'colophon', 'appsetup'}


# ----------------------------------------------------------------- helpers
def read(p):
    with open(os.path.join(HERE, p), encoding='utf-8') as f:
        return f.read()


def strip_comments(s):
    return '\n'.join(re.sub(r'(?<!\\)%.*$', '', ln) for ln in s.split('\n'))


def arg(s, i, open_='{', close='}'):
    """Balanced group starting at s[i] (skipping spaces). Returns (content, end_index) or (None, i)."""
    j = i
    while j < len(s) and s[j] in ' \t\n':
        j += 1
    if j >= len(s) or s[j] != open_:
        return None, i
    depth, k = 0, j
    while k < len(s):
        c = s[k]
        if c == '\\':
            k += 2; continue
        if c == open_:
            depth += 1
        elif c == close:
            depth -= 1
            if depth == 0:
                return s[j + 1:k], k + 1
        k += 1
    return None, i


def replace_cmd(s, name, n, fn, opt=False):
    r"""Replace \name[opt]{a1}..{an} by fn(opt, *args)."""
    out, i, pat = [], 0, re.compile(r'\\' + name + r'(?![A-Za-z])\*?')
    while True:
        m = pat.search(s, i)
        if not m:
            out.append(s[i:]); break
        out.append(s[i:m.start()])
        j, o = m.end(), None
        if opt:
            o, j2 = arg(s, j, '[', ']')
            if o is not None:
                j = j2
        args, ok = [], True
        for _ in range(n):
            a, j2 = arg(s, j)
            if a is None:
                ok = False; break
            args.append(a); j = j2
        if not ok:
            out.append(s[m.start():m.end()]); i = m.end(); continue
        out.append(fn(o, *args)); i = j
    return ''.join(out)


def find_env(s, name, start=0):
    """(begin_index, body_start, body_end, end_index) of the first \\begin{name} at or after start, nesting-aware."""
    b = s.find('\\begin{' + name + '}', start)
    if b < 0:
        return None
    depth, k = 0, b
    tag_b, tag_e = '\\begin{' + name + '}', '\\end{' + name + '}'
    while True:
        nb, ne = s.find(tag_b, k), s.find(tag_e, k)
        if ne < 0:
            return None
        if 0 <= nb < ne:
            depth += 1; k = nb + len(tag_b)
        else:
            depth -= 1
            if depth == 0:
                return b, b + len(tag_b), ne, ne + len(tag_e)
            k = ne + len(tag_e)


def expand_inputs(src, seen=None):
    seen = seen or set()

    def rep(m):
        name = m.group(1).strip()
        base = name[:-4] if name.endswith('.tex') else name
        if base in SKIP_FILES or base in seen:
            return ''
        path = base + '.tex'
        if not os.path.exists(os.path.join(HERE, path)):
            return ''
        if base.startswith('figdata/') and not base.endswith('_rows'):
            return ''
        return expand_inputs(strip_comments(read(path)), seen | {base})
    return re.sub(r'\\input\{([^}]+)\}', rep, src)


# ----------------------------------------------------------------- build data
def load_aux(part):
    t = read(part + '.aux')
    labels = {}
    for m in re.finditer(r'\\newlabel\{([^}]+)\}\{\{((?:[^{}]|\{[^{}]*\})*)\}\{([^{}]*)\}', t):
        labels.setdefault(m.group(1), (m.group(2), m.group(3)))
    bib = dict(re.findall(r'\\bibcite\{([^}]+)\}\{([^}]+)\}', t))
    figs = {}
    for m in re.finditer(r'\\zref@newlabel\{mxf([tbc])(\d+)\}\{\\posx\{(\d+)\}\\posy\{(\d+)\}\\abspage\{(\d+)\}\\mxfigno\{([^}]*)\}\}', t):
        figs.setdefault(int(m.group(2)), {})[m.group(1)] = (int(m.group(3)), int(m.group(4)), int(m.group(5)), m.group(6))
    return labels, bib, figs


def load_regvals():
    vals = {}
    d = os.path.join(HERE, 'figdata')
    for f in os.listdir(d):
        if f.endswith('.tex'):
            t = open(os.path.join(d, f), encoding='utf-8').read()
            for m in re.finditer(r'\\regdef\{([^}]*)\}\{([^}]*)\}', t):
                v, _ = arg(t, m.end())          # the value may itself contain braces, e.g. 10^{-7}
                if v is not None:
                    vals[(m.group(1), m.group(2))] = v
    return vals


def pdf_dests(pdf):
    """named destination -> physical page."""
    out = subprocess.run(['pdfinfo', '-dests', pdf], capture_output=True, text=True, cwd=HERE).stdout
    d = {}
    for ln in out.splitlines():
        m = re.match(r'\s*(\d+)\s+\[.*?\]\s+"(.*)"', ln)
        if m:
            d[m.group(2)] = int(m.group(1))
    return d


def textwidth_bp():
    g = read('preamble.tex')
    geo = dict(re.findall(r'(paperwidth|inner|outer)=([\d.]+)in', g))
    return (float(geo['paperwidth']) - float(geo['inner']) - float(geo['outer'])) * 72


def page_size(pdf):
    out = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True, cwd=HERE).stdout
    m = re.search(r'Page size:\s+([\d.]+) x ([\d.]+)', out)
    return float(m.group(1)), float(m.group(2))


# ----------------------------------------------------------------- conversion
class Converter:
    def __init__(self, part, pdf, labels, bib, bibtext, regvals, dests, figs, tw, psize):
        self.part, self.pdf, self.labels, self.bib, self.bibtext = part, pdf, labels, bib, bibtext
        self.regvals, self.dests, self.figs, self.tw, self.psize = regvals, dests, figs, tw, psize
        self.math, self.fig_counter = [], 0
        self.figout = []

    # references -----------------------------------------------------------
    def num(self, key):
        v = self.labels.get(key) or self.other_labels.get(key)
        if not v:
            return '??'
        n = re.sub(r'\\[A-Za-z]+\s*', '', v[0]).replace('{', '').replace('}', '')
        return n or '??'

    def regval(self, a, b):
        return self.regvals.get((a, b), '??')

    def resolve_refs(self, s, in_math=False):
        s = replace_cmd(s, 'regval', 2, lambda o, a, b: self.regval(a, b))
        s = replace_cmd(s, 'eqref', 1, lambda o, k: f'({self.num(k)})')
        s = replace_cmd(s, 'ref', 1, lambda o, k: self.num(k))
        s = replace_cmd(s, 'pageref', 1, lambda o, k: (self.labels.get(k) or self.other_labels.get(k) or ('', '??'))[1])
        return s

    # mathematics ----------------------------------------------------------
    def stash(self, tex, display):
        tex = self.resolve_refs(tex, True)
        self.math.append((tex, display))
        return f'MXMATH{"D" if display else "I"}{len(self.math) - 1}Z'

    def protect_math(self, s):
        envs = ['equation', 'equation*', 'align', 'align*', 'gather', 'gather*', 'multline', 'multline*', 'eqnarray']
        for env in envs:
            while True:
                f = find_env(s, env)
                if not f:
                    break
                b, bs, be, e = f
                body = s[bs:be]
                lines = re.split(r'(\\\\)', body) if env.startswith(('align', 'gather', 'eqnarray')) else [body]
                body2 = ''.join(re.sub(r'\\label\{([^}]+)\}', lambda m: f'\\tag{{{self.num(m.group(1))}}}', ln) for ln in lines)
                if env in ('equation', 'equation*', 'multline', 'multline*'):
                    tex = '\\[' + body2.strip() + '\\]'
                else:
                    inner = env.rstrip('*').replace('eqnarray', 'align')
                    tex = '\\begin{' + inner + '*}' + body2 + '\\end{' + inner + '*}' if '\\tag' not in body2 else \
                        '\\begin{' + inner + '}' + re.sub(r'\\\\(?![^\\]*\\tag)', r'\\\\', body2) + '\\end{' + inner + '}'
                    if '\\tag' in body2:
                        # rows without a label: no number
                        rows = body2.split('\\\\')
                        rows = [r if '\\tag' in r else r + '\\nonumber' for r in rows]
                        tex = '\\begin{' + inner + '}' + '\\\\'.join(rows) + '\\end{' + inner + '}'
                s = s[:b] + '\n\n' + self.stash(tex, True) + '\n\n' + s[e:]
        s = re.sub(r'(?<!\\)\\\[(.+?)\\\]', lambda m: '\n\n' + self.stash('\\[' + m.group(1) + '\\]', True) + '\n\n', s, flags=re.S)
        s = re.sub(r'(?<!\\)\$\$(.+?)\$\$', lambda m: '\n\n' + self.stash('\\[' + m.group(1) + '\\]', True) + '\n\n', s, flags=re.S)
        s = re.sub(r'(?<!\\)\$(.+?)(?<!\\)\$', lambda m: self.stash('\\(' + m.group(1) + '\\)', False), s, flags=re.S)
        s = re.sub(r'(?<!\\)\\\((.+?)\\\)', lambda m: self.stash('\\(' + m.group(1) + '\\)', False), s, flags=re.S)
        return s

    # figures --------------------------------------------------------------
    def figure(self, body):
        self.fig_counter += 1
        k = self.fig_counter
        cap, _ = arg(body, body.find('\\caption') + len('\\caption')) if '\\caption' in body else (None, 0)
        if cap is None and '\\caption' in body:
            o, j = arg(body, body.find('\\caption') + len('\\caption'), '[', ']')
            cap, _ = arg(body, j)
        lab = re.search(r'\\label\{([^}]+)\}', body)
        pos = self.figs.get(k, {})
        num = pos.get('b', (0, 0, 0, ''))[3]
        if lab and self.num(lab.group(1)) not in ('??', num):
            raise SystemExit(f'{self.part}: figure order mismatch at figure {k}: label {lab.group(1)} = '
                             f'{self.num(lab.group(1))}, position record says {num}')
        img = self.crop(k, pos) if 't' in pos and 'b' in pos else None
        page = pos.get('b', (0, 0, 0, ''))[2]
        self.figout.append({'n': k, 'number': num, 'img': img, 'page': page})
        return f'\n\nMXFIGOPEN{k}Z\n\n' + (cap or '') + '\n\nMXFIGCLOSEZ\n\n'

    def crop(self, k, pos):
        (xt, yt, pt, _), (xb, yb, pb, _) = pos['t'], pos['b']
        if 'c' in pos and pos['c'][2] == pt:
            yb = pos['c'][1]          # stop above the caption, which the reader shows as text
        if pt != pb:
            return None
        pw, ph = self.psize
        top = ph - yt * SP_TO_BP - 4
        bot = ph - yb * SP_TO_BP + (2 if 'c' in pos else 7)
        left = min(xt, xb) * SP_TO_BP - 6
        sc = DPI / 72.0
        name = f'{self.part}-{k}'
        os.makedirs(os.path.join(OUT, 'fig'), exist_ok=True)
        subprocess.run(['pdftoppm', '-f', str(pt), '-l', str(pt), '-r', str(DPI), '-singlefile', '-png',
                        '-x', str(int(left * sc)), '-y', str(int(top * sc)),
                        '-W', str(int((self.tw + 12) * sc)), '-H', str(int((bot - top) * sc)),
                        os.path.join(HERE, self.pdf), os.path.join(OUT, 'fig', name)], check=True)
        return SITE_FIG + f'{name}.png'

    # boxes and commands ---------------------------------------------------
    def boxes(self, s):
        exp_no = {'experimentum': 0, 'usus': 0, 'opus': 0}

        def env_loop(s, name, nargs, title_fn, opt_after=False, opt_before=False):
            while True:
                f = find_env(s, name)
                if not f:
                    return s
                b, bs, be, e = f
                j, args, o = bs, [], None
                if opt_before:
                    o, j2 = arg(s, j, '[', ']')
                    if o is not None:
                        j = j2
                for _ in range(nargs):
                    a, j2 = arg(s, j)
                    if a is None:
                        break
                    args.append(a); j = j2
                if opt_after:
                    o2, j2 = arg(s, j, '[', ']')
                    if o2 is not None:
                        o, j = o2, j2
                title = title_fn(o, *args)
                inner = s[j:be]
                s = s[:b] + f'\n\nMXOPEN{name}Z\n\nMXTITLE {title} MXTITLEEND\n\n' + inner + '\n\nMXCLOSEZ\n\n' + s[e:]

        s = env_loop(s, 'aeq', 2, lambda o, t, w: f'{t} \\textup{{({w})}}')
        s = env_loop(s, 'exemplum', 1, lambda o, t: f'Exemplum: {t}')

        def exp_title(kind, word):
            def f(o, t, *rest):
                exp_no[kind] += 1
                tag = f' [{o}]' if o else ''
                return f'{word} {self.chap_num + "." if self.chap_num else ""}{exp_no[kind]}: {t}{tag}'
            return f
        s = env_loop(s, 'experimentum', 1, exp_title('experimentum', 'Experimentum'), opt_after=True)
        s = env_loop(s, 'usus', 2, lambda o, t, w: exp_title('usus', 'Usus')(None, t) + f' ({w})')
        s = env_loop(s, 'opus', 1, exp_title('opus', 'Opus'), opt_after=True)
        s = env_loop(s, 'thomistica', 1, lambda o, t: f'Ratio Thomistica: {t}')
        s = env_loop(s, 'notanda', 0, lambda o: 'Notanda pro Philosopho')
        for th, word in [('theorema', 'Theorema'), ('postulatum', 'Postulatum'), ('definitio', 'Definitio'),
                         ('scholium', 'Scholium'), ('lemma', 'Lemma'), ('corollarium', 'Corollarium')]:
            s = env_loop(s, th, 0, lambda o, word=word: word + (f' ({o})' if o else ''), opt_before=True)
        s = env_loop(s, 'proof', 0, lambda o: (o or 'Demonstratio'), opt_before=True)
        return s

    def commands(self, s):
        s = replace_cmd(s, 'caput', 5, self.caput)
        s = replace_cmd(s, 'epilogus', 5, self.caput)
        s = replace_cmd(s, 'chapter', 1, lambda o, t: self.set_title(t, t) or '', opt=True)
        s = replace_cmd(s, 'fs', 2, lambda o, a, b: f'\n\nMXFONS {a}\n\nMXSENSUS {b}\n\n')
        s = replace_cmd(s, 'fonsnote', 2, lambda o, a, b: f'\n\nMXFONS {a}\n\nMXSENSUS {b}\n\n')
        s = replace_cmd(s, 'quaestio', 2, lambda o, a, b: f'\n\nMXQUAESTIO \\emph{{{a}}} {b}\n\n')
        s = replace_cmd(s, 'initium', 2, lambda o, a, b: a + b)
        s = replace_cmd(s, 'inpraeparatione', 1, lambda o, n: f'\n\n\\emph{{In praeparatione: this section will be written in Phase {n} of the plan of work.}}\n\n')
        s = replace_cmd(s, 'cite', 1, lambda o, k: 'MXCITE' + (k + '|' + (o or '')).encode('utf-8').hex() + 'Z', opt=True)
        s = replace_cmd(s, 'doi', 1, lambda o, d: f'\\href{{https://doi.org/{d}}}{{doi:{d}}}')
        for c in ('textgreek', 'Rx', 'textup', 'mbox', 'hbox', 'textnormal', 'nolinkurl'):
            s = replace_cmd(s, c, 1, lambda o, x: x)
        for c in ('addcontentsline', 'markboth'):
            s = replace_cmd(s, c, 3 if c == 'addcontentsline' else 2, lambda o, *a: '')
        for c in ('vspace', 'hspace', 'needspace', 'color', 'pagecolor', 'setlength', 'addtocontents', 'enlargethispage',
                  'pgfmathsetmacro', 'renewcommand', 'titleformat', 'setcounter', 'label', 'index'):
            s = replace_cmd(s, c, 2 if c in ('setlength', 'addtocontents', 'pgfmathsetmacro', 'renewcommand', 'setcounter') else 1, lambda o, *a: '')
        for lp in ('propositum', 'apparatus', 'modus', 'observationes', 'calculatio', 'cautiones', 'connexio', 'opusmodus', 'materia', 'usura'):
            word = lp.capitalize()
            s = re.sub(r'\\' + lp + r'(?![A-Za-z])\s*', f'\n\n\\\\textbf{{{word}.}} ', s)
        s = re.sub(r'\\labpart\{([^}]*)\}', r'\n\n\\textbf{\1.} ', s)
        s = re.sub(r'\\divider\b', '\n\nMXHRZ\n\n', s)
        s = re.sub(r'\\S(?![A-Za-z])\s*', '§', s)
        s = re.sub(r'\\(fellsc|fell|fraktur|scriptsize|tiny|footnotesize|small|normalsize|large|Large|itshape|upshape|bfseries|'
                   r'centering|raggedright|raggedleft|noindent|indent|smallskip|medskip|bigskip|par|phantomsection|clearpage|'
                   r'newpage|selectfont|linebreak|nopagebreak|pagebreak|protect|ignorespaces|null|relax|specimennote|cross)(?![A-Za-z])\s*', ' ', s)
        return s

    def set_title(self, short, long):
        self.title, self.short = long, short

    def caput(self, o, short, long, latin, douay, cit):
        self.set_title(short, long)
        self.epigraph = {'latin': latin, 'douay': douay, 'citation': cit}
        return ''

    def tables(self, s):
        s = re.sub(r'\\begin\{obstab\}\{([^}]*)\}', lambda m: '\\begin{tabular}{' + m.group(1) + '}\\toprule ', s)
        s = s.replace('\\end{obstab}', '\\\\\\bottomrule\\end{tabular}\n\n\\emph{Specimen readings.}\n\n')
        s = re.sub(r'\\begin\{tabularx\}\{[^}]*\}\{([^}]*)\}', lambda m: '\\begin{tabular}{' + re.sub(r'[X]', 'l', re.sub(r'>\{[^}]*\}', '', m.group(1))) + '}', s)
        s = s.replace('\\end{tabularx}', '\\end{tabular}')
        s = re.sub(r'\\begin\{tabular\}\{([^}]*)\}', lambda m: '\\begin{tabular}{' + re.sub(r'p\{[^}]*\}|>\{[^}]*\}|<\{[^}]*\}|@\{[^}]*\}|!\{[^}]*\}|\|', lambda q: 'l' if q.group(0).startswith('p') else '', m.group(1)) + '}', s)
        for env in ('center', 'minipage', 'table', 'flushleft', 'flushright', 'multicols'):
            s = re.sub(r'\\begin\{' + env + r'\}(\[[^\]]*\])?(\{[^}]*\})?', '\n\n', s)
            s = s.replace('\\end{' + env + '}', '\n\n')
        return s

    # whole chapter ---------------------------------------------------------
    def convert(self, src, cid, chap_num):
        self.math, self.title, self.short, self.epigraph, self.chap_num = [], None, None, None, chap_num
        self.figout = []
        s = src
        # figures first (their captions keep math and refs)
        while True:
            f = find_env(s, 'figure') or find_env(s, 'figure*')
            if not f:
                break
            b, bs, be, e = f
            s = s[:b] + self.figure(s[bs:be]) + s[e:]
        # free-standing diagrams
        for env in ('tikzpicture', 'circuitikz'):
            while True:
                f = find_env(s, env)
                if not f:
                    break
                b, bs, be, e = f
                s = s[:b] + ' MXDIAGRAMZ ' + s[e:]
        s = re.sub(r'\\S(?![A-Za-z])\s*', '§', s)
        s = self.protect_math(s)
        s = self.resolve_refs(s)
        s = self.commands(s)
        s = self.boxes(s)
        s = self.tables(s)
        html = subprocess.run(['pandoc', '-f', 'latex', '-t', 'html', '--wrap=none', f'--id-prefix={cid.lower()}-'],
                              input=s, capture_output=True, text=True, check=True).stdout
        return self.post(html, cid)

    def post(self, h, cid):
        pdfname = self.pdf
        h = re.sub(r'<p>\s*MXOPEN(\w+)Z\s*</p>', lambda m: f'<div class="mx-box mx-{m.group(1)}">', h)
        h = re.sub(r'<p>\s*MXCLOSEZ\s*</p>', '</div>', h)
        h = re.sub(r'<p>\s*MXTITLE (.*?) MXTITLEEND\s*</p>', r'<div class="mx-box-title">\1</div>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXFONS (.*?)</p>', r'<p class="mx-fons"><span class="mx-lbl">Fons.</span> \1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXSENSUS (.*?)</p>', r'<p class="mx-sensus"><span class="mx-lbl">Sensus.</span> \1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXQUAESTIO (.*?)</p>', r'<p class="mx-quaestio">\1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXHRZ\s*</p>', '<hr class="mx-divider">', h)
        figmap = {f['n']: f for f in self.figout}

        def fig_open(m):
            f = figmap[int(m.group(1))]
            img = f'<img src="{f["img"]}" alt="Figura {escape(f["number"])}" loading="lazy">' if f['img'] else ''
            link = f'<a class="mx-pdf" href="{SITE_PDF}{pdfname}#page={f["page"]}" target="_blank" rel="noopener">PDF p. {f["page"]}</a>' if f['page'] else ''
            return f'<figure class="mx-fig">{img}<figcaption><span class="mx-lbl">Figura {escape(f["number"])}.</span> '.replace('</figcaption>', '') + f'<!--fig{f["n"]}-->' + (link and f'<!--link:{link}-->')
        h = re.sub(r'<p>\s*MXFIGOPEN(\d+)Z\s*</p>', fig_open, h)
        h = re.sub(r'<!--link:(.*?)-->(.*?)<p>\s*MXFIGCLOSEZ\s*</p>', lambda m: m.group(2) + ' ' + m.group(1) + '</figcaption></figure>', h, flags=re.S)
        h = re.sub(r'(<!--fig\d+-->)(.*?)<p>\s*MXFIGCLOSEZ\s*</p>', lambda m: m.group(2) + '</figcaption></figure>', h, flags=re.S)
        h = h.replace('MXDIAGRAMZ', f'<span class="mx-diagram">[diagram: see the PDF]</span>')

        def cite(m):
            keys, opt = bytes.fromhex(m.group(1)).decode('utf-8').split('|', 1)
            opt = opt.replace('~', '\u00a0')
            keys = [k.strip() for k in keys.split(',') if k.strip()]
            b = lambda k: self.bib.get(k) or self.other_bib.get(k, '?')
            nums = [b(k) for k in keys]
            tip = ' | '.join(f'[{b(k)}] {self.bibtext.get(k, k)}' for k in keys)
            inner = ', '.join(nums) + (f', {opt}' if opt else '')
            return f'<span class="mx-cite" title="{escape(tip, quote=True)}">[{inner}]</span>'
        h = re.sub(r'MXCITE([0-9a-f]+)Z', cite, h)

        def math(m):
            tex, display = self.math[int(m.group(2))]
            t = escape(tex, quote=False)
            return f'<div class="mx-math">{t}</div>' if display else t
        h = re.sub(r'<p>\s*MXMATH(D)(\d+)Z\s*</p>', math, h)
        h = re.sub(r'MXMATH([DI])(\d+)Z', math, h)
        # number the sections as the PDF does
        secs, n = [], getattr(self, 'sec_start', 0)

        def sec(m):
            nonlocal n
            lvl, attrs, title = m.group(1), m.group(2), m.group(3)
            idm = re.search(r'id="([^"]+)"', attrs)
            sid = idm.group(1) if idm else f'{cid.lower()}-s{len(secs)}'
            if lvl == '1':
                n += 1
                label = f'{self.chap_num}.{n}' if self.chap_num and 'unnumbered' not in attrs else ''
                plain = re.sub('<[^>]+>', '', title)
                plain = re.sub(r'\\\((.*?)\\\)', lambda q: re.sub(r'\\[A-Za-z]+\s*|[{}]', '', q.group(1)), plain)  # \(c\) -> c
                secs.append({'id': sid, 'title': (label + '  ' if label else '') + plain})
                return f'<h3 id="{sid}">{(label + " ") if label else ""}{title}</h3>'
            return f'<h{int(lvl) + 2} id="{sid}">{title}</h{int(lvl) + 2}>'
        h = re.sub(r'<h([1-4])([^>]*)>(.*?)</h\1>', sec, h, flags=re.S)
        if '??' in re.sub(r'<[^>]+>', '', h):
            pass
        return h, secs


def inline_html(tex, plain=False):
    """A short piece of LaTeX (title, epigraph) as inline HTML or plain text."""
    if not tex:
        return tex
    tex = re.sub(r'\\(textup|Rx|textgreek)\{', '{', tex)
    out = subprocess.run(['pandoc', '-f', 'latex', '-t', 'plain' if plain else 'html', '--wrap=none'],
                         input=tex, capture_output=True, text=True).stdout.strip()
    return re.sub(r'^<p>(.*)</p>$', r'\1', out, flags=re.S)


# ----------------------------------------------------------------- driver
def bibliography():
    """key -> plain-text reference, for citation tooltips."""
    src = strip_comments(read('bib.tex'))
    out = {}
    for m in re.finditer(r'\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}(.*?)(?=\\bibitem|\\end\{thebibliography\})', src, flags=re.S):
        t = m.group(2)
        t = re.sub(r'\$\\rightarrow\$', '→', t)
        t = re.sub(r'\\(emph|textit|textsc|textbf|url|nolinkurl)\{([^}]*)\}', r'\2', t)
        t = re.sub(r'\\href\{[^}]*\}\{([^}]*)\}', r'\1', t)
        t = re.sub(r'\\[a-zA-Z]+\s*|[{}~]', lambda q: ' ' if q.group(0) == '~' else '', t)
        out[m.group(1)] = re.sub(r'\s+', ' ', t).strip()
    return out


def chapters_of(part):
    master = strip_comments(read(part + '.tex'))
    main = master.split('\\startmainmatter', 1)[1]
    return [f for f in re.findall(r'\\input\{([^}]+)\}', main) if f not in SKIP_FILES and f != 'fontes1' and f != 'fontes2']


def phase_status():
    ph = json.load(open(os.path.join(ROOT, 'data', 'mensura_phases.json'), encoding='utf-8'))
    st = {}
    for p in ph['phases']:
        m = re.match(r'treatise/([\w-]+)\.tex', p.get('deliverable', ''))
        if m:
            st.setdefault(m.group(1), (p['phase'], p['status'], p['work']))
    return st


def main():
    os.makedirs(OUT, exist_ok=True)
    regvals, bibtext, status = load_regvals(), bibliography(), phase_status()
    tw = textwidth_bp()
    out = {'generated_by': 'treatise/web_export.py', 'commit': os.environ.get('GITHUB_SHA', ''), 'pdf_base': SITE_PDF,
           'note': 'Converted from the chapter sources after the build; figures cut from the typeset PDF.',
           'parts': [], 'chapters': []}
    for part, pdf, pname in PARTS:
        labels, bib, figs = load_aux(part)
        dests = pdf_dests(pdf)
        psize = page_size(pdf)
        conv = Converter(part, pdf, labels, bib, bibtext, regvals, dests, figs, tw, psize)
        other = load_aux('pars2' if part == 'pars1' else 'pars1')
        conv.other_labels, conv.other_bib = other[0], other[1]
        out['parts'].append({'part': part, 'name': pname, 'pdf': pdf})
        chap_counter = 0
        app_counter = 0
        for f in chapters_of(part):
            src = expand_inputs(strip_comments(read(f + '.tex')), {f})
            numbered = '\\caput' in src
            own_heading = numbered or '\\epilogus' in src or re.search(r'\\chapter\*?[\[{]', src)
            prev = out['chapters'][-1] if out['chapters'] and out['chapters'][-1]['part'] == part else None
            if not own_heading and prev:
                # a file without a chapter heading continues the previous chapter (e.g. primerX: App. C, §§9-15)
                conv.sec_start = len(prev['sections'])
                html, secs = conv.convert(src, prev['id'] + '-' + f, prev['number'])
                conv.sec_start = 0
                prev['html'] += html
                prev['sections'] += secs
                prev['figures'] += len(conv.figout)
                prev['words'] += len(re.findall(r'[A-Za-zÀ-ÿ]{2,}', re.sub(r'<[^>]+>|\\\(.*?\\\)', ' ', html)))
                prev['file'] += f' + {f}.tex'
                print(f'{part}   + {f}.tex continues {prev["label"]} ({len(secs)} sections)')
                continue
            if part == 'pars1' and numbered:
                chap_counter += 1
                roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'][chap_counter - 1]
                cnum, cid = roman, f'MNP-CAP-{roman}'
            elif part == 'pars2' and numbered and f != 'epilogus':
                app_counter += 1
                cnum = 'ABCDEFGHIJ'[app_counter - 1]
                cid = f'MNP-APP-{cnum}'
            elif f == 'epilogus':
                cnum, cid = 'Ep', 'MNP-EPILOGUS'
            else:
                cnum, cid = '', f'MNP-{f.upper()}'
            html, secs = conv.convert(src, cid, cnum if cnum != 'Ep' else 'Ep')
            title = inline_html(conv.title, plain=True) or f
            short = inline_html(conv.short, plain=True) if conv.short else title
            epi = {k: inline_html(v) for k, v in conv.epigraph.items()} if conv.epigraph else None
            ph = status.get(f)
            page = None
            if part == 'pars1' and numbered:
                page = dests.get(f'chapter.{chap_counter}')
            elif part == 'pars2' and numbered and f != 'epilogus':
                page = dests.get(f'appendix.{cnum}')
            if page is None:      # unnumbered: the starred chapter whose page carries the title
                words = re.findall(r'[A-Za-z]{4,}', title)[:3]
                for key, pg in sorted(((k, v) for k, v in dests.items() if k.startswith('chapter*.')), key=lambda kv: kv[1]):
                    txt = subprocess.run(['pdftotext', '-f', str(pg), '-l', str(pg), pdf, '-'], capture_output=True, text=True, cwd=HERE).stdout
                    if words and all(w in txt for w in words):
                        page = pg; break
            label = (f'Caput {cnum}' if part == 'pars1' and cnum else f'Appendix {cnum}' if cnum and cnum != 'Ep' else
                     'Epilogus' if cnum == 'Ep' else title)
            words = len(re.findall(r'[A-Za-zÀ-ÿ]{2,}', re.sub(r'<[^>]+>|\\\(.*?\\\)', ' ', html)))
            out['chapters'].append({
                'id': cid, 'part': part, 'file': f'{f}.tex', 'label': label, 'number': cnum,
                'title': title, 'short': short, 'epigraph': epi,
                'phase': ph[0] if ph else None, 'status': ph[1] if ph else None,
                'pdf': pdf, 'pdf_page': page, 'sections': secs,
                'figures': len(conv.figout), 'words': words, 'html': html})
            print(f'{part} {label:14s} {title[:50]:50s} {words:6d} words, {len(secs):2d} sections, {len(conv.figout):2d} figures')
    with open(os.path.join(OUT, 'mensura_text.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False)
    print(f'web_export: {len(out["chapters"])} chapters -> {os.path.relpath(OUT, HERE)}/mensura_text.json')


if __name__ == '__main__':
    main()
