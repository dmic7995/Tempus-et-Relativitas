#!/usr/bin/env python3
"""check.py -- the automated checks run at every phase close-out (S12).

  python3 check.py              logs, page continuity, page fill and gaps, frame clearance
  python3 check.py --figures    also: figure bounding boxes centred, and visual balance
  python3 check.py --pages a-b  restrict the page scans to a range of pages in each part

Checks, for each Part:
  1. log: errors, overfull boxes, undefined references or citations, labels defined
     twice, labels from the other Part not imported, regression values undefined;
  2. continuity: Pars Secunda's first arabic page = Pars Prima's last page + 1;
  3. gaps: a page whose text has an internal vertical gap larger than a threshold
     (stretched spacing, or a heading stranded from its text);
     short pages: pages filled less than 40% that are not the last page of a chapter;
  4. frame: ink between the inner rule of the page frame and the text block;
  5. (--figures) every TikZ picture centred on the text block, and the
     ink inside it not lopsided.
Exit status 1 if any hard check fails (1, 2, 4, or a figure off-centre).
"""
import glob, os, re, subprocess, sys, shutil
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
os.chdir(HERE)
SCR = os.environ.get('CHECK_TMP', os.path.join(HERE, '.check'))
os.makedirs(SCR, exist_ok=True)
PARTS = ['pars1', 'pars2']
DPI = 40
hard = []
soft = []


def log_checks(p):
    t = open(f'{p}.log', errors='replace').read()
    errs = len(re.findall(r'^!', t, re.M))
    over = re.findall(r'Overfull \\hbox \(([\d.]+)pt too wide\)', t)
    over_big = [o for o in over if float(o) > 0.5]
    undef = sorted(set(re.findall(r"Reference `([^']+)' on page \S+ undefined", t)))
    cites = sorted(set(re.findall(r"Citation `([^']+)' on page \S+ undefined", t)))
    multi = sorted(set(re.findall(r"Label `([^']+)' multiply defined", t)))
    noimp = re.findall(r'No file (\S+)\s*\nLABELS NOT IMPORTED', t)
    regu = sorted(set(re.findall(r'regression value (\S+) undefined', t)))
    rerun = 'Rerun to get' in t or 'Label(s) may have changed' in t
    print(f'  log: errors {errs}, overfull>0.5pt {len(over_big)}, undefined refs {len(undef)}, '
          f'undefined cites {len(cites)}, multiply-defined {len(multi)}, regression values undefined {len(regu)}'
          + ('  [labels may have changed: rerun]' if rerun else ''))
    for name, lst in (('undefined', undef), ('citations', cites), ('multiply', multi), ('regression', regu)):
        if lst:
            print(f'    {name}: ' + ', '.join(lst[:12]) + (' …' if len(lst) > 12 else ''))
    if noimp:
        print('    other Part not imported: ' + ', '.join(noimp))
    if errs or over_big or undef or cites or multi or regu or noimp:
        hard.append(f'{p}: log')


def continuity():
    try:
        last = int(re.search(r'\{(\d+)\}', open('pars1.lastpage').read()).group(1))
        m = re.search(r'\\newlabel\{epilogus\}\{\{[^}]*\}\{(\d+)\}', open('pars2.aux').read())
        first = int(m.group(1))
        ok = first == last + 1
        print(f'  continuity: Pars Prima ends at p. {last}; Pars Secunda begins at p. {first}  {"ok" if ok else "MISMATCH"}')
        if not ok:
            hard.append('continuity')
    except Exception as e:
        print(f'  continuity: could not check ({e})'); hard.append('continuity')


def render(p, rng=None, dpi=DPI, tag='a', gray=True):
    d = os.path.join(SCR, f'{p}_{tag}')
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    cmd = ['pdftoppm', '-r', str(dpi)] + (['-gray'] if gray else []) + ['-png']
    if rng:
        cmd += ['-f', str(rng[0]), '-l', str(rng[1])]
    subprocess.run(cmd + [f'{p}.pdf', os.path.join(d, 'pg')], check=True)
    return sorted(glob.glob(os.path.join(d, 'pg-*.png')))


