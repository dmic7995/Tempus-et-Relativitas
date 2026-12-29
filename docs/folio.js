/* folio.js -- the scholar's tools around the text: search, references, plates, quoting, place-keeping, chronology.
   app.js draws the texts and announces each one (ter:ready, ter:chapter, ter:maths); everything here listens to that. */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const BLOCKS = 'p,h3,h4,h5,li,figcaption,td,.mx-math';     // numbered p0, p1 ... in the treatise; Urbano's passages carry data-p
  const fold = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ');
  const host = $('#reader-host');
  const blocks = () => $$('.mnp-body', host).flatMap((b) => $$(BLOCKS, b));
  let T = null;                                              // window.TER, once the texts are in
  const esc = (s) => T.esc(s);

  // ---------- A word at the foot of the screen ----------
  let toastTimer;
  const toast = (msg) => { const el = $('#toast'); el.textContent = msg; el.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 3200); };
  const copy = async (text, done) => { try { await navigator.clipboard.writeText(text); toast(done); } catch (_) { toast('Copying is not allowed in this browser'); } };
  const addressOf = (route) => new URL('#' + route, location.href).href;

  // ---------- Going to a place in a text ----------
  let hold = null;   // the place to stay at while maths and pictures are still arriving
  const placeEl = (at) => {
    const p = /^p(\d+)$/.exec(at);
    if (p) return $(`.bi-cell[data-p="${p[1]}"]`, host) || blocks()[Number(p[1])];
    return document.getElementById(at);
  };
  const settle = () => { if (hold?.isConnected) hold.scrollIntoView({ block: 'start', behavior: 'instant' }); };
  const goTo = (at, words) => {
    const el = placeEl(at);
    if (!el) return;
    hold = el; settle();
    el.classList.remove('mx-arrive'); void el.offsetWidth; el.classList.add('mx-arrive');
    if (words) mark(el, words);
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((e) => window.addEventListener(e, () => { hold = null; }, { passive: true, capture: true }));
  new ResizeObserver(() => settle()).observe(host);

  // the words looked for, marked without touching the text
  const mark = (el, words) => {
    if (!window.Highlight || !CSS.highlights) return;
    const ranges = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const low = n.data.toLowerCase(), plain = fold(n.data).length === n.data.length ? fold(n.data) : low;
      words.forEach((w) => { for (let i = plain.indexOf(w); i >= 0 && w; i = plain.indexOf(w, i + w.length)) { const r = new Range(); r.setStart(n, i); r.setEnd(n, i + w.length); ranges.push(r); } });
    }
    CSS.highlights.set('found', new Highlight(...ranges));
  };

  // ---------- Search ----------
  let shelf = null;
  const plain = (html) => { const d = document.createElement('i'); d.innerHTML = String(html || '').replace(/<br\s*\/?>/gi, ' '); return d.textContent; };
  const buildShelf = () => {
    if (shelf) return;
    shelf = [];
    const put = (item, at, text, lang, head) => { const s = text.replace(/\\\(|\\\)|\\\[|\\\]/g, '').replace(/\s+/g, ' ').trim(); if (s.length > 1) shelf.push({ item, at, text: s, key: fold(s), lang, head }); };
    const parser = new DOMParser();
    T.entries.forEach((a) => {
      put(a, '', T.fullTitle(a) + (a.en_title ? ` (${a.en_title})` : ''), '', 2);
      if (a.mnp) {
        const doc = parser.parseFromString(`<div class="mnp-body">${a.mnp.html}</div>`, 'text/html');
        $$(`.mnp-body`, doc).flatMap((b) => $$(BLOCKS, b)).forEach((b, i) => { if (!b.querySelector(BLOCKS)) put(a, `p${i}`, b.textContent, '', /^H/.test(b.tagName) ? 1 : 0); });
      } else {
        const body = (a.seq || []).filter((x) => x.k !== 'fn');
        body.forEach((x, i) => ['es', 'en'].forEach((l) => x[l] && put(a, `p${i}`, plain(x[l]), l, x.k === 'sh' || x.k === 'h' ? 1 : 0)));
        (a.seq || []).filter((x) => x.k === 'fn').forEach((x, i) => put(a, `n${i}`, plain(x.en || x.es), 'en', 0));
      }
    });
  };
  const input = $('#find-input'), results = $('#find-results'), count = $('#find-count'), find = $('#find');
  const snippet = (row, words) => {
    const same = row.key.length === row.text.length, at = Math.max(0, row.key.indexOf(words[0]));
    const from = at < 70 ? 0 : row.text.indexOf(' ', at - 60) + 1;
    let s = esc((from ? '… ' : '') + row.text.slice(from, from + 210) + (row.text.length > from + 210 ? ' …' : ''));
    if (same) words.forEach((w) => { const key = fold(s); if (key.length !== s.length) return; let o = '', i = 0; for (let j = key.indexOf(w); j >= 0; j = key.indexOf(w, i)) { if (/<[^>]*$/.test(s.slice(0, j))) { o += s.slice(i, j + w.length); } else o += s.slice(i, j) + `<mark>${s.slice(j, j + w.length)}</mark>`; i = j + w.length; } s = o + s.slice(i); });
    return s;
  };
  let lastWords = [];
  const search = () => {
    const q = input.value, k = fold(q).trim();
    results.scrollTop = 0;
    if (k.length < 2) { results.innerHTML = ''; count.textContent = ''; results.dataset.q = q; return; }
    buildShelf();
    const words = k.split(' '), hits = [];
    shelf.forEach((r, i) => {
      const whole = r.key.indexOf(k);
      if (whole < 0 && !words.every((w) => r.key.includes(w))) return;
      const wordStart = whole === 0 || (whole > 0 && !/[a-z0-9]/.test(r.key[whole - 1]));
      hits.push([r.head * 4 + (whole >= 0 ? 6 : 0) + (wordStart ? 2 : 0) - r.key.length / 4000, i, r]);
    });
    hits.sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    const by = new Map();
    hits.forEach(([, , r]) => { const g = by.get(r.item) || []; g.push(r); by.set(r.item, g); });
    lastWords = hits[0]?.[2].key.includes(k) ? [k] : words;
    count.textContent = hits.length ? `${hits.length.toLocaleString()} ${hits.length === 1 ? 'passage' : 'passages'} in ${by.size} ${by.size === 1 ? 'chapter' : 'chapters'}` : 'Nothing found. Try fewer words, or another language.';
    results.innerHTML = [...by].slice(0, 24).map(([item, rows]) => `
      <section><h3>${esc(T.fullTitle(item))}<span>${item.mnp ? 'Mensura' : T.articles.includes(item) ? 'Divus Thomas' : 'Urbano, 1926'}</span></h3>
      ${rows.slice(0, 3).map((r) => `<a href="#read/${esc(item.id)}${r.at ? `/${r.at}` : ''}"${r.lang ? ` lang="${r.lang}"` : ''}>${snippet(r, lastWords)}</a>`).join('')}
      ${rows.length > 3 ? `<p>and ${rows.length - 3} more here</p>` : ''}</section>`).join('');
    results.dataset.q = q;
  };
  let typing;
  input.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(search, shelf ? 40 : 0); });
  const openFind = (q) => {
    if (!T) { toast('The texts are still arriving'); return; }
    if (!find.open) find.showModal();
    if (q != null) { input.value = q; search(); }
    input.focus(); input.select();
    setTimeout(buildShelf, 60);
  };
  $('#find-open').addEventListener('click', () => openFind());
  $('#find .find-head').addEventListener('submit', (e) => { if (e.submitter?.value !== 'close') { e.preventDefault(); $('a', results)?.click(); } });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openFind(); return; }
    if (find.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      const all = [input, ...$$('a', results)], i = all.indexOf(document.activeElement);
      all[Math.max(0, Math.min(all.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); e.preventDefault();
    }
    if (e.shiftKey && !find.open && host.checkVisibility() && ['ArrowLeft', 'ArrowRight'].includes(e.key) && !e.target.closest('input,select,textarea,[role=tab]') && getSelection().isCollapsed) { e.preventDefault(); T?.step(e.key === 'ArrowRight' ? 1 : -1); }
  });
  results.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); find.close();
    const [, id, at] = a.hash.split('/'), words = lastWords;
    if (location.hash === a.hash) { goTo(at, words); return; }
    pending = words; location.hash = a.hash;
  });
  let pending = null;
  [find, $('#plate-view')].forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  // ---------- The small panel: a source, an equation, a term ----------
  const pop = $('#cite-pop');
  const openPop = (from, html) => {
    pop.innerHTML = html;
    pop.showPopover();
    const r = from.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    if (innerWidth <= 700) { pop.style.left = pop.style.top = ''; } else {
      pop.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
      pop.style.top = `${r.bottom + h + 12 < innerHeight ? r.bottom + 8 : Math.max(12, r.top - h - 8)}px`;
    }
    popFrom = from;
  };
  let popFrom = null;
  pop.addEventListener('toggle', (e) => { if (e.newState === 'closed' && pop.contains(document.activeElement)) popFrom?.focus(); });
  pop.addEventListener('click', (e) => { if (e.target.closest('a')) pop.hidePopover(); });
  const act = (el, label) => { el.tabIndex = 0; el.setAttribute('role', 'button'); if (label) el.setAttribute('aria-label', label); };
  host.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"]')) { e.preventDefault(); e.target.click(); } });

  // where each equation, figure and source is
  let where = null;
  const survey = () => {
    if (where) return where;
    where = { eq: new Map(), fig: new Map(), chap: new Map(), bib: new Map() };
    T.chapters.forEach((a) => {
      const c = a.mnp; if (!c?.html) return;
      if (/^(Caput|Appendix)/.test(c.label || '')) where.chap.set(c.number, a);
      for (const m of c.html.matchAll(/<div class="mx-math">([\s\S]*?)<\/div>/g)) for (const g of m[1].matchAll(/\\tag\{([^}]+)\}/g)) where.eq.set(g[1], { a, tex: m[1] });
      for (const m of c.html.matchAll(/<img src="([^"]+)" alt="Figura ([^"]+)"/g)) where.fig.set(m[2], { a, src: m[1] });
      for (const m of c.html.matchAll(/id="(bib-[^"]+)"><span class="mx-bibno">\[(\d+)\]/g)) where.bib.set(m[2], { a, at: m[1] });
    });
    return where;
  };
  const REF = /(Chapter|Appendix)[\s\u00a0]([IVX]+|[A-G])(?![\w.])|\(([IVX]+|[A-G])\.(\d+)\)|(Figura)[\s\u00a0]([IVX]+\.\d+|[A-G]\.\d+)/g;
  const linkRefs = (body, here) => {
    const w = survey(), walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('a,.mx-lbl,.mx-math,h3,h4,.mx-cite,.mx-bibitem,mjx-container') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)), jobs = [];
    for (let n; (n = walk.nextNode());) if (REF.test(n.data)) { REF.lastIndex = 0; jobs.push(n); }
    jobs.forEach((n) => {
      const out = document.createDocumentFragment(); let i = 0;
      for (const m of n.data.matchAll(REF)) {
        const before = n.data.slice(0, m.index);
        if (before.split('\\(').length !== before.split('\\)').length) continue;      // inside a formula
        let el = null;
        if (m[1]) { const c = w.chap.get(m[2]); if (c && c !== here) { el = document.createElement('a'); el.href = `#read/${c.id}`; el.title = c.title; } }
        else if (m[3]) { const no = `${m[3]}.${m[4]}`; if (w.eq.has(no)) { el = document.createElement('span'); el.className = 'x-ref'; el.dataset.eq = no; act(el); } }
        else if (w.fig.has(m[6])) { el = document.createElement('span'); el.className = 'x-ref'; el.dataset.fig = m[6]; act(el); }
        if (!el) continue;
        el.textContent = m[0];
        out.append(n.data.slice(i, m.index), el); i = m.index + m[0].length;
      }
      if (i) { out.append(n.data.slice(i)); n.replaceWith(out); }
    });
  };
  host.addEventListener('click', (e) => {
    const cite = e.target.closest('.mx-cite'), ref = e.target.closest('.x-ref'), term = e.target.closest('.gloss'), plate = e.target.closest('[data-plate]'), link = e.target.closest('.h-link');
    if (cite) {
      const src = cite.dataset.src || '', parts = src.split(/(?=\[\d+\] )/).filter(Boolean);
      openPop(cite, parts.map((s) => { const no = /^\[(\d+)\]/.exec(s)?.[1], b = no && survey().bib.get(no); return `<p>${esc(s)}</p>${b ? `<a href="#read/${b.a.id}/${b.at}">Open in the Fontes</a>` : ''}`; }).join('') || '<p>The source is listed in the Fontes.</p>');
    } else if (ref?.dataset.eq) {
      const q = survey().eq.get(ref.dataset.eq);
      openPop(ref, `<div class="mx-math">${q.tex}</div><a href="#read/${q.a.id}/eq-${ref.dataset.eq}">Go to it in ${esc(q.a.title)}</a>`);
      window.MathJax?.typesetPromise?.([pop]).then(() => { if (pop.matches(':popover-open')) { const h = pop.innerHTML; openPop(ref, h); } });
    } else if (ref?.dataset.fig) { const f = survey().fig.get(ref.dataset.fig); openPlate(f.src, `Figura ${ref.dataset.fig}`, `<a href="#read/${f.a.id}/fig-${ref.dataset.fig}">Go to it in ${esc(f.a.title)}</a>`); }
    else if (term) { const g = glossary(T.active())[Number(term.dataset.g)]; openPop(term, glossHtml(g)); }
    else if (link) { copy(addressOf(`read/${T.active().id}/${link.parentElement.id}`), 'Link to this section copied'); }
    else if (plate && !e.target.closest('a')) openPlate(plate.currentSrc || plate.src, plate.alt, plate.closest('figure')?.querySelector('figcaption')?.innerHTML || '');
  });

  // ---------- Glossary and syllogisms, prepared with the edition ----------
  const glossary = (a) => T.apparatus?.glossary?.[a?.id] || [];
  const glossHtml = (g) => `<h3>${esc(g.en)}</h3><p class="g-forms"><span lang="la">${esc(g.la)}</span>, <span lang="es">${esc(g.es)}</span></p><p>${esc(g.plain)}</p>${g.thom ? `<p><strong>For the Thomist:</strong> ${esc(g.thom)}</p>` : ''}`;
  const addApparatus = (a, art) => {
    const gl = glossary(a), sy = T.apparatus?.syllogisms?.[a.id] || [];
    if (!gl.length && !sy.length) return;
    const el = document.createElement('section');
    el.className = 'apparatus';
    el.innerHTML = `${gl.length ? `<details open><summary>Terms in this section</summary><dl>${gl.map((g) => `<div><dt>${esc(g.en)} <span lang="la">${esc(g.la)}</span></dt><dd>${esc(g.plain)}${g.thom ? ` <em>${esc(g.thom)}</em>` : ''}</dd></div>`).join('')}</dl></details>` : ''}
      ${sy.length ? `<details><summary>The arguments in form</summary>${sy.map((s) => `<div class="syl"><h3>${esc(s.t)}</h3><p>${esc(s.form).replace(/\n/g, '<br>').replace(/(Major|Minor|Conclusion):/g, '<strong>$1.</strong>')}</p><p class="syl-who">${esc(s.who)}</p></div>`).join('')}</details>` : ''}
      <p class="apparatus-note">Prepared for this edition; not part of Fr. Urbano&rsquo;s text.</p>`;
    art.append(el);
    // the first time a term is used, it can be opened in place
    gl.forEach((g, i) => ['en', 'es'].forEach((l) => {
      const word = String(g[l] || '').replace(/\s*\(.*$/, ''); if (word.length < 4) return;
      const re = new RegExp(`(?<![\\p{L}])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'iu');
      for (const p of $$(`.bi p[lang="${l}"]`, art)) {
        const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('.gloss,sup') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
        for (let n; (n = walk.nextNode());) {
          const m = re.exec(n.data); if (!m) continue;
          const s = document.createElement('span'), tail = n.splitText(m.index); tail.data = tail.data.slice(m[0].length);
          s.className = 'gloss'; s.dataset.g = i; s.textContent = m[0]; act(s); tail.before(s); return;
        }
      }
    }));
  };

  // ---------- Plates: a figure opened large, to move and magnify ----------
  const view = $('#plate-view'), stage = $('#plate-stage');
  const cam = { x: 0, y: 0, k: 1 }, fingers = new Map();
  const draw = () => { const im = $('img', stage); if (im) im.style.transform = `translate(${cam.x}px,${cam.y}px) scale(${cam.k})`; };
  const zoom = (f, cx = 0, cy = 0) => { const k = Math.max(1, Math.min(6, cam.k * f)); cam.x = cx - (cx - cam.x) * (k / cam.k); cam.y = cy - (cy - cam.y) * (k / cam.k); cam.k = k; if (k === 1) cam.x = cam.y = 0; draw(); };
  const fromCentre = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; };
  const openPlate = (src, alt, caption) => { Object.assign(cam, { x: 0, y: 0, k: 1 }); stage.innerHTML = `<img src="${esc(src)}" alt="${esc(alt)}" draggable="false">`; $('#plate-cap').innerHTML = caption; if (!view.open) view.showModal(); };
  stage.addEventListener('wheel', (e) => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0016), ...fromCentre(e)); }, { passive: false });
  stage.addEventListener('dblclick', (e) => zoom(cam.k > 1 ? 0.01 : 2.5, ...fromCentre(e)));
  stage.addEventListener('pointerdown', (e) => { stage.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); });
  stage.addEventListener('pointermove', (e) => {
    const was = fingers.get(e.pointerId); if (!was) return;
    const other = [...fingers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) { const d = (p) => Math.hypot(p[0] - other[0], p[1] - other[1]) || 1; zoom(d([e.clientX, e.clientY]) / d(was), ...fromCentre({ clientX: (e.clientX + other[0]) / 2, clientY: (e.clientY + other[1]) / 2 })); }
    else if (cam.k > 1) { cam.x += e.clientX - was[0]; cam.y += e.clientY - was[1]; draw(); }
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
  });
  ['pointerup', 'pointercancel'].forEach((n) => stage.addEventListener(n, (e) => fingers.delete(e.pointerId)));
  view.addEventListener('click', (e) => { const d = e.target.closest('[data-plate-do]')?.dataset.plateDo; if (d === 'in') zoom(1.5); if (d === 'out') zoom(1 / 1.5); if (d === 'close' || e.target.closest('.plate-cap a')) view.close(); });
  view.addEventListener('keydown', (e) => { if (e.key === '+' || e.key === '=') zoom(1.5); if (e.key === '-') zoom(1 / 1.5); });

  // ---------- Quoting: a passage with its exact place ----------
  const bar = $('#quote-bar');
  const ROMAN = ['I', 'II', 'III'];
  const locate = (node) => {
    const el = node.nodeType === 1 ? node : node.parentElement, a = T.active();
    if (!el || !a) return null;
    if (a.mnp) {
      const all = blocks(), b = el.closest(BLOCKS); if (!b) return null;
      const i = all.indexOf(b); let sec = null, para = 0;
      for (let j = i; j >= 0; j--) { if (all[j].tagName === 'H3') { sec = all[j]; break; } if (all[j].tagName === 'P' && !all[j].closest('figcaption,.mx-box,.mx-quaestio') && !all[j].matches('.mx-quaestio')) para++; }
      const label = sec?.querySelector('.mx-secno')?.textContent.trim() || (sec ? `“${sec.firstChild.textContent.trim()}”` : '');
      return { at: `p${i}`, short: `${label || a.mnp.label}, par. ${Math.max(1, para)}`, cite: `Mensura, Numerus, Pondus, ${a.mnp.number ? `${a.mnp.label.replace('Caput', 'ch.').replace('Appendix', 'app.')}` : a.mnp.label}${label ? `, ${label}` : ''}, par. ${Math.max(1, para)}` };
    }
    const c = el.closest('.bi-cell'); if (!c) return null;
    const pg = c.dataset.pg, same = $$(`.bi-cell[data-pg="${pg}"]`, host).filter((x) => $('p', x) && $('p', x).lang === ($('p', c)?.lang || 'es')), par = same.indexOf(c) + 1, en = $('[lang]', c)?.lang === 'en';
    const tr = en ? ' (English translation of this edition)' : '';
    if (T.articles.includes(a)) { const libro = /libro/.test(a.pages || ''); return { at: `p${c.dataset.p}`, short: `p. ${pg}, par. ${par}`, cite: `Luis Urbano, O.P., “${a.group.split(': ').slice(1).join(': ')},” ${a.src.replace(/, pp\. .*/, '')}, ${libro ? `text from the 1926 book, p. ${pg}` : `p. ${pg}`}, par. ${par}${tr}` }; }
    const m = /^C(\d)(?:A(\w+)|P)$/.exec(a.id), ap = /^AP(\d+)$/.exec(a.id);
    const part = m ? `ch. ${ROMAN[m[1] - 1]}, ${m[2] ? `art. ${m[2]}` : 'preamble'}` : ap ? `appendix, no. ${ap[1]}` : 'introduction';
    return { at: `p${c.dataset.p}`, short: `p. ${pg}, par. ${par}`, cite: `Luis Urbano, O.P., Einstein y Santo Tomás (Madrid: La Ciencia Tomista; Valencia: Real Convento de Predicadores, 1926), ${part}, p. ${pg}, par. ${par}${tr}` };
  };
  let quoted = null, selTimer;
  document.addEventListener('selectionchange', () => {
    clearTimeout(selTimer);
    selTimer = setTimeout(() => {
      const s = getSelection(), text = s.toString().trim();
      if (!T || s.isCollapsed || text.length < 3 || !host.contains(s.anchorNode) || !host.contains(s.focusNode)) { bar.hidden = true; return; }
      const r = s.getRangeAt(0), spot = locate(r.startContainer); if (!spot) { bar.hidden = true; return; }
      quoted = { text: text.replace(/\s+/g, ' '), ...spot };
      bar.hidden = false;
      placeBar();
    }, 220);
  });
  const placeBar = () => {
    if (bar.hidden || !getSelection().rangeCount) return;
    if (matchMedia('(pointer: coarse)').matches) { bar.style.left = bar.style.top = ''; return; }
    const b = getSelection().getRangeAt(0).getBoundingClientRect();
    bar.style.left = `${Math.max(12, Math.min(innerWidth - bar.offsetWidth - 12, b.left + b.width / 2 - bar.offsetWidth / 2))}px`;
    // above the passage; below it near the top of the screen; and on screen for as long as any of the passage is
    const want = b.top > 120 ? b.top - bar.offsetHeight - 8 : b.bottom + 8, seen = b.bottom > 64 && b.top < innerHeight;
    bar.style.top = `${seen ? Math.max(64, Math.min(innerHeight - bar.offsetHeight - 12, want)) : -200}px`;
  };
  window.addEventListener('scroll', placeBar, { passive: true });
  bar.addEventListener('pointerdown', (e) => e.preventDefault());   // keep the selection
  bar.addEventListener('click', (e) => {
    const d = e.target.closest('[data-quote]')?.dataset.quote; if (!d || !quoted) return;
    const id = T.active().id;
    if (d === 'cite') copy(`“${quoted.text}”\n${quoted.cite}.\n${addressOf(`read/${id}/${quoted.at}`)}`, 'Copied with its citation');
    if (d === 'link') copy(addressOf(`read/${id}/${quoted.at}`), 'Link to this passage copied');
    if (d === 'note') { T.addNote({ chapterId: id, at: quoted.at, anchor: quoted.short, note: quoted.text }); toast('Kept under Notes and sources'); renderNotes(); }
    bar.hidden = true; getSelection().removeAllRanges();
  });

  // ---------- Notes, and the book's own index ----------
  const renderNotes = () => {
    const list = T.notes(), box = $('#my-notes');
    box.innerHTML = list.length ? `<ul class="note-list">${list.map((n) => { const a = T.entries.find((x) => x.id === n.chapterId); return `<li><a href="#read/${esc(n.chapterId)}${n.at ? `/${esc(n.at)}` : ''}">${esc(a ? T.fullTitle(a) : n.chapterId)}${n.anchor ? `, ${esc(n.anchor)}` : ''}</a><p>${esc(n.note || '')}</p><button type="button" class="theme-btn" data-drop="${esc(n.id)}">Remove</button></li>`; }).join('')}</ul><button type="button" class="theme-btn" id="notes-copy">Copy all notes</button>` : '<p class="ph-hint">None yet.</p>';
  };
  let dropped = null;
  $('#my-notes').addEventListener('click', (e) => {
    const id = e.target.closest('[data-drop]')?.dataset.drop;
    if (id) { dropped = T.notes().find((n) => n.id === id); T.removeNote(id); renderNotes(); const el = $('#toast'); toast('Note removed. '); const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.onclick = () => { T.addNote(dropped); renderNotes(); toast('Note put back'); }; el.append(b); }
    if (e.target.id === 'notes-copy') copy(T.notes().map((n) => { const a = T.entries.find((x) => x.id === n.chapterId); return `${a ? T.fullTitle(a) : n.chapterId}, ${n.anchor || ''}\n“${n.note || ''}”${n.at ? `\n${addressOf(`read/${n.chapterId}/${n.at}`)}` : ''}`; }).join('\n\n'), 'All notes copied');
  });
  const pageHref = (pg) => {
    for (const a of T.book) { const i = (a.seq || []).filter((x) => x.k !== 'fn').findIndex((x) => String(x.pg).toLowerCase() === String(pg).toLowerCase()); if (i >= 0) return `#read/${a.id}/p${i}`; }
    return '';
  };
  const renderBookIndex = () => {
    const ix = T.bookData?.back_matter?.indice; if (!ix) return;
    const tidy = (s) => String(s || '').replace(/\.{3,}\s*$/, '').trim();
    const row = (x) => { const h = pageHref(x.page), name = [tidy(x.label), tidy(x.heading), tidy(x.sub)].filter(Boolean).join('. '); return `<li><span>${h ? `<a href="${h}">${esc(name)}</a>` : esc(name)}${x.desc ? `<br><small>${esc(tidy(x.desc))}</small>` : ''}</span>${x.page ? `<span class="ix-n">${esc(x.page)}</span>` : ''}${x.entries ? `<ol>${x.entries.map(row).join('')}</ol>` : ''}</li>`; };
    $('#book-index').innerHTML = `<ol class="book-index" lang="es">${ix.entries.map(row).join('')}</ol>`;
  };

  // ---------- Chronology ----------
  const renderChronology = () => {
    const src = T.chapters.find((a) => a.id === 'MNP-APP-E'); if (!src) return;
    const doc = new DOMParser().parseFromString(src.mnp.html, 'text/html');
    const rows = $$('tr', doc).map((tr) => [...tr.children].map((td) => td)).filter((c) => c.length === 2 && /^\s*\d{4}/.test(c[0].textContent)).map(([y, what]) => ({ y: y.textContent.trim(), n: Number(y.textContent.trim().slice(0, 4)), html: what.innerHTML, text: what.textContent }));
    const list = $('#chron-list'), axis = $('#chron-axis');
    const who = (s) => (/^[^:;.,(]+/.exec(s)?.[0] || s).trim().split(/ and | & /)[0];
    list.innerHTML = rows.map((r, i) => `<li><button type="button" data-find="${esc(who(r.text))}" data-i="${i}"><strong>${esc(r.y)}</strong><span>${r.html}</span></button></li>`).join('');
    // before 1600 the scale would be nearly empty; those events stand at its beginning
    const x = (n) => 100 * (Math.max(1600, n) - 1600) / (1960 - 1600);
    axis.innerHTML = `${[1600, 1700, 1800, 1900].map((c) => `<b style="left:${x(c)}%">${c}</b>`).join('')}${rows.map((r) => `<i style="left:${x(r.n)}%"></i>`).join('')}<u></u>`;
    const span = $('u', axis), ticks = $$('i', axis);
    const follow = () => {
      const L = list.getBoundingClientRect(), on = $$('li', list).map((li) => { const r = li.getBoundingClientRect(); return r.left >= L.left - 40 && r.right <= L.right + 40; });
      ticks.forEach((t, i) => t.classList.toggle('on', on[i]));
      const a = on.indexOf(true), b = on.lastIndexOf(true); if (a < 0) return;
      span.style.left = `${x(rows[a].n)}%`; span.style.width = `${Math.max(1, x(rows[b].n) - x(rows[a].n))}%`;
    };
    list.addEventListener('scroll', () => requestAnimationFrame(follow), { passive: true }); addEventListener('resize', follow);
    axis.addEventListener('click', (e) => { const r = axis.getBoundingClientRect(), n = 1600 + 360 * (e.clientX - r.left) / r.width; const i = rows.reduce((best, q, j) => (Math.abs(q.n - n) < Math.abs(rows[best].n - n) ? j : best), 0); list.scrollTo({ left: list.children[i].offsetLeft - list.offsetLeft, behavior: T.reduce() ? 'instant' : 'smooth' }); });
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-find]'); if (b) openFind(b.dataset.find); });
    follow(); new IntersectionObserver((en) => en[0].isIntersecting && follow()).observe(list);
  };

  // ---------- Keeping the place ----------
  const line = $('#read-progress');
  let headings = [], saveTimer, queued = false;
  const track = () => {
    queued = false;
    const open = T && host.childElementCount && host.checkVisibility();
    line.style.transform = 'scaleX(0)';
    if (!open) return;
    const r = host.getBoundingClientRect(), pct = Math.max(0, Math.min(1, (innerHeight - r.top - innerHeight * 0.25) / r.height)), a = T.active();
    line.style.transform = `scaleX(${pct})`;
    let now = null; headings.forEach((h) => { if (h.getBoundingClientRect().top < innerHeight * 0.3) now = h; });
    $$('#ebook-toc .toc-link[data-jump-anchor]').forEach((b) => { const on = now && b.dataset.jumpAnchor === now.id; if (on === b.hasAttribute('aria-current')) return; if (on) { b.setAttribute('aria-current', 'location'); if (matchMedia('(min-width:1100px)').matches) b.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } else b.removeAttribute('aria-current'); });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (scrollY < 200 || !host.checkVisibility() || T.active() !== a) return;
      const cells = a.mnp ? blocks() : $$('.bi-cell[data-p]', host); let best = null, d = Infinity;
      cells.forEach((el, i) => { const y = Math.abs(el.getBoundingClientRect().top - 72); if (y < d && el.offsetHeight) { d = y; best = a.mnp ? `p${i}` : `p${el.dataset.p}`; } });
      const all = T.reading(); all[a.id] = { at: best, pct: Math.max(all[a.id]?.pct || 0, Math.round(pct * 100)) };
      try { localStorage.setItem(T.readingKey, JSON.stringify(all)); } catch (_) {}
    }, 350);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(track); } };
  window.addEventListener('scroll', ask, { passive: true }); window.addEventListener('resize', ask); window.addEventListener('hashchange', ask);
  document.addEventListener('click', () => setTimeout(ask, 260));

  // ---------- Each text, as it is drawn ----------
  document.addEventListener('ter:chapter', (e) => {
    const a = e.detail, art = $('article', host); T = window.TER; if (!T || !art) return;
    hold = null; window.CSS?.highlights?.delete('found'); bar.hidden = true;
    $$('.mx-cite[title]', art).forEach((c) => { c.dataset.src = c.title; c.removeAttribute('title'); act(c, `Source ${c.textContent}`); });
    if (a.mnp) {
      const body = $('.mnp-body', art);
      $$('th', body).filter((h) => !h.textContent.trim()).forEach((h) => h.replaceWith(document.createElement('td')));   // an empty heading names nothing
      $$('.mx-math', body).forEach((m) => { const g = /\\tag\{([^}]+)\}/.exec(m.textContent); if (g && !m.id) m.id = `eq-${g[1]}`; });
      $$('.mx-fig img,.mx-dia img', body).forEach((im) => { const f = im.closest('figure'), no = /Figura (.+)/.exec(im.alt)?.[1]; if (no && f && !f.id) f.id = `fig-${no}`; im.dataset.plate = ''; im.alt = im.alt || 'Diagram'; act(im); });
      linkRefs(body, a);
    } else addApparatus(a, art);
    headings = $$('h3[id]', art);
    headings.forEach((h) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'h-link'; b.setAttribute('aria-label', `Copy a link to ${h.textContent.trim()}`); b.innerHTML = '<span aria-hidden="true">§</span>'; h.append(b); });
    const inst = T.instruments.filter((i) => i.chap === a.id);
    if (inst.length) { const n = document.createElement('nav'); n.className = 'inst-links'; n.setAttribute('aria-label', 'Instruments of this chapter'); n.innerHTML = inst.map((i) => `<a href="#instruments/${i.slug}"><img class="day" src="instruments/thumbs/${i.slug}-day.webp" alt="" width="96" height="64"><img class="night" src="instruments/thumbs/${i.slug}-night.webp" alt="" width="96" height="64"><span>${esc(i.name)}<small>Open the instrument</small></span></a>`).join(''); $('.mnp-head', art).after(n); }
    if (pending) { const w = pending, at = location.hash.split('/')[2]; pending = null; if (at) setTimeout(() => goTo(at, w), 0); }
    ask();
  });
  document.addEventListener('ter:maths', () => { settle(); ask(); });
  document.addEventListener('ter:ready', () => {
    T = window.TER; T.goTo = (at) => { const w = pending; pending = null; goTo(at, w); };
    renderNotes(); renderBookIndex(); renderChronology();
    window.addEventListener('hashchange', () => { if (location.hash === '#notes') renderNotes(); });
    $('[data-texts-tab="treatise-apparatus"]').addEventListener('click', renderNotes);
  });

  // a plate on the first page grows into the bench
  $('#instrument-gallery').addEventListener('click', (e) => {
    const a = e.target.closest('.plate'), im = a && $$('img', a).find((x) => x.checkVisibility());
    if (!im || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault(); im.style.viewTransitionName = 'plate';
    document.startViewTransition(async () => { im.style.viewTransitionName = ''; const done = new Promise((r) => window.addEventListener('hashchange', () => setTimeout(r, 0), { once: true })); location.hash = a.hash; await done; $('#bench-poster').style.viewTransitionName = 'plate'; }).finished.finally(() => { $('#bench-poster').style.viewTransitionName = ''; });
  });

  // after one visit the site opens without a connection
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
