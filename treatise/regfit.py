#!/usr/bin/env python3
"""regfit.py -- least-squares fits for the regression examples of the treatise.

Every number printed in the book about a fit (slope, intercept, r, standard
errors, regression coefficients, angle between the regression lines) is
produced here and read by LaTeX through \\regval{id}{key}; none is typed by hand.

Registry: data/regress/registry.json, one entry per example:
  "kepler": {
     "file": "kepler.csv",            # in data/regress/
     "x": "a", "y": "T",               # column names in the CSV
     "xtransform": "log10", "ytransform": "log10",   # optional: log10, ln, inv, hinv (=100/v), sqrt, inv_sqrt, sq, none
     "weights": null,                  # optional column of weights (1/sigma^2)
     "sig": 4,                         # significant figures for the LaTeX values
     "xrange": [lo, hi],               # optional: range of the drawn fit line
     "derived": {"f": "100/intercept"} # optional: further values computed from the fit
  }
  A second kind of entry, "model": "harmonic2", fits readings taken round a full turn
  (Michelson and Morley, 1887):  y = a + b*pos + C cos 2theta + S sin 2theta,
  theta = step * pos degrees, i.e. a steady drift plus the half-turn periodic term the
  aether theory predicts. Keys: intercept, drift, C, S, amp = sqrt(C^2+S^2), se_amp,
  phase (degrees, of the maximum), resid_sd, n; "expected_amp" (optional) gives the
  amplitude the theory predicts, written as key "expected" and plotted as <id>_theory.dat
  (scaled by "theory_scale", default 1). Points are written with the drift removed.
CSV files carry '#' comment lines at the top naming the source and its status:
  # source: Kepler, Harmonices Mundi (1619), Book V, ch. 3, table
  # status: verified | read-from-figure | specimen | test

Outputs, for each id, in figdata/:
  <id>_pts.dat   transformed points (x y)        -> \\addplot table
  <id>_fit.dat   two points on the fitted line   -> \\addplot table
  <id>.tex       \\regdef{<id>}{<key>}{<value>} for every key
and figdata/regvals.tex, which inputs all the <id>.tex files.

Usage:  python3 regfit.py            (fit everything in the registry)
        python3 regfit.py kepler     (fit one)
        python3 regfit.py --selftest
"""
import csv, json, math, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REG = os.path.join(HERE, 'data', 'regress')
OUT = os.path.join(HERE, 'figdata')

TRANSFORMS = {
    'none': lambda v: v, None: lambda v: v,
    'log10': np.log10, 'ln': np.log, 'inv': lambda v: 1.0 / v,
    'hinv': lambda v: 100.0 / v, 'sqrt': np.sqrt, 'inv_sqrt': lambda v: 1.0 / np.sqrt(v), 'sq': lambda v: v * v,
}


def read_csv(path):
    meta, rows = {}, []
    with open(path, newline='') as f:
        lines = [l for l in f]
    body = []
    for l in lines:
        if l.startswith('#'):
            if ':' in l:
                k, v = l[1:].split(':', 1)
                meta[k.strip()] = v.strip()
        elif l.strip():
            body.append(l)
    rd = csv.DictReader(body)
    for r in rd:
        rows.append({k.strip(): v.strip() for k, v in r.items()})
    return meta, rows