def page_scans(p, rng):
    files = render(p, rng)
    gaps, short, frame = [], [], []
    for f in files:
        n = int(re.search(r'pg-(\d+)\.png', f).group(1))
        a = np.array(Image.open(f).convert('L')).astype(int); h, w = a.shape
        bg = np.median(a)
        # text block (between running head and foot): 1.1in .. 10-1.05in, side margins ~0.85-0.95in
        top, bot = int(1.12 * DPI), int((10 - 1.0) * DPI)
        left, right = int(0.84 * DPI), int((7 - 0.84) * DPI)
        reg = a[top:bot, left:right]
        ink = (np.abs(reg - bg) > 50).any(1)
        nz = np.nonzero(ink)[0]
        if len(nz):
            g = int(np.diff(nz).max()) if len(nz) > 1 else 0
            if g > 0.55 * DPI:      # > ~0.55in of empty band inside the text
                gaps.append((n, round(g / DPI, 2)))
            fill = (nz.max() - nz.min()) / (bot - top)
            if fill < 0.40:
                short.append((n, round(fill, 2)))
        # frame band: between the inner rule (0.5in) and 0.66in from each edge; ignore the four corners
        band = 3
        zones = [a[int(0.62*DPI):h-int(0.62*DPI), int(0.53*DPI)+band:int(0.66*DPI)],
                 a[int(0.62*DPI):h-int(0.62*DPI), w-int(0.66*DPI):w-int(0.53*DPI)-band]]
        if any((np.abs(z - bg) > 60).sum() > 3 for z in zones):
            frame.append(n)
    print(f'  pages scanned: {len(files)};  internal gaps: {len(gaps)};  short pages: {len(short)};  frame intrusions: {len(frame)}')
    if gaps:
        print('    gaps (page, inches): ' + ', '.join(f'{a}:{b}' for a, b in gaps))
    if short:
        print('    short (page, fill): ' + ', '.join(f'{a}:{b}' for a, b in short))
    if frame:
        print('    frame intrusions on pages: ' + ', '.join(map(str, frame)))
        hard.append(f'{p}: frame')
    if gaps or short:
        soft.append(f'{p}: review gaps/short pages')


def figure_checks(p):
    """Build a copy in which every TikZ picture draws its bounding box in pure blue,
    then measure each box against the text block and the ink inside it."""
    d = os.path.join(SCR, f'dbg_{p}')
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for ext in ('aux', 'toc', 'eql', 'exl', 'out'):
        for q in PARTS:
            if os.path.exists(f'{q}.{ext}'):
                shutil.copy(f'{q}.{ext}', d)
    subprocess.run(['xelatex', '-interaction=nonstopmode', f'-output-directory={d}', f'-jobname={p}',
                    r'\def\DBGBOX{1}\input{' + p + '}'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    files = render(os.path.join(d, p), None, 72, 'fig', gray=False)
    nblue = 0
    from scipy import ndimage
    off, lop = [], []
    for f in files:
        n = int(re.search(r'pg-(\d+)\.png', f).group(1))
        a = np.array(Image.open(f).convert('RGB')).astype(int)
        blue = (a[:, :, 2] - a[:, :, 0] > 60) & (a[:, :, 2] - a[:, :, 1] > 60)
        lab, _ = ndimage.label(blue, structure=np.ones((3, 3)))
        # text-block centre: inner margin 0.95in, outer 0.85in (odd pages: inner on the left)
        page_no = n
        cx = (0.95 + (7 - 0.85)) / 2 * 72 if page_no % 2 == 1 else (0.85 + (7 - 0.95)) / 2 * 72
        nblue += int(blue.any())
        for sl in ndimage.find_objects(lab):
            y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
            if x1 - x0 < 40 or y1 - y0 < 30 or x1 - x0 > 360:
                continue
            c = (x0 + x1) / 2 - cx
            inner = a[y0 + 2:y1 - 2, x0 + 2:x1 - 2]
            bg = np.median(inner.reshape(-1, 3), axis=0)
            ink = (np.abs(inner - bg).sum(2) > 80) & ~((inner[:, :, 2] - inner[:, :, 0]) > 60)
            cs = ink.sum(0).astype(float)
            mass = ((cs * np.arange(len(cs))).sum() / cs.sum() - len(cs) / 2) / len(cs) if cs.sum() else 0
            if abs(c) > 6:
                off.append((n, round(c)))
            if abs(mass) > 0.12:
                lop.append((n, round(mass, 2)))
    if nblue == 0:
        print('  figures: NO bounding boxes found -- debug build failed'); hard.append(f'{p}: figure check did not run')
    print(f'  figures: pages with pictures {nblue}; off-centre {len(off)}; visually lopsided {len(lop)}  (physical page numbers)')
    if off:
        print('    off-centre (page, px at 72dpi): ' + ', '.join(f'{a}:{b}' for a, b in off)); hard.append(f'{p}: figure centring')
    if lop:
        print('    lopsided (page, offset): ' + ', '.join(f'{a}:{b}' for a, b in lop)); soft.append(f'{p}: review lopsided figures')


if __name__ == '__main__':
    rng = None
    if '--pages' in sys.argv:
        a, b = sys.argv[sys.argv.index('--pages') + 1].split('-'); rng = (int(a), int(b))
    for p in PARTS:
        print(f'== {p}')
        log_checks(p)
        page_scans(p, rng)
        if '--figures' in sys.argv:
            figure_checks(p)
    continuity()
    print('\nHARD FAILURES: ' + (', '.join(hard) if hard else 'none'))
    print('TO REVIEW:     ' + (', '.join(soft) if soft else 'none'))
    sys.exit(1 if hard else 0)
