#!/usr/bin/env python3
"""site_score.py -- measure the site's reading experience, 0 to 100, one number per question.

Every score comes from the page as Chrome draws it: nothing is typed in by hand.
  python3 tools/site_score.py http://localhost:8123/ [--axe axe.min.js] [--json out.json]
Serve the built site first (docs/ + data/ + instruments/ + pdf/web/, as .github/workflows/site.yml assembles it).
"""
import argparse, json, random, re, time, urllib.request
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser(); ap.add_argument('url'); ap.add_argument('--axe'); ap.add_argument('--json')
ap.add_argument('--chrome', default='/usr/bin/google-chrome'); A = ap.parse_args()
B = A.url.rstrip('/') + '/'
SIZES = [(1920, 1080), (1440, 900), (1180, 820), (820, 1180), (640, 480), (390, 844), (320, 640)]
VIEWS = ['domus', 'read/MNP-CAP-VI', 'read/MNP-APP-F', 'read/C1A3', 'read/A02', 'notes', 'instruments/torsion',
         'progress/mensura-progress', 'progress/urbano-recert', 'progress/urbano-ledger', 'progress/recert-analytics']
out = []
def put(group, name, score, raw, weight=1): out.append(dict(group=group, name=name, score=round(max(0, min(100, score)), 1), raw=raw, weight=weight))
def band(v, good, bad): return 100 * (v - bad) / (good - bad)      # linear between the two, clamped by put()
def load(p): return json.load(urllib.request.urlopen(B + p))

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=A.chrome, args=['--no-sandbox'])
    def page(w=1440, h=900, **k):
        c = br.new_context(viewport=dict(width=w, height=h), **k); g = c.new_page(); g.errs = []
        g.on('pageerror', lambda e: g.errs.append(str(e))); g.on('response', lambda r: r.status >= 400 and g.errs.append(r.url)); return g
    def go(g, view, wait=700):
        g.goto('about:blank'); g.goto(B + '#' + view); g.wait_for_function("document.querySelectorAll('.leaf-index a').length>50"); g.wait_for_timeout(wait)
    ex = lambda g, s: g.locator(s).count() > 0

    # ---- Finding
    g = page(); go(g, 'domus'); G = 'Finding'
    text = load('pdf/web/mensura_text.json')['chapters']; book = load('data/book_data.json')
    random.seed(8); clean = lambda h: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>|\\\(.*?\\\)|\\\[.*?\\\]', ' ', h))
    probes = []
    for c in random.sample(text, 15):
        w = re.findall(r'[A-Za-z]{4,}(?: [a-z]{3,}){2}', clean(c['html'])); probes.append((random.choice(w), c['id']))
    arts = [a for c in book['caps'] for a in c['arts']] + book['apendice']['arts']
    for a in random.sample(arts, 15):
        s = random.choice([s for s in a['seq'] if s['k'] == 'p' and len(s.get('en') or '') > 80]); lang = random.choice(['es', 'en'])
        w = re.findall(r'[^\W\d_]{4,}(?: [^\W\d_]{3,}){2}', clean(s[lang])); probes.append((random.choice(w), a['id']))
    if ex(g, '#find-open'):
        g.click('#find-open'); hit = 0; ts = []
        for q, cid in probes:
            t = g.evaluate("""async q=>{const i=document.querySelector('#find-input');const t0=performance.now();i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));
              const box=document.querySelector('#find-results');while(box.dataset.q!==q&&performance.now()-t0<3000)await new Promise(r=>setTimeout(r,4));return performance.now()-t0}""", q); ts.append(t)
            hit += g.evaluate("id=>[...document.querySelectorAll('#find-results a')].some(a=>a.hash.startsWith('#read/'+id))", cid)
        put(G, 'Search finds 30 sampled phrases', 100 * hit / 30, f'{hit}/30', 3); put(G, 'Search answers quickly', band(sorted(ts)[-2], 100, 600), f'{sorted(ts)[-2]:.0f} ms'); g.keyboard.press('Escape')
        g.keyboard.press('Control+k'); put(G, 'Search opens from the keyboard', 100 * g.is_visible('#find-input'), ''); g.keyboard.press('Escape')
    else:
        put(G, 'Search finds 30 sampled phrases', 0, 'no search', 3); put(G, 'Search answers quickly', 0, 'no search'); put(G, 'Search opens from the keyboard', 0, 'no search')
    n = g.evaluate("new Set([...document.querySelectorAll('.leaf-index a')].map(a=>a.hash)).size"); put(G, 'Chapters listed on the first page', 100 * n / 100, f'{n}/100', 2)
    go(g, 'read/MNP-CAP-VI', 1500); sid = [s['id'] for s in next(c for c in text if c['id'] == 'MNP-CAP-VI')['sections']][-1]
    go(g, 'read/MNP-CAP-VI/' + sid, 2500); y = g.evaluate("id=>document.getElementById(id)?.getBoundingClientRect().top??9999", sid); put(G, 'A section has its own address', 100 * (0 < y < 400), f'{y:.0f}px from the top', 2)
    go(g, 'read/MNP-CAP-VI', 1500); g.evaluate("id=>document.getElementById(id).scrollIntoView()", sid); g.wait_for_timeout(400)
    put(G, 'Contents show where you are', 100 * ex(g, '.toc-link[aria-current]'), '')

    # ---- Reading
    G = 'Reading'
    for w, h in SIZES:
        g = page(w, h); go(g, 'read/MNP-CAP-VI', 1500)
        m = g.evaluate("""()=>{const p=[...document.querySelectorAll('.mnp-body>p')].find(p=>p.textContent.length>400);const r=document.createRange(),t=p.textContent.length;const n=new Set([...p.getClientRects()]);r.selectNodeContents(p);
          const lh=parseFloat(getComputedStyle(p).lineHeight),lines=Math.round(p.offsetHeight/lh);return{cpl:t/lines,fs:parseFloat(getComputedStyle(p).fontSize),lh:lh/parseFloat(getComputedStyle(p).fontSize),top:document.querySelector('.mnp-title').getBoundingClientRect().top}}""")
        c = m['cpl']; put(G, f'Characters a line at {w}px', 100 if 45 <= c <= 80 else band(c, 45, 25) if c < 45 else band(c, 80, 120), f'{c:.0f}')
        put(G, f'Title high on the screen at {w}px', band(m['top'] / h, .33, .85), f"{m['top']:.0f} of {h}px")
        g.evaluate('scrollTo(0,1500)'); g.wait_for_timeout(300)
        f = g.evaluate("(h)=>{let s=0;for(let y=4;y<h;y+=8){const e=document.elementFromPoint(innerWidth/2,y);let q=e;while(q&&q!==document.body){const p=getComputedStyle(q).position;if(p=='fixed'||p=='sticky'){s+=8;break}q=q.parentElement}}return s/h}", h)
        put(G, f'Screen left to the text at {w}px', band(f, .08, .4), f'{100 * f:.0f}% covered'); g.context.close()
    g = page(820, 1180); go(g, 'read/C1A3', 900)
    d = g.evaluate("()=>{const c=[...document.querySelectorAll('.bi-cell:not(.bi-head)')];let b=0;for(let i=0;i+1<c.length;i+=2)if(Math.abs(c[i].getBoundingClientRect().top-c[i+1].getBoundingClientRect().top)>1)b++;return[b,c.length/2]}"); put(G, 'Spanish and English aligned on iPad', 100 - 100 * d[0] / max(1, d[1]), f'{d[0]} of {d[1]:.0f} passages out of line', 2)
    g = page(); go(g, 'read/MNP-CAP-V', 1500); g.mouse.wheel(0, 3000); g.wait_for_timeout(1500); y0 = g.evaluate('scrollY'); go(g, 'domus'); g.locator('#mnp-act a').click(); g.wait_for_timeout(2500); y1 = g.evaluate('scrollY')
    put(G, 'Continue returns to the same place', band(abs(y1 - y0), 150, 1200), f'{y0:.0f} -> {y1:.0f}px', 2)
    put(G, 'How far through the chapter is shown', 100 * ex(g, '#read-progress'), '')
    go(g, 'read/MNP-CAP-VI'); put(G, 'Reading size can be changed in two steps', 100 * ex(g, '#aes-open'), '')

    # ---- Scholarship
    G = 'Scholarship'; g = page(390, 844, has_touch=True, is_mobile=True); go(g, 'read/MNP-CAP-VI', 2500)
    c = g.locator('.mx-cite').first; c.scroll_into_view_if_needed(); c.tap(); g.wait_for_timeout(500); put(G, 'A citation opens by touch', 100 * (ex(g, '#cite-pop') and g.is_visible('#cite-pop')), f"{sum(x['html'].count('mx-cite') for x in text)} citations", 3)
    put(G, 'Figures open large', 100 * ex(g, '.mx-fig [data-plate], .mx-fig button'), f"{sum(x['html'].count('mx-fig') for x in text)} figures", 2)
    put(G, 'References to chapters are links', min(100, 25 * g.locator('.mnp-body a[href^="#read/"]').count()), g.locator('.mnp-body a[href^="#read/"]').count())
    g = page(); go(g, 'read/C1A3', 900); k = g.locator('.pg').count(); put(G, 'Printed page numbers beside the text', min(100, 10 * k), f'{k} in one article', 2)
    put(G, 'Glossary beside the text', 100 * ex(g, '.apparatus'), '', 2)
    g.evaluate("()=>{const p=document.querySelectorAll('.bi p[lang=en]')[2];p.scrollIntoView({block:'center'});const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('selectionchange'))}"); g.wait_for_timeout(700)
    put(G, 'A selected passage can be copied with its citation', 100 * (ex(g, '#quote-bar') and g.is_visible('#quote-bar')), '', 2)
    go(g, 'read/A19', 600); m = g.locator('.bi-note', has_text='Figure on p.').count(); put(G, 'Figures of the articles are shown', 0 if any(g.goto('about:blank') or go(g, 'read/' + i, 300) or g.locator('.bi-note', has_text='Figure on p.').count() for i in ('A20', 'A21', 'A22')) else 100, '')
    go(g, 'notes'); put(G, 'Analytical index of the 1926 book', 100 * ex(g, '#book-index'), '')

    # ---- Access
    G = 'Access'
    if A.axe:
        axe = open(A.axe).read(); bad = {}
        for w, h in ((1440, 900), (390, 844)):
            for th in ('mensura', 'nocturne'):
                g = page(w, h, reduced_motion='reduce'); g.add_init_script(f"localStorage.setItem('ter-theme','{th}')")
                for v in VIEWS:
                    go(g, v, 900); g.evaluate(axe)
                    for i, n in g.evaluate("axe.run(document,{iframes:false}).then(r=>r.violations.map(v=>[v.id+' ('+v.impact+')',v.nodes.length]))"): bad[i] = bad.get(i, 0) + n
                g.context.close()
        put(G, 'axe-core: 11 views, 2 sizes, 2 themes', 100 - 12 * len(bad) - sum(20 for b in bad if 'serious' in b or 'critical' in b), bad or 'none', 4)
    g = page(390, 844, has_touch=True, is_mobile=True)
    small, tot = [], 0
    for v in ('domus', 'read/MNP-CAP-VI', 'read/C1A3', 'progress/mensura-progress', 'instruments/torsion'):
        go(g, v, 900); r = g.evaluate("""()=>[...document.querySelectorAll('button,select,summary,input,.leaf-index a,.btn-primary,.bench-list a,.plate,.tally-row')].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().width>1).map(e=>{const r=e.getBoundingClientRect();return[Math.round(r.height),(e.id||e.className||e.tagName)+'']})"""); tot += len(r); small += [x for x in r if x[0] < 40]
    put(G, 'Touch targets at least 40px tall', 100 - 100 * len(small) / tot, f'{len(small)} of {tot} smaller: {sorted(set(s[1][:26] for s in small))[:6]}', 2)
    g = page(); go(g, 'read/MNP-CAP-VI', 900); vis = 0
    for i in range(20):
        g.keyboard.press('Tab'); vis += g.evaluate("()=>{const e=document.activeElement,s=getComputedStyle(e);return e!==document.body&&(s.outlineStyle!='none'&&parseFloat(s.outlineWidth)>=2)}")
    put(G, 'Keyboard focus always visible', 100 * vis / 20, f'{vis}/20')
    g = page(reduced_motion='reduce'); go(g, 'read/MNP-CAP-VI', 300); g.locator('[data-jump-doc-chapter]').nth(4).click(); g.wait_for_timeout(120); k = g.evaluate("document.getAnimations().filter(a=>a.playState=='running'&&(a.effect.getTiming().duration||0)>200).length"); put(G, 'Nothing moves when motion is reduced', 100 - 34 * k, f'{k} running')

    # ---- Speed
    G = 'Speed'; g = page(); by = {'n': 0}; cdp = g.context.new_cdp_session(g); cdp.send('Network.enable'); cdp.on('Network.loadingFinished', lambda e: by.__setitem__('n', by['n'] + e['encodedDataLength']))
    cdp.send('Network.emulateNetworkConditions', dict(offline=False, latency=60, downloadThroughput=1.6e6 * 5 / 8, uploadThroughput=1e5)); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    g.add_init_script("window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})")
    t = time.time(); g.goto(B); g.wait_for_function("document.querySelectorAll('.leaf-index a').length>50", timeout=90000); t = time.time() - t; g.wait_for_timeout(1500)
    put(G, 'Contents ready on a slow phone link (8 Mbit/s, 4x slower chip)', band(t, 1.5, 9), f'{t:.1f} s', 2); put(G, 'Sent before the contents show', band(by['n'] / 1e6, .6, 5), f"{by['n'] / 1e6:.2f} MB (uncompressed server)")
    cls = g.evaluate('window.__cls'); put(G, 'Layout stays still while loading', band(cls, .02, .25), f'{cls:.3f}', 2)
    g = page(); go(g, 'domus', 1500); g.reload(); g.wait_for_timeout(2500); g.context.set_offline(True)
    try: g.reload(timeout=8000); g.wait_for_function("document.querySelectorAll('.leaf-index a').length>50", timeout=6000); off = 1
    except Exception: off = 0
    put(G, 'Opens without a connection after a visit', 100 * off, '')

    # ---- Soundness
    G = 'Soundness'; over, errs = [], []
    for w, h in SIZES:
        g = page(w, h, reduced_motion='reduce')
        for v in VIEWS:
            go(g, v, 500); s = g.evaluate('document.documentElement.scrollWidth')
            if s > w: over.append(f'{v}@{w}')
        errs += g.errs; g.context.close()
    put(G, 'No sideways overflow (11 views, 7 widths)', 100 - 100 * len(over) / 77, over or 'none', 2); put(G, 'No script errors or missing files', 100 - 20 * len(errs), errs[:3] or 'none', 2)
    g = page(); go(g, 'domus'); g.locator('.leaf-index a').nth(5).click(); g.wait_for_timeout(700); u = g.url; g.locator('#next-chapter-btn').click(); g.wait_for_timeout(700); g.go_back(); g.wait_for_timeout(600); a = g.url == u; g.go_back(); g.wait_for_timeout(500); put(G, 'Back and Forward work', 50 * a + 50 * g.is_visible('#panel-domus'), '')
    g = page(); go(g, 'read/MNP-CAP-VI', 1500); g.emulate_media(media='print'); k = g.evaluate("['.sitebar','.reader-bar','#ebook-toc'].filter(s=>document.querySelector(s)?.checkVisibility()).length"); put(G, 'Prints as text alone', 100 - 34 * k, '')

    # ---- Consistency
    G = 'Consistency'; css = urllib.request.urlopen(B + 'styles.css').read().decode()
    sp = [float(x) for d in re.findall(r'(?:margin|padding|gap)[a-z-]*:\s*([^;}]+)', css) for x in re.findall(r'(?<![\w.])(\d+(?:\.\d+)?)px', d)]; sp = [x for x in sp if x > 2]; k = sum(1 for x in sp if x % 4 == 0); put(G, 'Spacing on a 4px step', 100 * k / len(sp), f'{k}/{len(sp)}')
    g = page(); fs = set(); fam = set()
    for v in VIEWS:
        go(g, v, 500)
        for a, f in g.evaluate("[...document.querySelectorAll('.sitebar *,.panel:not([hidden]) *')].filter(e=>[...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&e.checkVisibility()&&!e.closest('svg,mjx-container,.mnp-body')).map(e=>{const s=getComputedStyle(e);return[Math.round(parseFloat(s.fontSize)*2)/2,s.fontFamily.split(',')[0]]})"): fs.add(a); fam.add(f)
    put(G, 'A short scale of type sizes', band(len(fs), 10, 26), f'{len(fs)} sizes'); put(G, 'Only the book\'s typefaces', 100 - 25 * len([f for f in fam if not re.search('Garamond|Fell|Unifraktur|monospace', f)]), sorted(fam))
    br.close()

groups = {}
for r in out: groups.setdefault(r['group'], []).append(r)
print(f'{len(out)} measurements'); tot = []
for k, rs in groups.items():
    s = sum(r['score'] * r['weight'] for r in rs) / sum(r['weight'] for r in rs); tot.append(s); print(f'\n{k}: {s:.1f}')
    for r in rs:
        if r['score'] < 100: print(f"   {r['score']:5.1f}  {r['name']}  [{r['raw']}]")
print(f'\nOVERALL {sum(tot) / len(tot):.1f}')
if A.json: json.dump(dict(overall=sum(tot) / len(tot), rows=out), open(A.json, 'w'), indent=1, ensure_ascii=False)