def fit(x, y, w=None):
    """Weighted or unweighted least squares y = a + b x, with standard errors,
    the correlation coefficient r, the two regression coefficients b_yx and b_xy,
    and the acute angle between the two regression lines."""
    x = np.asarray(x, float); y = np.asarray(y, float); n = len(x)
    if w is None:
        w = np.ones(n)
    w = np.asarray(w, float)
    W = w.sum(); xb = (w * x).sum() / W; yb = (w * y).sum() / W
    Sxx = (w * (x - xb) ** 2).sum(); Syy = (w * (y - yb) ** 2).sum(); Sxy = (w * (x - xb) * (y - yb)).sum()
    b = Sxy / Sxx; a = yb - b * xb
    res = y - (a + b * x)
    dof = max(n - 2, 1)
    s2 = (w * res ** 2).sum() / dof
    se_b = math.sqrt(s2 / Sxx)
    se_a = math.sqrt(s2 * (1.0 / W + xb ** 2 / Sxx))
    r = Sxy / math.sqrt(Sxx * Syy) if Syy > 0 else 1.0
    byx = Sxy / Sxx                       # regression coefficient of y on x
    bxy = Sxy / Syy if Syy > 0 else float('nan')   # regression coefficient of x on y
    sx = math.sqrt(Sxx / W); sy = math.sqrt(Syy / W)
    # acute angle between the regression lines: tan(theta) = (1 - r^2) sx sy / (|r| (sx^2 + sy^2))
    if abs(r) > 0:
        th = math.degrees(math.atan((1 - r * r) * sx * sy / (abs(r) * (sx * sx + sy * sy))))
    else:
        th = 90.0
    return dict(slope=b, intercept=a, se_slope=se_b, se_intercept=se_a, r=r, r2=r * r,
                byx=byx, bxy=bxy, product=byx * bxy, xbar=xb, ybar=yb, sx=sx, sy=sy,
                angle=th, n=n, resid_sd=math.sqrt(s2))


def fit_harmonic2(pos, y, step):
    """y = a + b*pos + C cos(2 theta) + S sin(2 theta), theta = step*pos (degrees)."""
    pos = np.asarray(pos, float); y = np.asarray(y, float); n = len(y)
    th = np.radians(step * pos)
    X = np.column_stack([np.ones(n), pos, np.cos(2 * th), np.sin(2 * th)])
    beta, *_ = np.linalg.lstsq(X, y, rcond=None)
    res = y - X @ beta
    dof = max(n - 4, 1)
    s2 = float(res @ res) / dof
    cov = s2 * np.linalg.inv(X.T @ X)
    a, b, C, S = (float(v) for v in beta)
    amp = math.hypot(C, S)
    g = np.array([0, 0, C / amp, S / amp]) if amp > 0 else np.zeros(4)
    se_amp = math.sqrt(float(g @ cov @ g))
    phase = (math.degrees(math.atan2(S, C)) / 2.0) % 180.0
    return dict(intercept=a, drift=b, C=C, S=S, amp=amp, se_amp=se_amp, se_drift=math.sqrt(cov[1, 1]),
                phase=phase, resid_sd=math.sqrt(s2), n=n)


def run_harmonic2(key, spec, meta, rows):
    step = spec.get('step', 22.5)
    pos = np.array([float(r[spec['x']]) for r in rows]); y = np.array([float(r[spec['y']]) for r in rows])
    res = fit_harmonic2(pos, y, step)
    if 'expected_amp' in spec:
        res['expected'] = float(spec['expected_amp'])
    for k, expr in (spec.get('derived') or {}).items():
        if k in res:
            raise SystemExit(f'{key}: derived name {k!r} clashes with a fit output')
        res[k] = float(eval(expr, {'__builtins__': {}}, dict(res, math=math)))
    os.makedirs(OUT, exist_ok=True)
    detr = y - res['intercept'] - res['drift'] * pos
    with open(os.path.join(OUT, f'{key}_pts.dat'), 'w') as f:
        f.write('x y\n')
        for p, v in zip(pos, detr):
            f.write(f'{step * p:.8g} {v:.8g}\n')
    phi = math.radians(2 * res['phase'])
    dense = np.linspace(0, step * pos.max(), 181)
    with open(os.path.join(OUT, f'{key}_fit.dat'), 'w') as f:
        f.write('x y\n')
        for t in dense:
            f.write(f'{t:.8g} {res["amp"] * math.cos(2 * math.radians(t) - phi):.8g}\n')
    if 'expected' in res:
        sc = spec.get('theory_scale', 1.0)
        with open(os.path.join(OUT, f'{key}_theory.dat'), 'w') as f:
            f.write('x y\n')
            for t in dense:
                f.write(f'{t:.8g} {sc * res["expected"] * math.cos(2 * math.radians(t) - phi):.8g}\n')
    sig = spec.get('sig', 3)
    with open(os.path.join(OUT, f'{key}.tex'), 'w') as f:
        f.write(f'% generated by regfit.py from data/regress/{spec["file"]} -- do not edit\n')
        f.write(f'% source: {meta.get("source", "?")}; status: {meta.get("status", "?")}\n')
        for k, v in res.items():
            if k == 'n':
                val = str(v)
            elif k.startswith('se_') or k == 'resid_sd':
                val = fmt(v, 2)
            elif k == 'phase':
                val = f'{v:.0f}'
            else:
                val = fmt(v, sig)
            f.write(f'\\regdef{{{key}}}{{{k}}}{{{val}}}\n')
        f.write(f'\\regdef{{{key}}}{{status}}{{{meta.get("status", "unknown")}}}\n')
    res['slope'], res['se_slope'], res['r'] = res['amp'], res['se_amp'], float('nan')
    return meta, res


