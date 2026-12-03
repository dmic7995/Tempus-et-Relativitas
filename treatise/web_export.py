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
FRONT_LABEL = {'proem': 'Proœmium', 'admonitio': 'Admonitio', 'fontes1': 'Fontes'}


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
_LINES = {}


def written_picture_end(src):
    """True if file:line names a line of the sources that ends a tikzpicture or circuitikz written in the text."""
    if not src or ':' not in src:
        return False
    f, _, n = src.rpartition(':')
    if not n.isdigit() or not os.path.exists(os.path.join(HERE, f)):
        return False
    if f not in _LINES:
        _LINES[f] = read(f).split('\n')
    lines = _LINES[f]
    k = int(n) - 1
    return 0 <= k < len(lines) and re.search(r'\\end\{(tikzpicture|circuitikz)\}', lines[k]) is not None


def load_aux(part):
    t = read(part + '.aux')
    labels = {}
    for m in re.finditer(r'\\newlabel\{([^}]+)\}\{\{((?:[^{}]|\{[^{}]*\})*)\}\{([^{}]*)\}', t):
        labels.setdefault(m.group(1), (m.group(2), m.group(3)))
    bib = dict(re.findall(r'\\bibcite\{([^}]+)\}\{([^}]+)\}', t))
    dias = {}
    for m in re.finditer(r'\\zref@newlabel\{mxd([be])(\d+)\}\{\\posx\{(\d+)\}\\posy\{(\d+)\}\\abspage\{(\d+)\}\\mxfigno\{[^}]*\}'
                         r'\\mxh\{([\d.]+)pt\}(?:\\mxsrc\{([^}]*)\})?\}', t):
        if not written_picture_end(m.group(7)):
            continue          # a picture a package drew for itself (a box frame, an ornament), not one in the text
        dias.setdefault(int(m.group(2)), {})[m.group(1)] = (int(m.group(3)), int(m.group(4)), int(m.group(5)), float(m.group(6)))
    figs = {}
    for m in re.finditer(r'\\zref@newlabel\{mxf([tbc])(\d+)\}\{\\posx\{(\d+)\}\\posy\{(\d+)\}\\abspage\{(\d+)\}\\mxfigno\{([^}]*)\}\}', t):
        figs.setdefault(int(m.group(2)), {})[m.group(1)] = (int(m.group(3)), int(m.group(4)), int(m.group(5)), m.group(6))
    for m in re.finditer(r'\\zref@newlabel\{mxf([tbc])(\d+)\}\{\\posx\{(\d+)\}\\posy\{(\d+)\}\\abspage\{(\d+)\}\\mxfigno\{([^}]*)\}\\mxh', t):
        figs.setdefault(int(m.group(2)), {}).setdefault(m.group(1), (int(m.group(3)), int(m.group(4)), int(m.group(5)), m.group(6)))
    figs['_dias'] = dias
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


def lab_labels():
    """\\propositum -> 'Propositum', \\calculatio -> 'Calculatio et Eventus', ... as defined in parts.tex."""
    return dict(re.findall(r'\\newcommand\\(\w+)\{\\labpart\{([^}]*)\}\}', read('parts.tex')))


def colspec(spec):
    """A LaTeX column specification reduced to l/c/r letters pandoc understands."""
    out, i = [], 0
    while i < len(spec):
        ch = spec[i]
        if ch in 'lcr':
            out.append(ch); i += 1
        elif ch in 'pmbX' or ch == 'S':
            out.append('l'); i += 1
            if i < len(spec) and spec[i] == '{':
                _, i = arg(spec, i)
        elif ch in '@!><':
            i += 1
            if i < len(spec) and spec[i] == '{':
                _, i = arg(spec, i)
        elif ch == '*':
            n, j = arg(spec, i + 1); inner, j = arg(spec, j)
            out.extend(colspec(inner) * int(n)); i = j
        else:
            i += 1
    return ''.join(out) or 'l'