def fmt(v, sig):
    if isinstance(v, int):
        return str(v)
    if v == 0 or not math.isfinite(v):
        return '0' if v == 0 else 'nan'
    e = math.floor(math.log10(abs(v)))
    if -3 <= e < 5:
        dec = max(sig - 1 - e, 0)
        return f'{v:.{dec}f}'
    m = v / 10 ** e
    return f'{m:.{sig-1}f}\\times10^{{{e}}}'


def run_one(key, spec):
    meta, rows = read_csv(os.path.join(REG, spec['file']))
    if spec.get('model') == 'harmonic2':
        return run_harmonic2(key, spec, meta, rows)
    tx = TRANSFORMS[spec.get('xtransform')]; ty = TRANSFORMS[spec.get('ytransform')]
    x = tx(np.array([float(r[spec['x']]) for r in rows]))
    y = ty(np.array([float(r[spec['y']]) for r in rows]))
    w = None
    if spec.get('weights'):
        w = np.array([float(r[spec['weights']]) for r in rows])
    res = fit(x, y, w)
    for k, expr in (spec.get('derived') or {}).items():      # quantities computed from the fit, e.g. f = 100/intercept
        if k in res:
            raise SystemExit(f'{key}: derived name {k!r} clashes with a fit output')
        res[k] = float(eval(expr, {'__builtins__': {}}, dict(res, math=math)))
    sig = spec.get('sig', 4)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, f'{key}_pts.dat'), 'w') as f:
        f.write('x y\n')
        for xi, yi in zip(x, y):
            f.write(f'{xi:.8g} {yi:.8g}\n')
    lo, hi = spec.get('xrange', [float(x.min()), float(x.max())])
    with open(os.path.join(OUT, f'{key}_fit.dat'), 'w') as f:
        f.write('x y\n')
        for xi in (lo, hi):
            f.write(f'{xi:.8g} {res["intercept"] + res["slope"] * xi:.8g}\n')
    with open(os.path.join(OUT, f'{key}.tex'), 'w') as f:
        f.write(f'% generated by regfit.py from data/regress/{spec["file"]} -- do not edit\n')
        f.write(f'% source: {meta.get("source", "?")}; status: {meta.get("status", "?")}\n')
        for k, v in res.items():
            if k in ('r', 'r2', 'product'):
                val = f'{v:.4f}'
            elif k.startswith('se_') or k == 'resid_sd':
                val = fmt(v, 2)
            elif k == 'angle':
                val = f'{v:.2f}'
            else:
                val = fmt(v, sig)
            f.write(f'\\regdef{{{key}}}{{{k}}}{{{val}}}\n')
        f.write(f'\\regdef{{{key}}}{{status}}{{{meta.get("status", "unknown")}}}\n')
    return meta, res