# ----------------------------------------------------------------- conversion
class Converter:
    def __init__(self, part, pdf, labels, bib, bibtext, regvals, dests, figs, tw, psize):
        self.part, self.pdf, self.labels, self.bib, self.bibtext = part, pdf, labels, bib, bibtext
        self.regvals, self.dests, self.figs, self.tw, self.psize = regvals, dests, figs, tw, psize
        self.math, self.fig_counter, self.dia_counter = [], 0, 0
        # the colophon is the last page of each Part and is not exported; its seal is not a diagram
        self.npages = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
        self.labs = lab_labels()
        # pictures outside figures: taller than an ornament, in the main matter, in document order
        dias = figs.pop('_dias', {})
        first = min([p for k, p in dests.items() if k.startswith('chapter.') or k.startswith('appendix.')] or [0])
        if part == 'pars2':
            first = min([p for k, p in dests.items() if k.startswith('chapter*.')] or [0]) if not first else first
        self.dias = [v for k, v in sorted(dias.items()) if 'e' in v and v['e'][0] != 0
                     and v['e'][2] >= first and v['e'][3] > 40 and v['e'][2] < self.npages]
        self.figout = []
        # left text margin on odd and even pages, from the figure marks (taken at the left of each float box)
        self.margin = {}
        for k, v in figs.items():
            if isinstance(k, int) and 't' in v and v['t'][0]:
                side = v['t'][2] % 2
                self.margin[side] = min(self.margin.get(side, v['t'][0]), v['t'][0])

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

    def diagram(self):
        """A picture outside a figure (e.g. a graph in an Experimentum), cut from the PDF."""
        self.dia_counter += 1
        d = self.dias[self.dia_counter - 1] if self.dia_counter - 1 < len(self.dias) else None
        img = None
        if d:
            # the end mark is taken after the picture box: its page, its baseline (the picture's foot) and the
            # picture's height. The start mark can fall on the page before when the picture is pushed over a break.
            (xe, ye, pe, h) = d['e']
            pw, ph = self.psize
            sc = DPI / 72.0
            top = ph - ye * SP_TO_BP - h * 72 / 72.27 - (14 if h > 90 else 5)   # room for tick labels above a graph frame
            bot = ph - ye * SP_TO_BP + 1                      # the mark sits ~3pt under the foot; stop before the next line
            left = self.margin.get(pe % 2, min(self.margin.values() or [72 / SP_TO_BP])) * SP_TO_BP - 6
            name = f'{self.part}-d{self.dia_counter}'
            os.makedirs(os.path.join(OUT, 'fig'), exist_ok=True)
            subprocess.run(['pdftoppm', '-f', str(pe), '-l', str(pe), '-r', str(DPI), '-singlefile', '-png',
                            '-x', str(int(left * sc)), '-y', str(int(top * sc)), '-W', str(int((self.tw + 12) * sc)),
                            '-H', str(int((bot - top) * sc)), os.path.join(HERE, self.pdf), os.path.join(OUT, 'fig', name)], check=True)
            nocturne_variant(os.path.join(OUT, 'fig', name + '.png'), os.path.join(OUT, 'fig', name + '-noct.png'))
            img = (SITE_FIG + f'{name}.png', pe, SITE_FIG + f'{name}-noct.png')
        self.diaout.append(img)
        return f' MXDIAGRAM{len(self.diaout) - 1}Z '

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

        # titles keep the PDF's parts: a small-caps label, a separator, the name in italic, and the author/date or syllabus
        L = lambda x: f' MXTL {x} MXTLE '
        N = lambda x: f' MXTN {x} MXTNE '
        W = lambda x: f' MXTW {x} MXTWE '
        s = env_loop(s, 'aeq', 2, lambda o, t, w: N(t) + W(f'({w})'))
        s = env_loop(s, 'exemplum', 1, lambda o, t: L('Exemplum:') + N(t))

        def num(kind):
            exp_no[kind] += 1
            return f'{self.chap_num}.{exp_no[kind]}' if self.chap_num else ''   # the specimen boxes of the front text are unnumbered
        s = env_loop(s, 'experimentum', 1, lambda o, t: L(f'Experimentum {num("experimentum")}'.strip()) + ' MXTX ✠ MXTXE ' + N(t)
                     + (f' MXSYL Syllabus: {o} MXSYLE ' if o else ''), opt_after=True)
        s = env_loop(s, 'usus', 2, lambda o, t, w: L(f'Usus {num("usus")}'.strip()) + ' MXTX · MXTXE ' + N(t) + f' MXTR {w} MXTRE ')
        s = env_loop(s, 'opus', 1, lambda o, t: L(f'Opus {num("opus")}'.strip()) + ' MXTX ✠ MXTXE ' + N(t)
                     + (f' MXSYL Syllabus: {o} MXSYLE ' if o else ''), opt_after=True)
        s = env_loop(s, 'thomistica', 1, lambda o, t: ' MXTX ✠ MXTXE ' + L('Ratio Thomistica:') + N(t))
        s = env_loop(s, 'notanda', 0, lambda o: L('Notanda pro Philosopho'))
        # Theorema, Lemma, Definitio, Scholium and Corollarium share one counter; Postulatum has its own; both
        # restart with each chapter (a continuation file keeps counting)
        if getattr(self, 'thm_chap', None) != self.chap_num:
            self.thm_chap, self.thm_no = self.chap_num, {'theorema': 0, 'postulatum': 0}

        def thm(word, ctr):
            def f(o):
                self.thm_no[ctr] += 1
                n = f'{self.chap_num}.{self.thm_no[ctr]}' if self.chap_num else str(self.thm_no[ctr])
                return L(f'{word} {n}') + (f' ({o})' if o else '')
            return f
        # in document order, so the shared counter advances as in the PDF
        names = {'theorema': 'Theorema', 'postulatum': 'Postulatum', 'definitio': 'Definitio',
                 'scholium': 'Scholium', 'lemma': 'Lemma', 'corollarium': 'Corollarium'}
        while True:
            m = re.search(r'\\begin\{(' + '|'.join(names) + r')\}', s)
            if not m:
                break
            th = m.group(1)
            f = find_env(s, th)
            b, bs, be, e = f
            j = bs
            o, j2 = arg(s, j, '[', ']')
            if o is not None:
                j = j2
            title = thm(names[th], 'postulatum' if th == 'postulatum' else 'theorema')(o)
            s = s[:b] + f'\n\nMXOPEN{th}Z\n\nMXTITLE {title} MXTITLEEND\n\n' + s[j:be] + '\n\nMXCLOSEZ\n\n' + s[e:]
        s = env_loop(s, 'proof', 0, lambda o: L(o or 'Demonstratio'), opt_before=True)
        return s

    def commands(self, s):
        s = replace_cmd(s, 'caput', 5, self.caput)
        s = replace_cmd(s, 'epilogus', 5, self.caput)
        s = replace_cmd(s, 'chapter', 1, lambda o, t: self.set_title(t, t) or '', opt=True)
        s = replace_cmd(s, 'fs', 2, lambda o, a, b: f'\n\nMXFONS {a}\n\nMXSENSUS {b}\n\n')
        s = replace_cmd(s, 'fonsnote', 2, lambda o, a, b: f'\n\nMXFONS {a}\n\nMXSENSUS {b}\n\n')
        s = replace_cmd(s, 'quaestio', 2, lambda o, a, b: f'\n\nMXQUAESTIO \\emph{{{a}}} {b}\n\n')
        s = replace_cmd(s, 'initium', 2, lambda o, a, b: f'MXINIT{a}MXINITZ{b}MXINSCZ')   # lettrine: drop capital + small caps
        s = replace_cmd(s, 'inpraeparatione', 1, lambda o, n: f'\n\n\\emph{{In praeparatione: this section will be written in Phase {n} of the plan of work.}}\n\n')
        s = replace_cmd(s, 'cite', 1, lambda o, k: 'MXCITE' + (k + '|' + (o or '')).encode('utf-8').hex() + 'Z', opt=True)
        s = replace_cmd(s, 'doi', 1, lambda o, d: f'\\href{{https://doi.org/{d}}}{{doi:{d}}}')
        for c in ('textgreek', 'Rx', 'textup', 'mbox', 'hbox', 'textnormal', 'nolinkurl'):
            s = replace_cmd(s, c, 1, lambda o, x: x)
        for c in ('addcontentsline', 'markboth'):
            s = replace_cmd(s, c, 3 if c == 'addcontentsline' else 2, lambda o, *a: '{}')
        for c in ('vspace', 'hspace', 'needspace', 'color', 'pagecolor', 'setlength', 'addtocontents', 'enlargethispage',
                  'pgfmathsetmacro', 'renewcommand', 'titleformat', 'setcounter', 'label', 'index'):
            s = replace_cmd(s, c, 2 if c in ('setlength', 'addtocontents', 'pgfmathsetmacro', 'renewcommand', 'setcounter') else 1, lambda o, *a: '{}')
        s = re.sub(r'\\setlength\s*\\[A-Za-z]+\s*\{[^}]*\}', '{}', s)
        s = replace_cmd(s, 'linespread', 1, lambda o, *a: '{}')
        s = replace_cmd(s, 'praerequisita', 1, lambda o, x: f'\n\nMXPRAE {x}\n\n')
        s = replace_cmd(s, 'captionof', 2, lambda o, kind, x: self.table_caption(x))
        s = replace_cmd(s, 'caption', 1, lambda o, x: self.table_caption(x), opt=True)
        for lp, word in self.labs.items():
            s = re.sub(r'\\' + lp + r'(?![A-Za-z])\s*', lambda m, word=word: f'\n\nMXLAB {word}. MXLABEND ', s)
        s = re.sub(r'\\labpart\{([^}]*)\}', r'\n\n\\textbf{\1.} ', s)
        s = re.sub(r'\\divider\b', '\n\nMXHRZ\n\n', s)
        s = re.sub(r'\\S(?![A-Za-z])\s*', '§', s)
        # font and layout switches: dropped, leaving {} so that "\\itshape\\color{x}What" cannot become "\\itshapeWhat"
        s = re.sub(r'\\(fellsc|fell|fraktur|symb|greekfont|scriptsize|tiny|footnotesize|small|normalsize|large|Large|LARGE|huge|Huge|'
                   r'itshape|upshape|bfseries|mdseries|scshape|rmfamily|sffamily|ttfamily|'
                   r'centering|raggedright|raggedleft|raggedbottom|noindent|indent|smallskip|medskip|bigskip|par|phantomsection|clearpage|'
                   r'newpage|selectfont|linebreak|nopagebreak|pagebreak|protect|ignorespaces|null|relax|specimennote|cross|'
                   r'arraybackslash|leavevmode|endfirsthead|endhead|endfoot|endlastfoot|hfill|vfill|strut|break|newline|allowbreak)(?![A-Za-z])\s*', '{}', s)
        # spacing commands become spaces (pandoc drops \\quad, \\enspace ... and the space with them)
        s = re.sub(r'\\(quad|qquad|enspace|enskip|thinspace|negthinspace)(?![A-Za-z])\s*', ' ', s)
        s = re.sub(r'\\[,;:](?![A-Za-z])', '\u2009', s)
        s = re.sub(r'\\@|\\-|\\/', '', s)
        return s

    def table_caption(self, x):
        self.tab_no += 1
        lab = re.search(r'\\label\{([^}]+)\}', x)
        num = self.num(lab.group(1)) if lab else (f'{self.chap_num}.{self.tab_no}' if self.chap_num else str(self.tab_no))
        x = re.sub(r'\\label\{[^}]*\}', '', x)
        return f'\n\nMXTABCAP Tabula {num}. MXTABCAPEND {x}\n\n'

    def set_title(self, short, long):
        self.title, self.short = long, short

    def caput(self, o, short, long, latin, douay, cit):
        self.set_title(short, long)
        self.epigraph = {'latin': latin, 'douay': douay, 'citation': cit}
        return ''

    def lists(self, s):
        self.ol_types = []
        def en(m):
            o = m.group(1) or ''
            t = 'i' if '\\roman' in o else 'I' if '\\Roman' in o else 'a' if '\\alph' in o else 'A' if '\\Alph' in o else '1'
            self.ol_types.append(t)
            return '\\begin{enumerate}'
        s = re.sub(r'\\begin\{enumerate\}(\[[^\]]*\])?', en, s)
        s = re.sub(r'\\begin\{(itemize|description)\}\[[^\]]*\]', r'\\begin{\1}', s)
        return s

    def bibliography_env(self, s):
        f = find_env(s, 'thebibliography')
        if not f:
            return s
        b, bs, be, e = f
        body = s[bs:be]
        _, j = arg(body, 0)
        body = body[j:] if _ is not None else body
        items = re.split(r'\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}', body)
        out = []
        for k in range(1, len(items), 2):
            key, txt = items[k], items[k + 1]
            n = self.bib.get(key) or self.other_bib.get(key, '?')
            out.append(f'\n\nMXBIB {key}|{n} MXBIBEND {txt.strip()}\n\n')
        return s[:b] + ''.join(out) + s[e:]

    def tables(self, s):
        s = re.sub(r'\\begin\{obstab\}\{([^}]*)\}', lambda m: '\\begin{tabular}{' + m.group(1) + '}\\toprule ', s)
        s = s.replace('\\end{obstab}', '\\\\\\bottomrule\\end{tabular}\n\nMXSPEC ' + specimen_note() + ' MXSPECEND\n\n')
        # every tabular-like environment becomes a plain tabular with a column spec pandoc reads
        for env in ('tabularx', 'tabular*', 'longtable', 'tabulary', 'tabular'):
            while True:
                f = find_env(s, env)
                if not f:
                    break
                b, bs, be, e = f
                j = bs
                if env in ('tabularx', 'tabular*', 'tabulary'):
                    _, j = arg(s, j)                       # width
                o, j2 = arg(s, j, '[', ']')
                if o is not None:
                    j = j2
                spec, j = arg(s, j)
                body = s[j:be]
                if env == 'longtable':
                    if '\\endfirsthead' in body:            # keep the first head once, drop the repeated one
                        head, rest = body.split('\\endfirsthead', 1)
                        body = head + (rest.split('\\endhead', 1)[1] if '\\endhead' in rest else rest)
                    elif '\\endhead' in body:
                        head, rest = body.split('\\endhead', 1)
                        body = head + rest
                    body = re.sub(r'\\(?:bottomrule|midrule|hline)?\s*\\endfoot', '', body)
                    body = re.sub(r'\\(?:bottomrule)?\s*\\endlastfoot', '', body)
                    body = body.replace('\\endfoot', '').replace('\\endlastfoot', '')
                body = replace_cmd(body, 'multicolumn', 3, lambda o, n, sp, x: x + ' &' * (int(n) - 1) if n.strip().isdigit() else x)
                body = replace_cmd(body, 'multirow', 3, lambda o, n, w, x: x)
                body = replace_cmd(body, 'makecell', 1, lambda o, x: x.replace('\\\\', ' '), opt=True)
                body = re.sub(r'\\cmidrule(\([^)]*\))?\{[^}]*\}', '', body)
                body = re.sub(r'\\\\\s*\[[^\]]*\]', r'\\\\', body)   # \\[2pt] row ends
                s = s[:b] + 'MXTABLEOPEN\\begin{mxtabular}{' + colspec(spec or 'l') + '}' + body + '\\end{mxtabular}' + s[e:]
        s = s.replace('MXTABLEOPEN', '\n\n').replace('{mxtabular}', '{tabular}')
        for env in ('center', 'minipage', 'table', 'flushleft', 'flushright', 'multicols'):
            s = re.sub(r'\\begin\{' + env + r'\}(\[[^\]]*\])?(\{[^}]*\})?', '\n\n', s)
            s = s.replace('\\end{' + env + '}', '\n\n')
        return s

    # whole chapter ---------------------------------------------------------
    def convert(self, src, cid, chap_num):
        self.math, self.title, self.short, self.epigraph, self.chap_num = [], None, None, None, chap_num
        self.figout, self.tab_no, self.diaout = [], 0, []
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
                s = s[:b] + self.diagram() + s[e:]
        s = re.sub(r'\\S(?![A-Za-z])\s*', '§', s)
        s = self.protect_math(s)
        s = self.resolve_refs(s)
        s = self.quotations(s)
        s = self.commands(s)
        s = self.bibliography_env(s)
        s = self.boxes(s)
        s = self.lists(s)
        s = self.tables(s)
        html = subprocess.run(['pandoc', '-f', 'latex', '-t', 'html', '--wrap=none', f'--id-prefix={cid.lower()}-'],
                              input=s, capture_output=True, text=True, check=True).stdout
        return self.post(html, cid)

    def quotations(self, s):
        """A set-off quotation (a centred minipage) with its attribution, set ragged left in rubric small capitals."""
        def q(m):
            body = m.group(1).strip()
            it = False
            while True:
                k = re.match(r'\\(small|footnotesize|itshape|upshape|noindent)\b\s*', body)
                if not k:
                    break
                it = it or k.group(1) == 'itshape'
                body = body[k.end():]
            attr = ''
            a = re.search(r'\\par\s*((?:\\(?:upshape|raggedleft|footnotesize|small|fellsc|noindent)\b\s*|\\color\{rubric\}\s*)+)(.*)$', body, flags=re.S)
            if a and 'raggedleft' in a.group(1):
                attr = f'\n\nMXATTR {a.group(2).strip()} MXATTREND\n\n'
                body = body[:a.start()]
            centred = '\\centering' in body
            body = styled_groups(body.replace('\\centering', '').replace('\\linespread{1.25}\\selectfont', ''))
            kind = ('IT' if it else 'UP') + ('C' if centred else '')
            return f'\n\n\\begin{{quote}}\nMXQ{kind} {body.strip()}{attr}\n\\end{{quote}}\n\n'
        return re.sub(r'\\begin\{center\}\s*\\begin\{minipage\}(?:\[[^\]]*\])?\{[^}]*\}(.*?)\\end\{minipage\}\s*\\end\{center\}',
                      q, s, flags=re.S)

    def post(self, h, cid):
        pdfname = self.pdf
        h = re.sub(r'<p>\s*MXOPEN(\w+)Z\s*</p>', lambda m: f'<div class="mx-box mx-{m.group(1)}">', h)
        h = re.sub(r'<p>\s*MXCLOSEZ\s*</p>', '</div>', h)
        h = re.sub(r'<p>\s*MXTITLE (.*?) MXTITLEEND\s*</p>', r'<div class="mx-box-title">\1</div>', h, flags=re.S)
        for tok, cls in (('TL', 'mx-tlab'), ('TN', 'mx-tname'), ('TW', 'mx-twho'), ('TX', 'mx-tsep'), ('TR', 'mx-tright'), ('SYL', 'mx-syl')):
            h = re.sub(r'\s*MX' + tok + r' (.*?) MX' + tok + r'E\s*', lambda m, c=cls: f' <span class="{c}">{m.group(1)}</span> ', h, flags=re.S)
        h = re.sub(r'(<div class="mx-box-title">)\s+', r'\1', h)
        h = re.sub(r'\s+</div>', '</div>', h)
        h = re.sub(r'<p>\s*MXFONS (.*?)</p>', r'<p class="mx-fons"><span class="mx-lbl">Fons.</span> \1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXSENSUS (.*?)</p>', r'<p class="mx-sensus"><span class="mx-lbl">Sensus.</span> \1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXQUAESTIO (.*?)</p>', r'<p class="mx-quaestio">\1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXHRZ\s*</p>', '<hr class="mx-divider">', h)
        h = re.sub(r'<p>(\s*)MXINIT(.*?)MXINITZ(.*?)MXINSCZ', r'<p class="mx-initp">\1<span class="mx-init" aria-hidden="true">\2</span><span class="mx-initsc"><span class="mx-sr">\2</span>\3</span>', h, flags=re.S)
        h = re.sub(r'MXINIT(.*?)MXINITZ(.*?)MXINSCZ', r'<span class="mx-init" aria-hidden="true">\1</span><span class="mx-initsc"><span class="mx-sr">\1</span>\2</span>', h, flags=re.S)
        h = re.sub(r'<blockquote>\s*<p>\s*MXQ(IT|UP)(C?) ', lambda m: f'<blockquote class="mx-quote{" mx-q-it" if m.group(1) == "IT" else ""}{" mx-q-c" if m.group(2) else ""}">\n<p>', h)
        h = re.sub(r'MXGS([a-z-]+)Z\s?', lambda m: '<span class="' + ' '.join('mx-g-' + c for c in m.group(1).split('-')) + '">', h)
        h = re.sub(r'\s?MXGEZ', '</span>', h)
        h = re.sub(r'<p>\s*MXATTR (.*?) MXATTREND\s*</p>', r'<p class="mx-attr">\1</p>', h, flags=re.S)
        figmap = {f['n']: f for f in self.figout}

        def fig_open(m):
            f = figmap[int(m.group(1))]
            img = f'<img src="{f["img"]}" alt="Figura {escape(f["number"])}" loading="lazy">' if f['img'] else ''
            link = f'<a class="mx-pdf" href="{SITE_PDF}{pdfname}#page={f["page"]}" target="_blank" rel="noopener">PDF p. {f["page"]}</a>' if f['page'] else ''
            return f'<figure class="mx-fig">{img}<figcaption><span class="mx-lbl">Figura {escape(f["number"])}.</span> '.replace('</figcaption>', '') + f'<!--fig{f["n"]}-->' + (link and f'<!--link:{link}-->')
        h = re.sub(r'<p>\s*MXFIGOPEN(\d+)Z\s*</p>', fig_open, h)
        h = re.sub(r'<!--link:(.*?)-->(.*?)<p>\s*MXFIGCLOSEZ\s*</p>', lambda m: m.group(2) + ' ' + m.group(1) + '</figcaption></figure>', h, flags=re.S)
        h = re.sub(r'(<!--fig\d+-->)(.*?)<p>\s*MXFIGCLOSEZ\s*</p>', lambda m: m.group(2) + '</figcaption></figure>', h, flags=re.S)
        def dia(m):
            d = self.diaout[int(m.group(1))]
            if not d:
                return '<span class="mx-diagram">[diagram: see the PDF]</span>'
            return (f'<span class="mx-dia"><img class="mx-day" src="{d[0]}" alt="Diagram" loading="lazy">'
                    f'<img class="mx-noct" src="{d[2]}" alt="Diagram" loading="lazy">'
                    f'<a class="mx-pdf" href="{SITE_PDF}{pdfname}#page={d[1]}" target="_blank" rel="noopener">PDF p. {d[1]}</a></span>')
        h = re.sub(r'<p>\s*MXDIAGRAM(\d+)Z\s*</p>', lambda m: '<p class="mx-dia-p">' + dia(m) + '</p>', h)
        h = re.sub(r'MXDIAGRAM(\d+)Z', dia, h)
        h = re.sub(r'<p>\s*MXSPEC (.*?) MXSPECEND\s*</p>', r'<p class="mx-spec">\1</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXPRAE (.*?)</p>', r'<p class="mx-prae"><span class="mx-lbl">Praerequisita.</span> <em>\1</em></p>', h, flags=re.S)
        h = re.sub(r'MXLAB (.*?) MXLABEND\s*', r'<span class="mx-lbl mx-lab">\1</span> ', h)
        h = re.sub(r'<p>\s*MXTABCAP (.*?) MXTABCAPEND\s*(.*?)</p>', r'<p class="mx-tabcap"><span class="mx-lbl">\1</span> \2</p>', h, flags=re.S)
        h = re.sub(r'<p>\s*MXBIB ([^|]+)\|(\S+) MXBIBEND\s*(.*?)</p>', lambda m: f'<p class="mx-bibitem" id="bib-{escape(m.group(1))}"><span class="mx-bibno">[{m.group(2)}]</span> {m.group(3)}</p>', h, flags=re.S)
        # numbered lists as in the PDF (i., ii., ... where the source says so)
        types = iter(getattr(self, 'ol_types', []))
        h = re.sub(r'<ol(?=[ >])', lambda m: f'<ol type="{next(types, "1")}"', h)
        # footnotes: shown where they are referenced (tap or hover), not collected at the end
        notes = {}
        fn = re.search(r'<(?:aside|section) id="[^"]*footnotes"[^>]*>(.*?)</(?:aside|section)>', h, flags=re.S)
        if fn:
            for m in re.finditer(r'<li id="([^"]+)"[^>]*>(.*?)</li>', fn.group(1), flags=re.S):
                body = re.sub(r'<a href="#[^"]*" class="footnote-back"[^>]*>.*?</a>', '', m.group(2), flags=re.S)
                notes[m.group(1)] = re.sub(r'^\s*<p>|</p>\s*$', '', body.strip())
            h = h[:fn.start()] + h[fn.end():]
        def fnref(m):
            nid, num = m.group(1), m.group(2)
            return (f'<span class="mx-fn"><button type="button" class="mx-fnref" aria-expanded="false" aria-label="Note {num}">{num}</button>'
                    f'<span class="mx-fnbody" role="note"><span class="mx-fnnum">{num}</span> {notes.get(nid, "")}</span></span>')
        h = re.sub(r'<a href="#([^"]+)" class="footnote-ref"[^>]*><sup>(\d+)</sup></a>', fnref, h)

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
                no = ('<span class="mx-secno">§ ' + label + '.</span> ') if label else ''
                return f'<h3 id="{sid}">{no}{title}</h3>'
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
    """key -> plain-text reference, for citation tooltips (pandoc renders the TeX: quotes, accents, ψ, etc.)."""
    src = strip_comments(read('bib.tex'))
    items = re.findall(r'\\bibitem(?:\[[^\]]*\])?\{([^}]+)\}(.*?)(?=\\bibitem|\\end\{thebibliography\})', src, flags=re.S)
    doc = '\n\n'.join(f'MXKEY{n}Z ' + re.sub(r'\\doi\{([^}]*)\}', r'doi: \\verb|\1|', t.strip()) for n, (k, t) in enumerate(items))
    plain = subprocess.run(['pandoc', '-f', 'latex', '-t', 'plain', '--wrap=none'], input=doc,
                           capture_output=True, text=True, check=True).stdout
    found = dict(re.findall(r'MXKEY(\d+)Z\s*(.*?)(?=\n\s*MXKEY\d+Z|\Z)', plain, flags=re.S))
    out = {}
    for n, (k, t) in enumerate(items):
        out[k] = re.sub(r'\s+', ' ', found.get(str(n), t)).strip()
    return out


GROUP_STYLE = {'itshape': 'it', 'small': 'sm', 'footnotesize': 'fsm', 'large': 'lg', 'Large': 'xl', 'fell': 'fell',
               'fellsc': 'sc', 'upshape': 'up', 'scshape': 'sc'}


def styled_groups(t):
    """{\\fell\\large\\color{rubric} text} and the like -> MXGS<classes>Z text MXGEZ (spans on the site)."""
    out, i = [], 0
    while True:
        m = re.compile(r'\{((?:\\(?:' + '|'.join(GROUP_STYLE) + r')\b\s*|\\color\{(?:rubric|faded)\}\s*)+)').search(t, i)
        if not m:
            out.append(t[i:]); return ''.join(out)
        depth, j = 1, m.end()
        while j < len(t) and depth:
            depth += {'{': 1, '}': -1}.get(t[j], 0) if t[j - 1] != '\\' else 0
            j += 1
        cls = [GROUP_STYLE[w] for w in re.findall(r'\\(\w+)', m.group(1)) if w in GROUP_STYLE]
        cls += re.findall(r'\\color\{(\w+)\}', m.group(1))
        out.append(t[i:m.start()] + f'MXGS{"-".join(cls)}Z ' + t[m.end():j - 1] + ' MXGEZ')
        i = j