def write_index():
    os.makedirs(OUT, exist_ok=True)
    regpath = os.path.join(REG, 'registry.json')
    keys = json.load(open(regpath)) if os.path.exists(regpath) else {}
    names = sorted(f'{k}.tex' for k in keys if os.path.exists(os.path.join(OUT, f'{k}.tex')))
    with open(os.path.join(OUT, 'regvals.tex'), 'w') as f:
        f.write('% generated by regfit.py -- inputs every fitted example\n')
        for fn in names:
            f.write(f'\\input{{figdata/{fn[:-4]}}}\n')


def selftest():
    rng = np.random.default_rng(7)
    x = np.linspace(0, 10, 25); y = 3.2 + 1.75 * x + rng.normal(0, 0.4, x.size)
    r = fit(x, y)
    b, a = np.polyfit(x, y, 1)
    assert abs(r['slope'] - b) < 1e-10 and abs(r['intercept'] - a) < 1e-10, 'slope/intercept mismatch with numpy'
    assert abs(r['r'] - np.corrcoef(x, y)[0, 1]) < 1e-12, 'r mismatch'
    assert abs(r['product'] - r['r2']) < 1e-12, 'b_yx * b_xy != r^2'
    from scipy import stats
    lr = stats.linregress(x, y)
    assert abs(r['se_slope'] - lr.stderr) < 1e-10 and abs(r['se_intercept'] - lr.intercept_stderr) < 1e-10, 'standard errors mismatch'
    # weighted fit against numpy's weighted polyfit (weights are 1/sigma)
    sig = np.linspace(0.2, 0.8, x.size)
    rw = fit(x, y, 1 / sig ** 2)
    bw, aw = np.polyfit(x, y, 1, w=1 / sig)
    assert abs(rw['slope'] - bw) < 1e-9 and abs(rw['intercept'] - aw) < 1e-9, 'weighted fit mismatch'
    # harmonic2: recover known drift and half-turn amplitude, and compare with a direct least-squares fit
    pos = np.arange(17.0); th = np.radians(22.5 * pos)
    yh = 0.8 - 0.012 * pos + 0.05 * np.cos(2 * th - math.radians(60)) + rng.normal(0, 0.003, 17)
    h = fit_harmonic2(pos, yh, 22.5)
    assert abs(h['amp'] - 0.05) < 0.006 and abs(h['drift'] + 0.012) < 0.001 and abs(h['phase'] - 30) < 6, 'harmonic2 recovery'
    X = np.column_stack([np.ones(17), pos, np.cos(2 * th), np.sin(2 * th)])
    from scipy import optimize
    p, _ = optimize.curve_fit(lambda X_, a, b, c, d: a + b * X_[1] + c * X_[2] + d * X_[3], X.T, yh)
    assert abs(math.hypot(p[2], p[3]) - h['amp']) < 1e-8, 'harmonic2 mismatch with scipy'
    print('regfit selftest: all checks passed (slope, intercept, r, b_yx*b_xy=r^2, standard errors, weighted fit, harmonic2)')


if __name__ == '__main__':
    if '--selftest' in sys.argv:
        selftest(); sys.exit(0)
    regpath = os.path.join(REG, 'registry.json')
    registry = json.load(open(regpath)) if os.path.exists(regpath) else {}
    keys = [a for a in sys.argv[1:] if not a.startswith('-')] or list(registry)
    for k in keys:
        meta, res = run_one(k, registry[k])
        print(f'{k:16s} n={res["n"]:2d} slope={res["slope"]:.6g} ± {res["se_slope"]:.3g}  '
              f'intercept={res["intercept"]:.6g}  r={res["r"]:.6f}  [{meta.get("status", "?")}]')
    write_index()