def specimen_note():
    """The wording of \\specimennote, read from parts.tex so the site says what the PDF says."""
    m = re.search(r'\\newcommand\\specimennote\{.*?\\color\{faded\}(.*?)\}\\par\}', read('parts.tex'))
    return m.group(1).strip() if m else 'Specimen readings (illustrative).'


# The Nocturne palette (the site's night theme): each pixel of a diagram is read as paper blended with one
# ink of the PDF, and is redrawn as the same blend of the night ground and that ink's night colour.
NOCT_INKS = [  # (PDF colour, night colour)
    ((34, 25, 15), (0xEE, 0xF4, 0xFC)),      # black ink: axes, labels, points -> ivory ink
    ((161, 26, 30), (0x56, 0xA8, 0xDC)),     # rubric red: fitted lines, accents -> azure (the site's night rubric)
    ((203, 181, 129), (0x8C, 0x7A, 0x54)),   # tan graph-paper grid -> gold #DFB668, kept faint on the ground
]
# the paper a diagram stands on, and its night ground: the page itself, or the inside of a lab box (the
# night theme draws boxes in card navy with a little azure, about #193150)
NOCT_PAPERS = [((247, 240, 222), (0x0B, 0x15, 0x28)),
               ((251, 248, 240), (0x19, 0x31, 0x50))]


def nocturne_variant(src, dst):
    """Write the Nocturne version of a diagram crop."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.open(src).convert('RGB'), dtype=float)
    # the commonest colour is the paper; take the nearer of the two papers and its night ground
    cols, counts = np.unique(a.reshape(-1, 3), axis=0, return_counts=True)
    common = cols[counts.argmax()]
    paper, ground = min(NOCT_PAPERS, key=lambda pg: np.linalg.norm(common - np.array(pg[0], float)))
    P = np.array(paper, float)
    d = a - P
    best_res, best_t, best_k = None, None, None
    for k, (c, _) in enumerate(NOCT_INKS):
        v = np.array(c, float) - P
        t = np.clip((d @ v) / (v @ v), 0, 1)                       # how much of this ink over the paper
        res = np.linalg.norm(d - t[..., None] * v, axis=-1)        # how far the pixel is from that blend
        if best_res is None:
            best_res, best_t, best_k = res, t, np.zeros(t.shape, int)
        else:
            better = res < best_res
            best_res, best_t, best_k = np.where(better, res, best_res), np.where(better, t, best_t), np.where(better, k, best_k)
    ground = np.array(ground, float)
    night = np.array([n for _, n in NOCT_INKS], float)[best_k]
    out = ground + best_t[..., None] * (night - ground)
    Image.fromarray(np.clip(out + 0.5, 0, 255).astype('uint8')).save(dst, optimize=True)


def chapters_of(part):
    """The text files of a Part in reading order: the front text (Proœmium / Admonitio), the main matter,
    and, in Pars Prima, the Fontes."""
    master = strip_comments(read(part + '.tex'))
    main = master.split('\\startmainmatter', 1)[1]
    front = strip_comments(read('front1.tex' if part == 'pars1' else 'front2.tex'))
    lead = [f for f in re.findall(r'\\input\{([^}]+)\}', front) if f in ('proem', 'admonitio')]
    body = [f for f in re.findall(r'\\input\{([^}]+)\}', main) if f not in SKIP_FILES]
    return lead + body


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
        conv.dia_counter = 0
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
                     'Epilogus' if cnum == 'Ep' else FRONT_LABEL.get(f, title))
            words = len(re.findall(r'[A-Za-zÀ-ÿ]{2,}', re.sub(r'<[^>]+>|\\\(.*?\\\)', ' ', html)))
            out['chapters'].append({
                'id': cid, 'part': part, 'file': f'{f}.tex', 'label': label, 'number': cnum,
                'title': title, 'short': short, 'epigraph': epi,
                'phase': ph[0] if ph else None, 'status': ph[1] if ph else None,
                'pdf': pdf, 'pdf_page': page, 'sections': secs,
                'figures': len(conv.figout), 'words': words, 'html': html})
            print(f'{part} {label:14s} {title[:50]:50s} {words:6d} words, {len(secs):2d} sections, {len(conv.figout):2d} figures')
        if conv.dia_counter != len(conv.dias):
            raise SystemExit(f'{part}: {conv.dia_counter} diagrams outside figures in the sources, {len(conv.dias)} recorded '
                             f'in the PDF, on pages {[d["e"][2] for d in conv.dias][:40]}')
    with open(os.path.join(OUT, 'mensura_text.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False)
    print(f'web_export: {len(out["chapters"])} chapters -> {os.path.relpath(OUT, HERE)}/mensura_text.json')


if __name__ == '__main__':
    main()
