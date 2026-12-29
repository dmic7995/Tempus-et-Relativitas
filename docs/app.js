(async function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const renderInlineHtml = (s) => esc(s)
    .replace(/&lt;(\/?)(i|em|b|strong|sup|sub|u|small)&gt;/gi, '<$1$2>')
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    .replace(/&lt;(small|span) style=&quot;[^&]*&quot;&gt;/gi, '<$1>')
    .replace(/&lt;sup\s+class=&quot;(fn)&quot;&gt;/gi, '<sup class="$1">')
    .replace(/&lt;span(?:\s+class=&quot;(eq|sc)&quot;)?&gt;/gi, (_, cls) => (cls ? `<span class="${cls}">` : '<span>'))
    .replace(/&lt;\/span&gt;/gi, '</span>');

  // Each instrument figure is its own page with its own palette button; keep it on the site's theme.
  const syncInstrumentTheme = () => {
    try {
      const doc = document.querySelector('#bench-frame')?.contentDocument;
      const want = document.documentElement.dataset.theme === 'nocturne' ? 'nocturne' : 'mensura';
      if (doc?.documentElement?.dataset.theme && doc.documentElement.dataset.theme !== want) doc.querySelector('#theme-toggle, #toggle-theme')?.click();
    } catch (_) {}
  };

  // Theme toggle (Mensura light / Marian Blue Nocturne dark mode)
  const themeBtn = $('#theme-toggle');
  const epigraph = $('#epigraph');
  const applyTheme = (mode) => {
    document.documentElement.dataset.theme = mode;
    themeBtn.setAttribute('aria-label', mode === 'nocturne' ? 'Switch to Mensura, the light theme' : 'Switch to Nocturne, the dark theme');
    epigraph.innerHTML = mode === 'nocturne'
      ? 'Signum magnum apparuit in caelo: mulier amicta sole, et luna sub pedibus eius.<span>Apoc. xii. 1</span>'
      : 'Sed omnia in mensura, et numero, et pondere disposuisti.<span>Sap. xi. 21</span>';
    try { localStorage.setItem('ter-theme', mode); } catch (_) {}
    syncInstrumentTheme();
  };
  const savedTheme = (() => { try { return localStorage.getItem('ter-theme'); } catch (_) { return null; } })();
  if (savedTheme === 'nocturne') applyTheme('nocturne');
  themeBtn?.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'nocturne' ? 'mensura' : 'nocturne'));

  // Primary branch tabs
  const tabs = [...document.querySelectorAll('.tab')];
  const showTab = (id) => {
    if (id === 'texts' && ready && !document.querySelector('#reader-host').childElementCount) renderReader();
    tabs.forEach((b) => {
      const on = b.dataset.tab === id;
      b.setAttribute('aria-selected', String(on));
      const p = $('#panel-' + b.dataset.tab);
      if (p) p.hidden = !on;
    });
  };
  tabs.forEach((b) => b.addEventListener('click', () => { showTab(b.dataset.tab); window.scrollTo({ top: 0, behavior: 'instant' }); syncRoute(); }));
  // arrow keys move between the tabs, as in any tab list
  document.addEventListener('keydown', (e) => {
    const tab = e.target.closest?.('[role="tab"]');
    if (!tab || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const all = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
    const next = all[(all.indexOf(tab) + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    next.focus(); next.click();
  });

  // Nested sub-tab switcher helper
  const wireSubtabs = (attrName, prefix) => {
    const btns = [...document.querySelectorAll(`[${attrName}]`)];
    const activate = (val) => {
      btns.forEach((btn) => {
        const on = btn.getAttribute(attrName) === val;
        btn.setAttribute('aria-selected', String(on));
        const sp = $(`#${prefix}-${btn.getAttribute(attrName)}`);
        if (sp) sp.hidden = !on;
      });
    };
    btns.forEach((btn) => btn.addEventListener('click', () => { activate(btn.getAttribute(attrName)); syncRoute(); }));
    return activate;
  };
  const showProgress = wireSubtabs('data-analytics-tab', 'subpanel');
  const showTexts = wireSubtabs('data-texts-tab', 'subpanel');
  let ready = false;   // set once the texts are loaded and drawn; until then the address is left alone

  // Before the texts arrive the asked-for part is already open, with its outline (styles.css, #reader-host:empty)
  const preview = () => { if (!ready) showTab({ read: 'texts', notes: 'texts', instruments: 'instruments', progress: 'analytics' }[location.hash.slice(1).split('/')[0]] || 'domus'); };
  preview();
  window.addEventListener('hashchange', preview);

  // no-cache: the browser asks whether a file has changed and reuses its copy when it has not
  const loadJson = async (relPath) => {
    for (const base of ['./' + relPath, ...(/^(localhost|127)/.test(location.hostname) || location.protocol === 'file:' ? ['../' + relPath] : [])]) {
      const candidate = base;
      try {
        const r = await fetch(candidate, { cache: 'no-cache' });
        if (r.ok) return await r.json();
      } catch (_) {}
    }
    return null;
  };

  const [mensura, urbano, recert, bookData, dtData, urbanoLedger, mensuraNotes, uplan, recertA, mensuraText, dtText, apparatus] = await Promise.all([
    loadJson('data/mensura_phases.json'),
    loadJson('data/urbano_status.json'),
    loadJson('data/recertification/manifest.json'),
    loadJson('data/book_data.json'),
    loadJson('data/thomist/divus_thomas_1925_1927.json'),
    loadJson('data/thomist/urbano_1926_edition_ledger.json'),
    loadJson('data/thomist/mensura_thomist_notes.json'),
    loadJson('data/urbano_phases.json'),
    loadJson('data/recertification/analytics.json'),
    loadJson('pdf/web/mensura_text.json'),
    loadJson('data/divus_thomas.json'),
    loadJson('data/book_apparatus.json')
  ]);

  // ---------- Addresses: #domus, #read/<chapter>, #notes, #instruments/<figure>, #progress/<view> ----------
  const activeItem = () => getDocumentChapters(activeDivision, activeOtherSection)[activeDocChapterIdx];
  const selected = (attr) => document.querySelector(`[${attr}][aria-selected="true"]`)?.getAttribute(attr);
  const currentRoute = () => {
    const tab = selected('data-tab');
    if (tab === 'texts') return selected('data-texts-tab') === 'treatise-apparatus' ? 'notes' : `read/${activeItem()?.id || ''}`;
    if (tab === 'instruments') return `instruments/${activeInstrument || INSTRUMENTS[0].slug}`;
    if (tab === 'analytics') return `progress/${selected('data-analytics-tab')}`;
    return 'domus';
  };
  const afterRoute = () => {
    const tab = selected('data-tab'), item = activeItem();
    if (tab === 'instruments') showInstrument(activeInstrument);
    const reading = tab === 'texts' && item && !currentRoute().startsWith('notes');
    const name = reading ? item.title : tab === 'instruments' ? 'Instruments' : tab === 'analytics' ? 'Progress' : tab === 'texts' ? 'Notes and sources' : '';
    document.title = name ? `${name} · Tempus et Relativitas` : 'Tempus et Relativitas';
    if (reading) {
      try { localStorage.setItem(LAST_KEY, JSON.stringify({ ...lastRead(), [item.mnp ? 'mnp' : 'urb']: item.id })); } catch (_) {}
    } else if (tab === 'domus') renderDomusIndex();
  };
  function syncRoute() {
    if (!ready) return;
    const now = `#${currentRoute()}`;
    if (location.hash !== now) history.pushState(null, '', now);
    afterRoute();
  }
  function applyRoute() {
    const [head, ...rest] = decodeURIComponent(location.hash.slice(1)).split('/');
    const arg = head === 'read' ? rest[0] : rest.join('/');
    const place = head === 'read' ? rest.slice(1).join('/') : '';
    if (head === 'main') return;
    if (place && currentRoute() === `read/${arg}`) { afterRoute(); window.TER.goTo(place); return; }
    if (location.hash === `#${currentRoute()}`) { showTab(selected('data-tab')); afterRoute(); if (head === 'read') window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    if (head === 'read' || head === 'notes') {
      showTab('texts');
      showTexts(head === 'notes' ? 'treatise-apparatus' : 'bilingual-editions');
      const item = head === 'read' && allReaderEntries.find((a) => a.id === arg);
      if (item) {
        activeDivision = item.mnp ? (item.mnp.part === 'pars2' ? 'mensura2' : 'mensura1') : 'other';
        if (!item.mnp) activeOtherSection = articleItems.includes(item) ? 'articles' : 'book';
        activeDocChapterIdx = getDocumentChapters(activeDivision, activeOtherSection).indexOf(item);
        renderReader();
      }
    } else if (head === 'instruments') {
      showTab('instruments'); showInstrument(arg);
    } else if (head === 'progress') {
      showTab('analytics');
      if (document.querySelector(`[data-analytics-tab="${CSS.escape(arg)}"]`)) showProgress(arg);
    } else showTab('domus');
    window.scrollTo({ top: 0, behavior: 'instant' });
    afterRoute();
    if (place) window.TER.goTo(place);
  }

  // Interactive status, Claude work dispatch & placeholder state
  const OVERRIDE_KEY = 'ter-status-overrides-v1';
  const PLACEHOLDER_KEY = 'ter-reader-placeholders-v1';
  const CLAUDE_DISPATCH_KEY = 'ter-claude-phase-dispatch-v1';
  const CLAUDE_PROJECT_NAME = 'Relativity and Physics';
  const defaultOverrides = () => ({
    phases: {},
    phaseNotes: {},
    articles: {},
    articleNotes: {},
    lastCompletedPhaseIdx: -1,
    lastCompletedArticleIdx: -1
  });
  const loadOverrides = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(OVERRIDE_KEY) || 'null');
      return raw ? { ...defaultOverrides(), ...raw } : defaultOverrides();
    } catch (_) {
      return defaultOverrides();
    }
  };
  const loadPlaceholders = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(PLACEHOLDER_KEY) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (_) {
      return [];
    }
  };
  const loadClaudeDispatch = () => {
    try {
      return JSON.parse(localStorage.getItem(CLAUDE_DISPATCH_KEY) || 'null');
    } catch (_) {
      return null;
    }
  };
  let overrides = loadOverrides();
  let placeholders = loadPlaceholders();
  let claudeDispatch = loadClaudeDispatch();
  const saveOverrides = () => {
    try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides)); } catch (_) {}
  };
  const savePlaceholders = () => {
    try { localStorage.setItem(PLACEHOLDER_KEY, JSON.stringify(placeholders)); } catch (_) {}
  };
  const saveClaudeDispatch = () => {
    try { localStorage.setItem(CLAUDE_DISPATCH_KEY, JSON.stringify(claudeDispatch)); } catch (_) {}
  };

  const copyPromptText = async (text) => {
    if (!text) return false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  };

  const isPhaseDone = (p, idx) => {
    if (overrides.phases[idx]) return overrides.phases[idx] === 'Done';
    return p.status === 'Done';
  };

  const getPhaseStatus = (p, idx) => overrides.phases[idx] || p.status;

  const triggerClaudePhaseWork = (phasesList, idx, actionType) => {
    const target = phasesList[idx];
    if (!target) return;
    const isVerifyReset = actionType === 'reopen';
    const cursusBridge = 'Also cross-reference Cursus Biologia et Psychologia (Tract. II Q. II–III on matter/form/composite & Tract. III Q. I De potentiis) and Natural Philosophy (pre-1955 Catholic/Scholastic sources only; no study questions; no buy/sell language).';
    const taskGoal = isVerifyReset
      ? `Run post-completion verification for Phase ${target.phase} (${target.work} — ${target.part}) after an earlier phase was completed, following pre-1955 Catholic/Thomist source rules, avoiding study questions and buy/sell language, and updating status/notes. ${cursusBridge}`
      : `Start and execute Phase ${target.phase}: ${target.work} (${target.part}; deliverable: ${target.deliverable}), following pre-1955 Catholic/Thomist source rules, avoiding study questions and buy/sell language, and updating progress records. ${cursusBridge}`;

    const prompt = [
      `Claude Project: "${CLAUDE_PROJECT_NAME}" (new chat assigned to "${CLAUDE_PROJECT_NAME}" if starting a fresh thread).`,
      `Repository: dmic7995/Tempus-et-Relativitas (follow CLAUDE.md, PARALLEL_HANDOFF.md, and treatise/WORKLOG.md; keep raw data in staging if Gemini organizes concurrently, or push cleanly with git -c push.negotiate=true push).`,
      `Format & Constraints: Structured deliverables matching the "${CLAUDE_PROJECT_NAME}" project conventions; strictly pre-1955 Catholic/Scholastic sources when referencing theology/philosophy; no study questions; no buy/sell language; end with a concise summary of what was done and what failed.`,
      `Task: ${taskGoal}`
    ].join('\n');

    claudeDispatch = {
      phase: target.phase,
      work: target.work,
      part: target.part,
      deliverable: target.deliverable,
      project: CLAUDE_PROJECT_NAME,
      actionType,
      triggeredAt: new Date().toISOString(),
      prompt,
      issueUrl: `https://github.com/dmic7995/Tempus-et-Relativitas/issues/new?title=${encodeURIComponent(`[${CLAUDE_PROJECT_NAME}] Phase ${target.phase} — ${target.work}`)}&body=${encodeURIComponent(prompt)}`
    };
    saveClaudeDispatch();
  };

  const setPhaseCompletion = (phasesList, idx, markDone) => {
    const target = phasesList[idx];
    if (!target) return;
    if (markDone) {
      overrides.phases[idx] = 'Done';
      delete overrides.phaseNotes[idx];
      if (overrides.lastCompletedPhaseIdx > idx) {
        for (let later = idx + 1; later < phasesList.length; later++) {
          if (isPhaseDone(phasesList[later], later)) {
            overrides.phases[later] = 'Needs Verification';
            overrides.phaseNotes[later] = `Reset for post-completion verification after Phase ${target.phase} was completed.`;
          }
        }
      }
      overrides.lastCompletedPhaseIdx = Math.max(overrides.lastCompletedPhaseIdx, idx);
    } else {
      overrides.phases[idx] = 'Planned';
      overrides.phaseNotes[idx] = 'Marked incomplete / pending verification.';
    }
    triggerClaudePhaseWork(phasesList, idx, markDone ? 'complete' : 'reopen');
    saveOverrides();
    renderAllViews();
  };

  const kpi = (label, val, sub) =>
    `<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-val">${esc(val)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;

  // Mensura, Numerus, Pondus: the full text of every chapter, converted from the LaTeX sources at each build
  // by treatise/web_export.py and published with the PDFs (pdf/web/mensura_text.json).
  const PHASE_WORD = { Done: 'Finished', 'In progress': 'In progress', Planned: 'Draft' };
  const mensuraChapters = (mensuraText?.chapters || []).map((c) => ({
    id: c.id,
    group: c.part === 'pars1' ? 'Mensura, Numerus, Pondus · Pars Prima' : 'Mensura, Numerus, Pondus · Pars Secunda',
    title: c.label === c.title ? c.title : `${c.label}: ${c.short}`,
    status: c.phase != null ? `${PHASE_WORD[c.status] || c.status} · Phase ${c.phase}` : 'Treatise text',
    mnp: c, seq: [], equations: []
  }));
  if (!mensuraChapters.length) {
    mensuraChapters.push({
      id: 'MNP-UNAVAILABLE', group: 'Mensura, Numerus, Pondus', title: 'The treatise text is built with the site',
      status: 'Not loaded', equations: [], seq: [],
      mnp: { html: '<p>The chapter text is generated from the treatise sources each time the site is published, and could not be loaded here. The typeset volumes: <a href="pdf/Mensura_Numerus_Pondus_Pars_Prima.pdf" target="_blank" rel="noopener">Pars Prima (PDF)</a> · <a href="pdf/Mensura_Numerus_Pondus_Pars_Secunda.pdf" target="_blank" rel="noopener">Pars Secunda (PDF)</a>.</p>', sections: [] }
    });
  }

  // Titles printed in capitals are set in lower case here: blackletter capitals in a row cannot be read
  const NAMES = /\b(newton|einstein|dios|minkowski|weyl|lorentz|michelson|santo tomás|aristóteles|urbano|luna)\b/g;
  const calm = (s) => String(s || '').split(/(?<=[.:·] ?)/).map((part) => {
    const letters = part.replace(/[^\p{L}]/gu, '');
    if (letters.length < 4 || letters !== letters.toUpperCase()) return part;
    return part.toLowerCase().replace(/\p{L}/u, (c) => c.toUpperCase()).replace(NAMES, (w) => w.replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()));
  }).join('');
  const bookItems = [];
  const articleItems = [];
  if (bookData) {
    if (bookData.intro) bookItems.push({ id: 'INTRO', group: 'Einstein y Santo Tomás (1926)', title: 'Introducción General', seq: bookData.intro.seq || [], status: 'Verified', equations: [] });
    (bookData.caps || []).forEach((c) => (c.arts || []).forEach((a) => bookItems.push({ group: 'Einstein y Santo Tomás (1926)', status: 'Verified', equations: [], ...a })));
    if (bookData.apendice?.arts) bookData.apendice.arts.forEach((a) => bookItems.push({ group: 'Einstein y Santo Tomás (1926) — Apéndice', status: 'Verified', equations: [], ...a }));
    if (Array.isArray(bookData.articles)) {
      bookData.articles.forEach((a) => {
        if (/^URBANO-1926/i.test(a.id || '')) {
          bookItems.push({ group: 'Einstein y Santo Tomás (1926)', status: 'Collated', equations: [], ...a });
        } else {
          articleItems.push({ group: 'Divus Thomas & Articles', status: 'Collated', equations: [], ...a });
        }
      });
    }
  }

  // The Divus Thomas articles (1925-27), module by module
  (dtText?.docs || []).forEach((d) => (d.mods || []).forEach((m) => articleItems.push({
    id: m.id, group: `Divus Thomas ${d.key}: ${d.en}`, title: calm(m.es_t || m.t), en_title: m.t, pages: m.pp, src: d.src,
    gap: d.gap || '', seq: m.seq || [], status: d.status === 'complete' ? 'Verified' : 'Collated', equations: []
  })));

  const allReaderEntries = [...mensuraChapters, ...bookItems, ...articleItems];
  const globalIndexOf = (item) => allReaderEntries.indexOf(item);

  const getDocumentChapters = (division, otherSection) => {
    if (division === 'mensura1' || division === 'mensura2') {
      const part = division === 'mensura1' ? 'pars1' : 'pars2';
      return mensuraChapters.filter((c) => !c.mnp?.part || c.mnp.part === part);
    }
    return otherSection === 'book' ? bookItems : articleItems;
  };

  // "I.3" for chapter I, article 3; "Ap. 2" for the appendix; the module number for the journal articles
  const placeNo = (a) => {
    const m = /^C(\d)(?:A(\w+)|P)$/.exec(a.id || ''), ap = /^AP(\d+)$/.exec(a.id || '');
    return m ? `${['I', 'II', 'III'][m[1] - 1]}${m[2] ? `.${m[2]}` : ''}` : ap ? `Ap. ${ap[1]}` : a.id === 'INTRO' ? '' : a.id;
  };
  const fullTitle = (a) => (a.mnp ? (a.title || a.id) : `${placeNo(a)} ${a.title || a.id}`.trim());
  let activeDivision = 'mensura1';
  let activeOtherSection = 'book';
  let activeDocChapterIdx = 0;
  let marksOpen = false;

  const getArticleState = (art, gIdx) => {
    const saved = overrides.articles[gIdx];
    if (saved) {
      return {
        translation: saved.translation || 'Translated',
        recertification: saved.recertification || 'Verified',
        note: overrides.articleNotes[gIdx] || ''
      };
    }
    return {
      translation: 'Translated',
      recertification: art.status || 'Collated',
      note: overrides.articleNotes[gIdx] || ''
    };
  };

  const setArticleStatus = (gIdx, field, value) => {
    const cur = getArticleState(allReaderEntries[gIdx], gIdx);
    const next = { translation: cur.translation, recertification: cur.recertification, ...cur };
    next[field] = value;
    overrides.articles[gIdx] = { translation: next.translation, recertification: next.recertification };

    const isCompletedAction = value === 'Completed' || value === 'Recertified & Verified';
    if (isCompletedAction) {
      delete overrides.articleNotes[gIdx];
      if (overrides.lastCompletedArticleIdx > gIdx) {
        for (let later = gIdx + 1; later < allReaderEntries.length; later++) {
          const laterSt = getArticleState(allReaderEntries[later], later);
          if (laterSt.translation === 'Completed' || laterSt.recertification === 'Recertified & Verified') {
            overrides.articles[later] = {
              translation: laterSt.translation === 'Completed' ? 'Needs Verification' : laterSt.translation,
              recertification: laterSt.recertification === 'Recertified & Verified' ? 'Needs Verification' : laterSt.recertification
            };
            overrides.articleNotes[later] = `Reset for post-completion verification after ${allReaderEntries[gIdx].id} was completed.`;
          }
        }
      }
      overrides.lastCompletedArticleIdx = Math.max(overrides.lastCompletedArticleIdx, gIdx);
    } else {
      overrides.articleNotes[gIdx] = `Status set to ${value}.`;
    }
    saveOverrides();
    renderAllViews();
  };

  const computeMensuraStats = () => {
    const phases = mensura?.phases || [];
    const doneCount = phases.filter((p, i) => isPhaseDone(p, i)).length;
    const verifyCount = phases.filter((p, i) => getPhaseStatus(p, i) === 'Needs Verification').length;
    const totalW = phases.reduce((a, p) => a + (p.weight || 0), 0) || 1;
    const doneW = phases.reduce((a, p, i) => a + (isPhaseDone(p, i) ? (p.weight || 0) : 0), 0);
    const pctNum = Object.keys(overrides.phases).length === 0
      ? Number(mensura?.overall_complete_pct || 0)
      : Number(((doneW / totalW) * 100).toFixed(1));
    return { phases, doneCount, verifyCount, totalW, doneW, pctNum };
  };

  const renderOverview = () => {
    if (!mensura || !urbano) return;
    const { pctNum, doneCount } = computeMensuraStats();

    const next = mensura.next_phase || '';
    const row = (name, pct, text, sub) => `
      <a class="tally-row" href="#progress/${sub}">
        <span class="tally-name">${name}</span>
        <span class="tally-pct">${esc(pct)}%</span>
        <span class="tally-track" aria-hidden="true"><i style="width:${Math.max(0, Math.min(100, Number(pct)))}%"></i></span>
        <span class="tally-text">${text}</span>
      </a>`;
    $('#overview-kpis').innerHTML =
      row('The treatise', pctNum, `${doneCount} of ${esc(mensura.total_phases)} phases finished. Next: ${esc(next)}`, 'mensura-progress') +
      (uplan ? row('Urbano&rsquo;s book', uplan.overall_complete_pct, `${esc(uplan.completed_phases)} of ${esc(uplan.total_phases)} phases finished. ${Number(uplan.open_items_total).toLocaleString()} items still open`, 'urbano-ledger') : '');
    renderDomusIndex();
  };

  // The two books on the first page, opened at their contents
  const READING_KEY = 'ter-reading-v1';
  const reading = () => { try { return JSON.parse(localStorage.getItem(READING_KEY) || '{}') || {}; } catch (_) { return {}; } };
  const LAST_KEY = 'ter-last-read-v1';
  const lastRead = () => { try { return JSON.parse(localStorage.getItem(LAST_KEY) || 'null') || {}; } catch (_) { return {}; } };
  const renderDomusIndex = () => {
    const line = (item, no, title, note) => `<li><a href="#read/${esc(item.id)}"><span class="ix-no">${esc(no)}</span><span class="ix-t">${title}</span>${note ? `<span class="ix-n">${esc(note)}</span>` : ''}</a></li>`;
    const mnpLine = (a) => {
      const c = a.mnp, named = /^(Caput|Appendix)/.test(c.label || '');
      return line(a, named ? c.number : '', esc(named ? (c.short || c.title) : a.title), c.status && c.status !== 'Done' ? 'draft' : '');
    };
    const group = (title, items, fn, open) => items.length ? `<details${open ? ' open' : ''}><summary>${title}</summary><ol>${items.map(fn).join('')}</ol></details>` : '';
    const wide = window.matchMedia('(min-width: 701px)').matches;
    const inPart = (part) => mensuraChapters.filter((a) => a.mnp?.part === part);
    const drawn = (el) => $(el).dataset.built === 'yes';
    if (!drawn('#mnp-index')) $('#mnp-index').innerHTML = mensuraText
      ? group('Part One: the theories, 1600&ndash;1935', inPart('pars1'), mnpLine, wide) + group('Part Two: 1935&ndash;1955, and the appendices', inPart('pars2'), mnpLine, wide)
      : '<p>The chapters are built with the site and could not be loaded here.</p>';

    const artLine = (a) => line(a, a.num || '', esc(a.title), '');
    const caps = ['I', 'II', 'III'];
    if (!drawn('#urb-index')) $('#urb-index').innerHTML = !bookData ? '<p>The book could not be loaded.</p>'
      : `<ol class="ix-lone">${bookItems.filter((a) => a.id === 'INTRO').map((a) => line(a, '', 'General introduction', '')).join('')}</ol>`
      + (bookData.caps || []).map((c, i) => group(`Chapter ${caps[i]}: ${['space', 'time', 'motion'][i] || esc(c.title)}`, bookItems.filter((a) => (c.arts || []).some((x) => x.id === a.id)), artLine, wide)).join('')
      + group('Appendix: reply to a critic', bookItems.filter((a) => /^AP/.test(a.id)), artLine, false)
      + group('The articles in <i>Divus Thomas</i>, 1925&ndash;27', articleItems, (a) => line(a, a.id, esc(a.en_title || a.title), a.pages ? `p. ${String(a.pages).replace('libro pp. ', '')}` : ''), false);

    const last = lastRead();
    const resume = (el, which) => {
      const item = last[which] && allReaderEntries.find((a) => a.id === last[which]);
      if (item) $(el).innerHTML = `<a class="btn-primary" href="#read/${esc(item.id)}${reading()[item.id]?.at ? `/${esc(reading()[item.id].at)}` : ''}">Continue: ${esc(item.mnp ? item.title : (item.id === 'INTRO' ? 'General introduction' : item.title))}</a>`;
    };
    resume('#mnp-act', 'mnp');
    resume('#urb-act', 'urb');
    // how much of each chapter has been read
    const seen = reading();
    document.querySelectorAll('.leaf-index a').forEach((a) => {
      const pct = seen[a.hash.slice(6)]?.pct || 0;
      let m = a.querySelector('.ix-r');
      if (pct < 3) { m?.remove(); return; }
      if (!m) { m = document.createElement('span'); m.className = 'ix-r'; a.append(m); }
      m.innerHTML = pct > 94 ? '<svg viewBox="0 0 16 16" width="14" height="14" role="img" aria-label="Read"><path d="M2.500 8.500 6 12l7.500-8"/></svg>' : `${pct}%`;
    });
  };

  // ---------- Instruments ----------
  const INSTRUMENTS = [
    { slug: 'shell', file: 'shell-cancellation-3d', name: 'The hollow shell', year: 'Newton, 1687', chap: 'MNP-CAP-I', text: 'Inside a uniform shell the pulls from opposite sides cancel. Move the probe and watch the two cones stay equal and opposite.' },
    { slug: 'spheres', file: 'concentric-spheres-3d', name: 'The concentric spheres', year: 'Cavendish, 1773', chap: 'MNP-CAP-II', text: 'Charge the outer globe, open it, and test the inner one: no charge is found, and the inverse square follows.' },
    { slug: 'torsion', file: 'torsion-balance-3d', name: 'The torsion balance', year: 'Coulomb, 1785', chap: 'MNP-CAP-II', text: 'A needle on a fine wire weighs the push between two charges by how far it twists.' },
    { slug: 'interferometer', file: 'interferometer-figure', name: 'The interferometer', year: 'Michelson and Morley, 1887', chap: 'MNP-CAP-III', text: 'One beam, two arms at right angles. A change in either path would move the fringes.' },
    { slug: 'light-clock', file: 'relativity-light-clock-3d', name: 'The light-clock', year: 'Einstein, 1905', chap: 'MNP-CAP-V', text: 'Set the clock moving: the pulse takes the longer slanted path, and the tick grows by the factor \u03b3.' },
    { slug: 'cavity', file: 'thermal-cavity-3d', name: 'The glowing cavity', year: 'Planck, 1900', chap: 'MNP-CAP-VIII', text: 'Raise the temperature and the peak of the radiation moves to shorter waves.' },
    { slug: 'scattering', file: 'scattering-rig-3d', name: 'The scattering bench', year: 'Compton, 1923', chap: 'MNP-CAP-IX', text: 'Swing the detector round the target. The wavelength shifts with the angle, as 1 \u2212 cos \u03b8.' },
    { slug: 'atlas', file: 'mensura-full-atlas-3d', name: 'Three on one bench', year: 'Shell, spheres and balance', chap: '', text: 'The three inverse-square instruments together, to compare one with another.' }
  ];
  let activeInstrument = '';
  const thumb = (i) => `<img class="day" src="instruments/thumbs/${i.slug}-day.webp" alt="" width="480" height="320" loading="lazy"><img class="night" src="instruments/thumbs/${i.slug}-night.webp" alt="" width="480" height="320" loading="lazy">`;
  const renderInstruments = () => {
    $('#instrument-gallery').innerHTML = INSTRUMENTS.map((i) => `<a class="plate" href="#instruments/${i.slug}">${thumb(i)}<span class="plate-t">${esc(i.name)}</span><span class="plate-y">${esc(i.year)}</span></a>`).join('');
    $('#bench-list').innerHTML = INSTRUMENTS.map((i) => `<a href="#instruments/${i.slug}" data-slug="${i.slug}"><strong>${esc(i.name)}</strong><span>${esc(i.year)}</span></a>`).join('');
    $('#bench-frame').addEventListener('load', () => { syncInstrumentTheme(); dressInstrument(); $('#bench-poster').classList.add('gone'); });
  };
  // the figures borrow the site's typefaces and accent
  const dressInstrument = () => {
    try {
      const doc = $('#bench-frame').contentDocument;
      if (!doc?.head || doc.getElementById('ter-dress') || doc.URL === 'about:blank') return;
      const st = doc.createElement('style');
      st.id = 'ter-dress';
      st.textContent = `@font-face{font-family:"EB Garamond";src:url(${new URL('fonts/eb-garamond.woff2', location.href)}) format("woff2");font-weight:400 800}
        body,button,input,text,.ctrl-btn{font-family:"EB Garamond",Garamond,Georgia,serif!important} input[type=range]{accent-color:#A67C2E} :focus-visible{outline:2px solid #A67C2E;outline-offset:2px}`;
      doc.head.append(st);
    } catch (_) {}
  };
  const showInstrument = (slug) => {
    const i = INSTRUMENTS.find((x) => x.slug === slug) || INSTRUMENTS[0];
    if (activeInstrument === i.slug) return;
    activeInstrument = i.slug;
    document.querySelectorAll('#bench-list a').forEach((a) => (a.dataset.slug === i.slug ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const chap = allReaderEntries.find((a) => a.id === i.chap);
    $('#bench-text').innerHTML = `<h2>${esc(i.name)}</h2><p>${esc(i.text)}</p>${chap ? `<a href="#read/${esc(i.chap)}">Read ${esc(chap.title)}</a>` : ''}`;
    $('#bench-frame').title = i.name;
    $('#bench-poster').innerHTML = thumb(i);
    $('#bench-poster').classList.remove('gone');
    // replace, not a new history entry, so Back leaves the page rather than stepping through figures
    const src = new URL(`instruments/${i.file}.html`, location.href).href;
    try { $('#bench-frame').contentWindow.location.replace(src); } catch (_) { $('#bench-frame').src = src; }
  };

  const renderClaudeDispatchBanner = () => {
    const bannerEl = $('#claude-dispatch-banner');
    if (!bannerEl) return;
    if (!claudeDispatch) {
      bannerEl.innerHTML = '';
      return;
    }
    const modeLabel = claudeDispatch.actionType === 'reopen'
      ? `Claude Verification Reset · ${claudeDispatch.project || CLAUDE_PROJECT_NAME}`
      : `Claude Work Handoff · ${claudeDispatch.project || CLAUDE_PROJECT_NAME}`;
    bannerEl.innerHTML = `
      <div class="claude-dispatch-card">
        <div class="claude-dispatch-head">
          <div>
            <span class="badge b-part">${esc(modeLabel)}</span>
            <strong>Phase ${esc(claudeDispatch.phase)}: ${esc(claudeDispatch.work)}</strong>
            <span class="ph-hint">(${esc(claudeDispatch.triggeredAt)})</span>
          </div>
          <div class="marker-row">
            <button type="button" class="theme-btn" id="copy-claude-prompt-btn">Copy Prompt</button>
            <a class="theme-btn" href="${esc(claudeDispatch.issueUrl)}" target="_blank" rel="noopener noreferrer">Open Claude GitHub Issue</a>
            <button type="button" class="theme-btn" id="dismiss-claude-dispatch">Dismiss</button>
          </div>
        </div>
        <div class="claude-prompt-box">${esc(claudeDispatch.prompt)}</div>
      </div>`;
  };

  const renderMensura = () => {
    if (!mensura) return;
    const { phases, doneCount, verifyCount, totalW, pctNum } = computeMensuraStats();

    $('#mensura-kpis').innerHTML = [
      kpi('Overall Complete', `${pctNum}%`, 'Weighted by estimated pages'),
      kpi('Phases Complete', `${doneCount} / ${mensura.total_phases}`, 'Phases 0 to 26'),
      kpi('Implementation Runs', `${mensura.runs.length}`, `Latest run: ${mensura.runs[mensura.runs.length - 1]?.date || '—'}`),
      kpi('Next Up', (mensura.next_phase || 'Phase 5: Chapter III: The Æther and Maxwell').split(':')[0], (mensura.next_phase || 'Phase 5: Chapter III: The Æther and Maxwell').split(': ').slice(1).join(': '))
    ].join('');

    const pctLabelEl = $('#realtime-progress-pct');
    const fillEl = $('#realtime-progress-fill');
    const barEl = $('#realtime-progress-bar');
    const metaEl = $('#realtime-progress-meta');
    if (pctLabelEl) pctLabelEl.textContent = `${pctNum}%`;
    if (fillEl) fillEl.style.width = `${Math.max(0, Math.min(100, pctNum))}%`;
    if (barEl) barEl.setAttribute('aria-valuenow', String(pctNum));
    if (metaEl) {
      metaEl.innerHTML = `
        <span>Completed: <strong>${doneCount}</strong> / ${mensura.total_phases} phases</span>
        <span>Pending Verification: <strong>${verifyCount}</strong></span>
        <span>Weighted Progress: <strong>${pctNum}%</strong></span>
      `;
    }

    $('#phase-strip').innerHTML = phases.map((p, i) => {
      const wPct = ((p.weight || 0) / totalW) * 100;
      const st = getPhaseStatus(p, i);
      const cls = isPhaseDone(p, i) ? 'done' : st === 'Needs Verification' ? 'verify' : 'planned';
      return `<div class="phase-seg ${cls}" style="width:${wPct.toFixed(2)}%" title="Phase ${p.phase}: ${esc(p.work)} (${esc(st)})"></div>`;
    }).join('');

    $('#runs-table tbody').innerHTML = mensura.runs.map((r) => `
      <tr>
        <td>Run ${esc(r.run)}</td>
        <td>${esc(r.date)}</td>
        <td>${r.started ? esc(r.started + (r.finished ? '–' + r.finished : '')) : '—'}</td>
        <td>${esc(r.phases)}</td>
        <td>${esc(r.delivered)}</td>
      </tr>`).join('');

    renderClaudeDispatchBanner();

    const f = $('#phase-filter').value;
    const rows = phases.map((p, idx) => ({ p, idx })).filter(({ p, idx }) => {
      const done = isPhaseDone(p, idx);
      if (f === 'Done') return done;
      if (f === 'Planned') return !done;
      return true;
    });

    $('#phases-table tbody').innerHTML = rows.map(({ p, idx }) => {
      const done = isPhaseDone(p, idx);
      const currentStatus = getPhaseStatus(p, idx);
      const badgeCls = done ? 'b-done' : currentStatus === 'Needs Verification' ? 'b-part' : 'b-plan';
      const note = overrides.phaseNotes[idx] || '';
      return `
        <tr>
          <td>Phase ${esc(p.phase)}</td>
          <td>${esc(p.work)}</td>
          <td>${esc(p.part)}</td>
          <td>${esc(p.weight)}</td>
          <td>
            <div class="marker-wrap">
              <div class="marker-row">
                <span class="badge ${badgeCls}">${esc(currentStatus)}</span>
                <select class="marker-select phase-action-select" data-phase-idx="${idx}" aria-label="Status action for Phase ${esc(p.phase)}">
                  <option value="">Select action under marker...</option>
                  <option value="complete">Activate Phase Completion &amp; Prep "${esc(CLAUDE_PROJECT_NAME)}" Prompt</option>
                  <option value="reopen">Mark Planned / Prep "${esc(CLAUDE_PROJECT_NAME)}" Verification Prompt</option>
                  <option value="claude-start">Prep "${esc(CLAUDE_PROJECT_NAME)}" Prompt Only</option>
                </select>
              </div>
              ${note ? `<div class="marker-note">${esc(note)}</div>` : ''}
            </div>
          </td>
          <td>${esc(p.run || '—')}</td>
          <td>${esc(p.deliverable)}</td>
        </tr>`;
    }).join('');
  };

  // Urbano Phase Ledger (data/urbano_phases.json)
  let renderULedgerTable = () => {};
  const renderUrbanoLedger = () => {
    if (uplan && $('#uledger-kpis')) {
      const ph = uplan.phases || [];
      const pending = ph.filter((p) => p.status !== 'Done');
      const claimed = ph.filter((p) => p.claimed_by);
      $('#uledger-kpis').innerHTML = [
        kpi('Overall Complete', `${uplan.overall_complete_pct}%`, 'Weighted by Spanish words handled'),
        kpi('Phases Complete', `${uplan.completed_phases} / ${uplan.total_phases}`, `${ph.filter((p) => p.status === 'Blocked').length} blocked on source pages`),
        kpi('Open Items', Number(uplan.open_items_total).toLocaleString(), `Across ${pending.filter((p) => p.open).length} phases`),
        kpi('Next Up', uplan.next_phase.split(':')[0], claimed.length ? `In hand: ${claimed.map((p) => `${p.phase} (${p.claimed_by})`).join(', ')}` : uplan.next_phase.split(': ').slice(1).join(': '))
      ].join('');
      const totalW = ph.reduce((a, p) => a + (p.weight || 0), 0) || 1;
      $('#uledger-strip').innerHTML = ph.map((p) => {
        const cls = p.status === 'Done' ? 'done' : p.status === 'Blocked' ? 'blocked' : p.complete > 0 ? 'partial' : 'planned';
        return `<div class="phase-seg ${cls}" style="width:${((p.weight / totalW) * 100).toFixed(2)}%;--pct:${p.complete}%" title="${esc(p.phase)}: ${esc(p.work)} (${p.complete}%, ${p.status})"></div>`;
      }).join('');
      $('#uledger-note').textContent = `Crimson marks completed work (${uplan.overall_complete_pct}% weighted, as of ${uplan.as_of}); hatched phases wait for journal scans. ${uplan.weighting || ''}`;
      const stCls = (s) => s === 'Done' ? 'b-done' : s === 'In progress' ? 'b-part' : 'b-plan';
      renderULedgerTable = () => {
        const f = $('#uledger-filter').value;
        const rows = ph.filter((p) => f === 'all' || (f === 'open' ? p.status !== 'Done' : p.status === f));
        $('#uledger-table tbody').innerHTML = rows.map((p) => `
          <tr>
            <td>${esc(p.phase)}</td>
            <td>${esc(p.work)}${p.reference ? `<div class="ph-hint">${esc(p.reference)}</div>` : ''}</td>
            <td>${esc(p.part)}</td>
            <td>${esc(p.weight)}</td>
            <td><span class="badge ${stCls(p.status)}">${esc(p.status)}</span></td>
            <td>${esc(p.complete)}%</td>
            <td>${p.open == null ? '—' : esc(p.open)}</td>
            <td>${esc(p.claimed_by || '—')}${p.branch ? `<div class="ph-hint">${esc(p.branch)}</div>` : ''}</td>
            <td>${esc(p.deliverable)}${p.notes ? `<div class="ph-hint">${esc(p.notes)}</div>` : ''}</td>
          </tr>`).join('');
      };
      renderULedgerTable();
      const MEANING = {
        ABRUPT_OPEN_ES: 'Spanish paragraph begins mid-sentence (page-break split)',
        ABRUPT_OPEN_EN: 'English paragraph begins mid-sentence',
        TRUNCATED_OR_SPLIT_ES: 'Spanish paragraph breaks off without ending',
        TRUNCATED_OR_SPLIT_EN: 'English paragraph breaks off without ending',
        ORPHAN_FRAGMENT: 'Fragment to merge with the next item',
        WORD_SPLIT: 'Word split by a hyphen across items',
        EMBEDDED_FN: 'Footnote embedded in body text',
        SHORT_JUNK: 'Page number or running head left in the text',
        HIGH_WC_RATIO: 'English much longer than the Spanish',
        LOW_WC_RATIO: 'English much shorter than the Spanish',
        MISALIGNED_EN: 'English renders a different passage; translate again',
        CITE_ARTIFACT: 'Stray “[cite: N]” tag',
        UNTRANSLATED: 'No English yet',
        INDEX_EN_MISSING: 'Analytical index entry without English',
        TITLE_NO_BRACKET: 'Foreign title without [English translation]',
        UNTRANSLATED_ES: 'Spanish words left in the English',
        DUPLICATE: 'Item repeated'
      };
      $('#uledger-kinds tbody').innerHTML = Object.entries(uplan.open_by_kind || {}).map(([k, n]) =>
        `<tr><td>${esc(k)}</td><td>${esc(n)}</td><td>${esc(MEANING[k] || '')}</td></tr>`).join('');
      $('#uledger-runs tbody').innerHTML = (uplan.runs || []).map((r) => `
        <tr><td>Run ${esc(r.run)}</td><td>${esc(r.date)}</td><td>${esc(r.by)}</td><td>${esc(r.phases)}</td><td>${esc(r.delivered)}</td></tr>`).join('');
    }
  };

  // Recertification Analytics (data/recertification/analytics.json, by tools/recert_analytics.py)
  const raTip = (() => { const d = document.createElement('div'); d.className = 'ra-tip'; d.setAttribute('role', 'tooltip'); document.body.appendChild(d); return d; })();
  const raShow = (ev, html) => { raTip.innerHTML = html; raTip.style.display = 'block'; const x = Math.min(ev.clientX + 14, window.innerWidth - raTip.offsetWidth - 8); const y = Math.max(8, ev.clientY - raTip.offsetHeight - 12); raTip.style.left = `${x}px`; raTip.style.top = `${y}px`; };
  const raHide = () => { raTip.style.display = 'none'; };
  const raBindTips = (host) => {
    host.querySelectorAll('[data-tip]').forEach((el) => {
      el.addEventListener('mousemove', (ev) => raShow(ev, el.getAttribute('data-tip')));
      el.addEventListener('mouseleave', raHide);
    });
  };
  const fmt = (n) => (n == null ? '—' : Number(n).toLocaleString());
  const RA_FAMS = ['Continuity', 'Translation', 'Apparatus'];
  const RA_FAM_NOTE = { Continuity: 'paragraphs split or broken at page breaks, orphans, embedded notes', Translation: 'English that renders another passage, or is far longer or shorter than the Spanish', Apparatus: 'foreign titles without [English], index entries without English, stray tags' };
  const RA_KIND_SHORT = { ABRUPT_OPEN_ES: 'Abrupt start ES', ABRUPT_OPEN_EN: 'Abrupt start EN', TRUNCATED_OR_SPLIT_ES: 'Broken end ES', TRUNCATED_OR_SPLIT_EN: 'Broken end EN', ORPHAN_FRAGMENT: 'Orphan fragment', WORD_SPLIT: 'Split word', EMBEDDED_FN: 'Embedded note', SHORT_JUNK: 'Page residue', DUPLICATE: 'Duplicate', MISALIGNED_EN: 'Misaligned EN', HIGH_WC_RATIO: 'EN too long', LOW_WC_RATIO: 'EN too short', UNTRANSLATED: 'No English', UNTRANSLATED_ES: 'Spanish left in EN', TITLE_NO_BRACKET: 'Title w/o [EN]', INDEX_EN_MISSING: 'Index w/o EN', CITE_ARTIFACT: 'Stray tag' };

  const renderRecertAnalytics = () => {
    const A = recertA;
    if (!A || !$('#ra-kpis')) return;
    const T = A.totals;
    const srcSel = $('#ra-source').value, sortSel = $('#ra-sort').value;
    const inSrc = (u) => srcSel === 'all' || (srcSel === 'book' ? u.source === 'book' : u.source.startsWith('Divus Thomas'));
    const roll = srcSel === 'dt' ? T.divus_thomas : T.book;
    $('#ra-asof').textContent = `Measured ${A.as_of} · baseline scan ${T.baseline_scan.date}`;

    // KPIs
    const units = A.units.filter(inSrc);
    const openSel = units.reduce((a, u) => a + u.open, 0);
    const restr = units.filter((u) => u.grade === 'restructure').length;
    const scanDelta = T.baseline_scan.now - T.baseline_scan.flags;
    $('#ra-kpis').innerHTML = [
      kpi('Open Items', fmt(openSel), srcSel === 'all' ? `in ${units.length} units (book, Divus Thomas, index)` : `in ${units.length} ${srcSel === 'book' ? 'book sections' : 'Divus Thomas modules'}`),
      kpi('Clean Text', srcSel === 'all' ? `${T.book.clean_word_pct}% · ${T.divus_thomas.clean_word_pct}%` : `${roll.clean_word_pct}%`, srcSel === 'all' ? 'of the Spanish words: book · Divus Thomas' : `of ${fmt(roll.es_words)} Spanish words in items with no open flag`),
      kpi('To Restructure', `${restr} of ${units.length}`, 'units with more than half their items flagged'),
      kpi('Concentration', `${T.pareto_80_units} units`, `hold 80% of all ${fmt(T.open)} open items`),
      kpi('Since Baseline', scanDelta === 0 ? 'No change' : `${scanDelta > 0 ? '+' : ''}${fmt(scanDelta)} flags`, `structural scan ${fmt(T.baseline_scan.flags)} (${T.baseline_scan.date}) → ${fmt(T.baseline_scan.now)} now`)
    ].join('');

    // II. Clean text by chapter (magnitude: single hue)
    const chRows = A.chapters.filter((c) => c.es_words && (srcSel === 'all' || (srcSel === 'book' ? !c.chapter.startsWith('Divus') : c.chapter.startsWith('Divus'))));
    {
      const W = 720, rowH = 30, L = 170, R = 120, H = chRows.length * rowH + 26, pw = W - L - R;
      let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      [0, 25, 50, 75, 100].forEach((t) => { const x = L + pw * t / 100; s += `<line class="ra-grid" x1="${x}" x2="${x}" y1="0" y2="${H - 20}"/><text x="${x}" y="${H - 6}" text-anchor="middle">${t}%</text>`; });
      chRows.forEach((c, i) => {
        const y = i * rowH + 6, w = Math.max(2, pw * c.clean_word_pct / 100);
        const g = c.grades || {};
        const tip = `<b>${esc(c.chapter)}</b><br>${c.clean_word_pct}% clean of ${fmt(c.es_words)} Spanish words<br>${fmt(c.open)} open items in ${c.units} units<br>clean ${g.clean || 0} · minor ${g.minor || 0} · restructure ${g.restructure || 0}`;
        s += `<text x="${L - 10}" y="${y + 15}" text-anchor="end">${esc(c.chapter)}</text>`;
        s += `<rect class="ra-mark" x="${L}" y="${y + 3}" width="${w}" height="${rowH - 12}" rx="4" fill="var(--ra-seq)" opacity="${0.35 + 0.65 * c.clean_word_pct / 100}"/>`;
        s += `<text class="ra-val" x="${L + w + 6}" y="${y + 15}">${c.clean_word_pct}%  <tspan fill="var(--grey)">· ${fmt(c.open)} open</tspan></text>`;
        s += `<rect class="ra-hit" x="0" y="${y}" width="${W}" height="${rowH}" data-tip="${esc(tip)}"/>`;
      });
      s += `<line class="ra-axis" x1="${L}" x2="${L}" y1="0" y2="${H - 20}"/></svg>`;
      $('#ra-clean').innerHTML = s; raBindTips($('#ra-clean'));
    }

    // III. Open items by chapter and family (stacked, categorical 3)
    $('#ra-family-legend').innerHTML = RA_FAMS.map((f, i) => `<span><i style="background:var(--ra-fam-${i + 1})"></i>${f} <small style="color:var(--grey)">— ${RA_FAM_NOTE[f]}</small></span>`).join('');
    {
      const rows = A.chapters.filter((c) => srcSel === 'all' || (srcSel === 'book' ? !c.chapter.startsWith('Divus') : c.chapter.startsWith('Divus')));
      const max = Math.max(1, ...rows.map((c) => c.open));
      const W = 720, rowH = 30, L = 170, R = 70, H = rows.length * rowH + 26, pw = W - L - R;
      let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      const step = max > 500 ? 200 : max > 100 ? 50 : 10;
      for (let t = 0; t <= max; t += step) { const x = L + pw * t / max; s += `<line class="ra-grid" x1="${x}" x2="${x}" y1="0" y2="${H - 20}"/><text x="${x}" y="${H - 6}" text-anchor="middle">${fmt(t)}</text>`; }
      rows.forEach((c, i) => {
        const y = i * rowH + 6; let x = L;
        s += `<text x="${L - 10}" y="${y + 15}" text-anchor="end">${esc(c.chapter)}</text>`;
        RA_FAMS.forEach((f, k) => {
          const v = c.by_family[f] || 0; if (!v) return;
          const w = Math.max(2, pw * v / max - 2);
          s += `<rect class="ra-mark" x="${x}" y="${y + 3}" width="${w}" height="${rowH - 12}" rx="${k === RA_FAMS.length - 1 || !RA_FAMS.slice(k + 1).some((g) => c.by_family[g]) ? 4 : 1}" fill="var(--ra-fam-${k + 1})"/>`;
          x += w + 2;
        });
        s += `<text class="ra-val" x="${x + 4}" y="${y + 15}">${fmt(c.open)}</text>`;
        const tip = `<b>${esc(c.chapter)}</b><br>${RA_FAMS.map((f) => `${f}: ${fmt(c.by_family[f] || 0)}`).join('<br>')}<br>total ${fmt(c.open)}`;
        s += `<rect class="ra-hit" x="0" y="${y}" width="${W}" height="${rowH}" data-tip="${esc(tip)}"/>`;
      });
      s += `<line class="ra-axis" x1="${L}" x2="${L}" y1="0" y2="${H - 20}"/></svg>`;
      $('#ra-family').innerHTML = s; raBindTips($('#ra-family'));
    }

    // IV. Matrix: units × kinds (sequential shading + count in each cell)
    {
      const kinds = Object.values(A.families).flat().filter((k) => units.some((u) => u.by_kind[k]));
      const famSpans = RA_FAMS.map((f) => [f, A.families[f].filter((k) => kinds.includes(k)).length]).filter(([, n]) => n);
      const max = Math.max(1, ...units.flatMap((u) => kinds.map((k) => u.by_kind[k] || 0)));
      const order = units.slice();
      if (sortSel === 'open') order.sort((a, b) => b.open - a.open);
      if (sortSel === 'clean') order.sort((a, b) => (a.clean_word_pct ?? 101) - (b.clean_word_pct ?? 101));
      if (sortSel === 'density') order.sort((a, b) => (b.per_kwords ?? -1) - (a.per_kwords ?? -1));
      let h = `<thead><tr><td colspan="3"></td>${famSpans.map(([f, n]) => `<th class="ra-fam" colspan="${n}">${f}</th>`).join('')}<td colspan="8"></td></tr>`;
      h += `<tr><th>Unit</th><th>Title</th><th>Phase</th>${kinds.map((k) => `<th class="ra-kind" title="${esc(k)}">${RA_KIND_SHORT[k] || k}</th>`).join('')}<th>Open</th><th>Items</th><th>Flagged</th><th>Words (ES)</th><th>EN/ES</th><th>Clean</th><th>/1k words</th><th>Grade</th></tr></thead><tbody>`;
      order.forEach((u) => {
        const ph = Object.entries(u.phases || {}).map(([p, n]) => `${p}${Object.keys(u.phases).length > 1 ? ` (${n})` : ''}`).join(', ') || '—';
        h += `<tr><td class="ra-id">${esc(u.id)}</td><td class="ra-title" title="${esc(u.title)}">${esc(u.title)}</td><td>${esc(ph)}</td>`;
        kinds.forEach((k) => {
          const v = u.by_kind[k] || 0; const p = v ? 18 + 82 * Math.sqrt(v / max) : 0;
          const bg = v ? `background: color-mix(in oklab, var(--ra-seq) ${p.toFixed(0)}%, var(--card))` : '';
          h += `<td class="ra-cell${v ? '' : ' zero'}${p > 55 ? ' hot' : ''}" style="${bg}" data-tip="${esc(`<b>${u.id}</b> · ${RA_KIND_SHORT[k] || k}<br>${v} open item${v === 1 ? '' : 's'}`)}">${v || '·'}</td>`;
        });
        h += `<td><b>${fmt(u.open)}</b></td><td>${fmt(u.items)}</td><td>${u.flagged_share == null ? '—' : Math.round(100 * u.flagged_share) + '%'}</td><td>${fmt(u.es_words)}</td><td>${u.en_es_ratio ?? '—'}</td><td>${u.clean_word_pct == null ? '—' : u.clean_word_pct + '%'}</td><td>${u.per_kwords ?? '—'}</td><td><span class="ra-grade ${u.grade}">${u.grade}</span></td></tr>`;
      });
      $('#ra-matrix').innerHTML = h + '</tbody>'; raBindTips($('#ra-matrix'));
      $('#ra-matrix-note').textContent = 'Grades follow the scanner: clean = no flags; minor = at most half the items flagged (check by hand); restructure = more than half. "Clean" is the share of Spanish words in unflagged items. Phases are those of the Urbano ledger that will close the items. Divus Thomas II reprints Cap. II, arts. 4–6, and Divus Thomas III is the Apéndice, so their counts overlap the book\'s.';
    }

    // V. Pareto (ranked bars + running share as text; one axis)
    {
      const P = A.pareto.slice(0, 14), max = Math.max(1, ...P.map((p) => p.open));
      const W = 520, rowH = 24, L = 70, R = 110, H = P.length * rowH + 8, pw = W - L - R;
      let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
      P.forEach((p, i) => {
        const y = i * rowH + 4, w = Math.max(2, pw * p.open / max);
        const u = A.units.find((x) => x.id === p.id) || {};
        s += `<text x="${L - 8}" y="${y + 14}" text-anchor="end">${esc(p.id)}</text>`;
        s += `<rect class="ra-mark" x="${L}" y="${y + 3}" width="${w}" height="${rowH - 9}" rx="4" fill="var(--ra-seq)" opacity="${p.cum_pct <= 80 ? 1 : 0.45}"/>`;
        s += `<text class="ra-val" x="${L + w + 6}" y="${y + 14}">${fmt(p.open)} <tspan fill="var(--grey)">· ${p.cum_pct}%</tspan></text>`;
        s += `<rect class="ra-hit" x="0" y="${y}" width="${W}" height="${rowH}" data-tip="${esc(`<b>${p.id}</b> ${esc(u.title || '')}<br>${fmt(p.open)} open items · ${u.source || ''}<br>these and all above: ${p.cum_pct}% of open work<br>phase ${Object.keys(u.phases || {}).join(', ') || '—'}`)}"/>`;
      });
      s += `<line class="ra-axis" x1="${L}" x2="${L}" y1="0" y2="${H}"/></svg>`;
      $('#ra-pareto').innerHTML = s; raBindTips($('#ra-pareto'));
    }

    // VI. Position bands (book)
    {
      const B = A.bands_book, max = Math.max(1, ...B), W = 520, H = 200, L = 34, bw = (W - L - 10) / B.length;
      let s = `<svg viewBox="0 0 ${W} ${H + 22}" xmlns="http://www.w3.org/2000/svg">`;
      [0, 0.5, 1].forEach((t) => { const y = H - H * t * 0.9; s += `<line class="ra-grid" x1="${L}" x2="${W - 10}" y1="${y}" y2="${y}"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${Math.round(max * t)}</text>`; });
      B.forEach((v, i) => {
        const h = H * 0.9 * v / max, x = L + i * bw + 1;
        s += `<rect class="ra-mark" x="${x}" y="${H - h}" width="${bw - 2}" height="${h}" rx="4" fill="var(--ra-seq)"/>`;
        s += `<rect class="ra-hit" x="${x}" y="0" width="${bw - 2}" height="${H}" data-tip="${esc(`<b>${i * 10}–${i * 10 + 10}%</b> of the way through a section<br>${v} flags`)}"/>`;
        s += `<text x="${x + bw / 2 - 1}" y="${H + 16}" text-anchor="middle">${i + 1}</text>`;
      });
      s += `<line class="ra-axis" x1="${L}" x2="${W - 10}" y1="${H}" y2="${H}"/></svg>`;
      $('#ra-bands').innerHTML = s; raBindTips($('#ra-bands'));
      const mean = B.reduce((a, b) => a + b, 0) / B.length, lo = Math.min(...B), hi = Math.max(...B);
      $('#ra-bands-note').textContent = `Tenths 1–10 of each section. From ${lo} to ${hi} flags a tenth (mean ${Math.round(mean)}): the damage is spread through the sections, not gathered at their openings, as page-chunked OCR would leave it.`;
    }
  };

  const renderUrbano = () => {
    if (!urbano) return;
    const recertMap = new Map((recert?.completed_files || []).map((x) => [x.id, x]));
    $('#urbano-kpis').innerHTML = [
      kpi('Book Sections', `${urbano.summary.book_sections_total}`, 'INTRO, Cap. I–III, Apéndice'),
      kpi('Divus Thomas Modules', `${urbano.summary.divus_thomas_modules}`, '3 original treatises digitized'),
      kpi('V28 Verified Words', `${Number(urbano.summary.book_spanish_words_v28 || 0).toLocaleString()}`, 'Spanish text audited in V28'),
      kpi('Recertified Ledgers', `${recertMap.size}`, 'Verified via scan_recertify.py')
    ].join('');

    const grpSel = $('#urbano-group');
    const prevGrp = grpSel.value;
    const groups = [...new Set(urbano.sections.map((s) => s.group))];
    grpSel.innerHTML = '<option value="">All chapters</option>' + groups.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');
    grpSel.value = prevGrp;

    const q = $('#urbano-search').value.trim().toLowerCase();
    const rows = urbano.sections.filter((s) =>
      (!grpSel.value || s.group === grpSel.value) &&
      (!q || (s.id + ' ' + s.title + ' ' + s.group).toLowerCase().includes(q))
    );
    $('#urbano-table tbody').innerHTML = rows.map((s) => {
      const rc = recertMap.get(s.id);
      const rcLabel = rc ? `Recertified (${rc.date})` : s.recert_status;
      const enCls = /Complete|Verified/i.test(s.en_status) ? 'b-done' : /Partial|Backlog/i.test(s.en_status) ? 'b-part' : 'b-plan';
      const rcCls = rc ? 'b-done' : 'b-plan';
      return `
        <tr>
          <td>${esc(s.id)}</td>
          <td>${esc(s.group)}</td>
          <td>${esc(s.title)}</td>
          <td>${esc(s.pages)}</td>
          <td><span class="badge ${enCls}">${esc(s.en_status)}</span></td>
          <td><span class="badge ${rcCls}">${esc(rcLabel)}</span></td>
        </tr>`;
    }).join('');

    $('#dt-table tbody').innerHTML = urbano.divus_thomas.map((d) => `
      <tr>
        <td>${esc(d.id)}</td>
        <td>${esc(d.title)}</td>
        <td>${esc(d.modules)}</td>
        <td><span class="badge b-done">${esc(d.status)}</span></td>
      </tr>`).join('');
  };

  const host = $('#reader-host');
  const statusBar = $('#reader-status-bar');
  const divSel = $('#reader-division');
  const otherSecSel = $('#reader-other-section');
  const artSel = $('#reader-article');
  const langSel = $('#reader-lang');
  const tocBody = $('#ebook-toc-body');
  const phListEl = $('#placeholder-list');

  // MathJax runs one at a time (a run started while another is still working on the same
  // element fails), and the old chapter's maths is cleared before the reader replaces it.
  let mathJaxTimer = null;
  let mathJaxQueue = Promise.resolve();
  window.mxMathQueue = () => mathJaxQueue;
  const clearReaderMath = () => {
    try { window.MathJax?.typesetClear?.([host]); } catch (_) {}
  };
  const typesetReaderMath = () => {
    if (!host) return;
    if (mathJaxTimer) clearTimeout(mathJaxTimer);
    mathJaxTimer = setTimeout(() => {
      if (!window.MathJax?.typesetPromise) {
        const slot = $('#MathJax-script');
        if (slot && !slot.dataset.asked) {
          slot.dataset.asked = 'yes';
          const s = document.createElement('script');
          s.async = true; s.src = slot.dataset.src;
          s.onload = () => window.MathJax.startup.promise.then(typesetReaderMath);
          document.head.append(s);
        }
        return;
      }
      mathJaxQueue = mathJaxQueue
        .then(() => window.MathJax.startup?.promise)
        .then(() => window.MathJax.typesetPromise([host]))
        .catch(() => {})
        .then(() => document.dispatchEvent(new Event('ter:maths')));
    }, 60);
  };

  // a footnote number opens its note in place, and closes it again
  host?.addEventListener('click', (ev) => {
    const btn = ev.target.closest('.mx-fnref');
    if (!btn || !host.contains(btn)) return;
    const fn = btn.closest('.mx-fn');
    const open = !fn.classList.contains('open');
    fn.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  const renderPlaceholders = (chapterId) => {
    const items = placeholders.filter((item) => item.chapterId === chapterId);
    if (!items.length) {
      phListEl.innerHTML = `<p class="ph-hint">No notes on this chapter yet. Select a passage to keep it here.</p>`;
      return;
    }
    phListEl.innerHTML = items.map((item) => `
      <div class="placeholder-item">
        <div>
          <span class="badge b-part">${esc(item.kind)}</span>
          ${item.at ? `<a href="#read/${esc(item.chapterId)}/${esc(item.at)}">${esc(item.anchor || chapterId)}</a>` : `<strong>${esc(item.anchor || chapterId)}</strong>`}: ${esc(item.note || '')}
        </div>
        <button type="button" class="theme-btn del-ph-btn" data-ph-id="${esc(item.id)}">Remove</button>
      </div>`).join('');
  };

  const renderReaderNav = (docChapters) => {
    const prevBtn = $('#prev-chapter-btn');
    const nextBtn = $('#next-chapter-btn');
    const floatPrev = $('#float-prev-chapter-btn');
    const floatNext = $('#float-next-chapter-btn');
    const floatPrevTip = $('#float-prev-tip');
    const floatNextTip = $('#float-next-tip');
    const bottomNav = $('#reader-bottom-nav');

    const hasChapters = Array.isArray(docChapters) && docChapters.length > 0;
    const prevItem = hasChapters && activeDocChapterIdx > 0 ? docChapters[activeDocChapterIdx - 1] : null;
    const nextItem = hasChapters && activeDocChapterIdx < docChapters.length - 1 ? docChapters[activeDocChapterIdx + 1] : null;
    const unitWord = (activeDivision === 'mensura1' || activeDivision === 'mensura2') ? 'Chapter' : 'Section';
    const itemLabel = (item) => item ? fullTitle(item) : '';

    const prevTitle = itemLabel(prevItem);
    const nextTitle = itemLabel(nextItem);

    if (prevBtn) {
      prevBtn.disabled = !prevItem;
      prevBtn.title = prevItem ? `Previous ${unitWord}: ${prevTitle}` : `First ${unitWord.toLowerCase()}`;
    }
    if (nextBtn) {
      nextBtn.disabled = !nextItem;
      nextBtn.title = nextItem ? `Next ${unitWord}: ${nextTitle}` : `Last ${unitWord.toLowerCase()}`;
    }

    if (floatPrev) {
      floatPrev.disabled = !prevItem;
      floatPrev.setAttribute('aria-label', prevItem ? `Previous ${unitWord}: ${prevTitle}` : `No previous ${unitWord.toLowerCase()}`);
      floatPrev.title = prevItem ? `Previous ${unitWord}: ${prevTitle}` : `First ${unitWord.toLowerCase()}`;
    }
    if (floatPrevTip) floatPrevTip.textContent = prevTitle;

    if (floatNext) {
      floatNext.disabled = !nextItem;
      floatNext.setAttribute('aria-label', nextItem ? `Next ${unitWord}: ${nextTitle}` : `No next ${unitWord.toLowerCase()}`);
      floatNext.title = nextItem ? `Next ${unitWord}: ${nextTitle}` : `Last ${unitWord.toLowerCase()}`;
    }
    if (floatNextTip) floatNextTip.textContent = nextTitle;

    if (bottomNav) {
      if (!hasChapters) {
        bottomNav.innerHTML = '';
        return;
      }
      bottomNav.innerHTML = `
        <button type="button" class="reader-nav-btn reader-nav-prev" id="bottom-prev-chapter-btn"${prevItem ? '' : ' disabled'}>
          <span class="reader-nav-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M14.5 5.5 8 12l6.5 6.5"/><circle cx="15.5" cy="12" r="1.15" fill="currentColor" stroke="none"/></svg>
          </span>
          <span class="reader-nav-meta">
            <span class="reader-nav-kicker">Previous ${esc(unitWord)}</span>
            <span class="reader-nav-title">${prevItem ? esc(prevTitle) : 'Beginning of volume'}</span>
          </span>
        </button>
        <button type="button" class="reader-nav-btn reader-nav-next" id="bottom-next-chapter-btn"${nextItem ? '' : ' disabled'}>
          <span class="reader-nav-meta">
            <span class="reader-nav-kicker">Next ${esc(unitWord)}</span>
            <span class="reader-nav-title">${nextItem ? esc(nextTitle) : 'End of volume'}</span>
          </span>
          <span class="reader-nav-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9.5 5.5 16 12l-6.5 6.5"/><circle cx="8.5" cy="12" r="1.15" fill="currentColor" stroke="none"/></svg>
          </span>
        </button>`;
    }
  };

  const renderReader = () => {
    clearReaderMath();
    if (divSel) divSel.value = activeDivision;
    if (otherSecSel) {
      otherSecSel.hidden = activeDivision !== 'other';
      otherSecSel.value = activeOtherSection;
    }
    langSel.hidden = activeDivision !== 'other';   // the treatise is in English only

    const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
    if (!docChapters.length) {
      artSel.innerHTML = '<option value="">No chapters in selected document</option>';
      statusBar.innerHTML = '';
      tocBody.innerHTML = '';
      host.innerHTML = `<div class="box"><h3>No Entries in This Document Section</h3><p>Switch division or document section above.</p></div>`;
      renderReaderNav([]);
      return;
    }

    if (activeDocChapterIdx < 0) activeDocChapterIdx = 0;
    if (activeDocChapterIdx >= docChapters.length) activeDocChapterIdx = docChapters.length - 1;

    artSel.innerHTML = docChapters.map((a, i) => `<option value="${i}">${esc(fullTitle(a))}</option>`).join('');
    artSel.value = String(activeDocChapterIdx);

    const a = docChapters[activeDocChapterIdx] || docChapters[0];
    const gIdx = globalIndexOf(a);
    const st = getArticleState(a, gIdx);
    const mode = langSel.value;

    renderReaderNav(docChapters);

    const trCls = st.translation === 'Completed' ? 'b-done' : st.translation === 'Needs Verification' ? 'b-part' : 'b-plan';
    const rcCls = st.recertification === 'Recertified & Verified' ? 'b-done' : st.recertification === 'Needs Verification' ? 'b-part' : 'b-plan';

    const docLabel = activeDivision === 'mensura1' ? 'Mensura, Numerus, Pondus · Pars Prima'
      : activeDivision === 'mensura2' ? 'Mensura, Numerus, Pondus · Pars Secunda'
      : (activeOtherSection === 'book' ? 'Einstein y Santo Tomás, 1926' : 'Divus Thomas, 1925–27');

    statusBar.innerHTML = `
      <details class="reader-status-card"${marksOpen ? ' open' : ''}>
        <summary>Editor&rsquo;s marks <span class="badge ${rcCls}">${esc(st.recertification)}</span></summary>
        <div class="reader-status-grid">
          <div class="marker-group">
            <span class="marker-label">Translation Marker:</span>
            <span class="badge ${trCls}">${esc(st.translation)}</span>
            <select class="marker-select" id="art-translation-select" aria-label="Translation status action">
              <option value="">Select action...</option>
              <option value="Completed">Activate Translation Completed</option>
              <option value="Translated">Mark Translated</option>
              <option value="Needs Verification">Flag for Verification</option>
            </select>
          </div>
          <div class="marker-group">
            <span class="marker-label">Recertification Marker:</span>
            <span class="badge ${rcCls}">${esc(st.recertification)}</span>
            <select class="marker-select" id="art-recert-select" aria-label="Recertification status action">
              <option value="">Select action...</option>
              <option value="Recertified & Verified">Activate Recertification &amp; Verification</option>
              <option value="Collated">Mark Collated</option>
              <option value="Needs Verification">Flag for Post-Completion Verification</option>
            </select>
          </div>
        </div>
        ${st.note ? `<div class="marker-note">${esc(st.note)}</div>` : ''}
      </details>`;

    if (a.mnp) {
      const c = a.mnp;
      statusBar.innerHTML = '';
      const pdfHref = c.pdf ? `${mensuraText?.pdf_base || 'pdf/'}${c.pdf}${c.pdf_page ? `#page=${c.pdf_page}` : ''}` : '';
      tocBody.innerHTML = `
        ${(c.sections || []).length ? `<div class="toc-group-title">In ${esc(c.label || 'this chapter')}</div><ul class="toc-list">${c.sections.map((x) => `<li><button type="button" class="toc-link" data-jump-anchor="${esc(x.id)}">§ ${esc(x.title)}</button></li>`).join('')}</ul>` : ''}
        <div class="toc-group-title">${esc(docLabel)}</div>
        <ul class="toc-list">${docChapters.map((item, i) => `
          <li><button type="button" class="toc-link ${i === activeDocChapterIdx ? 'active' : ''}" data-jump-doc-chapter="${i}">${esc(item.title || item.id)}</button></li>`).join('')}</ul>`;
      const epi = c.epigraph ? `<div class="mnp-epigraph"><div class="mnp-latin">${c.epigraph.latin}</div><div class="mnp-douay">${c.epigraph.douay}</div><div class="mnp-cit">${c.epigraph.citation}</div></div>` : '';
      host.innerHTML = `
        <article class="mnp-chapter">
          <header class="mnp-head">
            <div class="mnp-label">${esc(c.label || '')}</div>
            <h2 class="mnp-title">${esc(c.title || a.title)}</h2>
            ${epi}
            <div class="mnp-meta">${esc(a.status)}${c.words ? ` · ${Number(c.words).toLocaleString()} words` : ''}${c.figures ? ` · ${c.figures} figures` : ''}${pdfHref ? ` · <a href="${pdfHref}" target="_blank" rel="noopener">Open this page in the PDF</a>` : ''}</div>
            ${c.status && c.status !== 'Done' ? `<div class="mnp-draft">This chapter is an earlier draft; it will be revised and completed in Phase ${esc(String(c.phase))} of the plan of work.</div>` : ''}
          </header>
          <div class="mnp-body">${c.html}</div>
        </article>`;
      // wide tables scroll inside their own frame instead of widening the page
      host.querySelectorAll('.mnp-body table').forEach((tb) => {
        const w = document.createElement('div');
        w.className = 'table-wrap'; w.tabIndex = 0; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Table');
        tb.replaceWith(w); w.append(tb);
      });
      renderPlaceholders(a.id);
      document.dispatchEvent(new CustomEvent('ter:chapter', { detail: a }));
      typesetReaderMath();
      return;
    }

    const body = (a.seq || []).filter((x) => x.k !== 'fn');
    const fns = (a.seq || []).filter((x) => x.k === 'fn');
    const eqs = Array.isArray(a.equations) ? a.equations : [];

    const chapItemsHtml = docChapters.map((item, i) => `
      <li>
        <button type="button" class="toc-link ${i === activeDocChapterIdx ? 'active' : ''}" data-jump-doc-chapter="${i}">
          ${esc(fullTitle(item))}
        </button>
      </li>`).join('');

    const secAnchors = [];
    body.forEach((x, sIdx) => {
      if (x.k === 'sh' || (x.k === 'h' && (x.en || x.es))) {
        const lbl = String(mode === 'es' ? (x.es || x.en) : (x.en || x.es) || '').replace(/<[^>]+>/g, '');
        if (!/\p{L}/u.test(lbl)) return;   // a row of asterisks is a break, not a section
        secAnchors.push(`<li><button type="button" class="toc-link" data-jump-anchor="sec-anchor-${sIdx}">§ ${esc(lbl)}</button></li>`);
      }
    });

    const eqAnchors = eqs.map((eq, eIdx) => `
      <li><button type="button" class="toc-link eq-link" data-jump-anchor="eq-anchor-${eIdx}">${esc(eq.label)}</button></li>
    `).join('');

    tocBody.innerHTML = `
      ${secAnchors.length ? `<div class="toc-group-title">In this section</div><ul class="toc-list">${secAnchors.join('')}</ul>` : ''}
      ${eqAnchors ? `<div class="toc-group-title">Equations</div><ul class="toc-list">${eqAnchors}</ul>` : ''}
      <div class="toc-group-title">${esc(docLabel)}</div>
      <ul class="toc-list">${chapItemsHtml}</ul>
    `;

    // one passage at a time: the two languages stand side by side, line for line
    const cell = (x, sIdx, lang) => {
      const txt = x[lang] || (lang === 'en' && x.es ? '<i>Not yet translated</i>' : '');
      const id = lang === (mode === 'en' ? 'en' : 'es') ? ` id="sec-anchor-${sIdx}"` : '';
      if (x.k === 'sh' || x.k === 'h') return txt ? `<h3${id} lang="${lang}">${renderInlineHtml(txt)}</h3>` : '';
      return txt ? `<p lang="${lang}">${renderInlineHtml(txt)}</p>` : '';
    };
    const langs = mode === 'both' ? ['es', 'en'] : [mode];
    let page = '';
    const passage = (x, sIdx) => {
      if (x.k === 'eq' && x.tex) return `<div class="bi-wide">\\[${esc(x.tex)}\\]</div>`;
      if (x.k === 'hr') return '<div class="bi-wide bi-rule" aria-hidden="true">❦</div>';
      const f = x.k === 'fig' && dtText?.figures?.[x.fig];
      if (f) return `<figure class="bi-wide bi-fig">${f.svg}<figcaption>${esc(mode === 'es' ? (f.cap_es || f.cap) : f.cap)}</figcaption></figure>`;
      if (!x.es && !x.en) return '';
      const turn = x.pg && String(x.pg) !== page ? `<span class="pg" title="Page ${esc(x.pg)} of the printed text begins at or before this passage"><span class="sr-only">Page </span>${esc(x.pg)}</span>` : '';
      page = String(x.pg || page);
      return langs.map((l, n) => `<div class="bi-cell" data-p="${sIdx}" data-pg="${esc(x.pg || '')}">${n ? '' : turn}${cell(x, sIdx, l)}</div>`).join('');
    };

    const eqHtml = eqs.length
      ? eqs.map((eq, eIdx) => `
          <div class="eq-card" id="eq-anchor-${eIdx}">
            <div class="eq-meta">${esc(eq.label)}</div>
            <div>${eq.formula}</div>
          </div>`).join('')
      : '';

    const isArticle = articleItems.includes(a);
    const cap = (bookData?.caps || []).findIndex((c) => (c.arts || []).some((x) => x.id === a.id));
    const place = isArticle ? a.group : a.id === 'INTRO' ? 'Einstein y Santo Tomás'
      : cap >= 0 ? `Chapter ${['I', 'II', 'III'][cap]}${a.num ? `, article ${a.num}` : ''}` : 'Appendix';
    host.innerHTML = `
      <article class="urb-chapter${mode === 'both' ? ' is-both' : ''}">
        <header class="mnp-head">
          <div class="mnp-label">${esc(place)}</div>
          <h2 class="mnp-title urb-title" lang="es">${esc(a.title)}</h2>
          ${a.en_title ? `<p class="urb-en">${esc(a.en_title)}</p>` : ''}
          ${a.src ? `<div class="mnp-meta">${esc(a.src)}${a.pages ? `; here ${/libro/.test(a.pages) ? `the book, ${esc(a.pages.replace('libro ', ''))}` : `p. ${esc(a.pages)}`}` : ''}</div>` : ''}
          ${a.gap ? `<div class="mnp-draft">${esc(a.gap)}</div>` : ''}
        </header>
        <div class="bi">
          ${mode === 'both' ? '<div class="bi-cell bi-head" aria-hidden="true">Español</div><div class="bi-cell bi-head" aria-hidden="true">English</div>' : ''}
          ${body.map(passage).join('')}
        </div>
        ${eqHtml}
        ${fns.length ? `<section class="urb-notes"><h3>${mode === 'es' ? 'Notas' : 'Notes'}</h3>${fns.map((f, n) => `<p id="n${n}">${renderInlineHtml(mode === 'es' ? f.es : (f.en || f.es))}</p>`).join('')}</section>` : ''}
      </article>`;

    renderPlaceholders(a.id);
    document.dispatchEvent(new CustomEvent('ter:chapter', { detail: a }));
    typesetReaderMath();
  };

  const renderDossiers = () => {
    const appHost = $('#mensura-apparatus-host');
    if (mensuraNotes) {
      const qHtml = (mensuraNotes.prolegomena_seven_questions || []).map((q) => `<li>${esc(q)}</li>`).join('');
      const sHtml = (mensuraNotes.three_thomist_stances_1919_1955 || []).map((st) => `
        <div class="exemplum">
          <strong>${esc(st.stance)}</strong> — <em>${esc((st.representatives || []).join('; '))}</em>
          <p style="margin:6px 0 0;">${esc(st.thesis)}</p>
        </div>`).join('');
      appHost.innerHTML = `
        <div class="box">
          <h3>The Seven Questions of the Prolegomena</h3>
          <ol class="dossier-list">${qHtml}</ol>
        </div>
        ${sHtml}`;
    }

    const dosHost = $('#thomist-dossiers-host');
    if (dtData || urbanoLedger) {
      const dtParts = (dtData?.parts || []).map((pt) => `
        <div class="box">
          <h3>${esc(pt.id)} (${esc(pt.pages)})</h3>
          <ul class="dossier-list">${(pt.topics || []).map((tp) => `<li>${esc(tp)}</li>`).join('')}</ul>
        </div>`).join('');
      const thesesHtml = (urbanoLedger?.key_thomist_doctrines_mapped || []).map((th) => `<li>${esc(th)}</li>`).join('');
      dosHost.innerHTML = `
        ${dtParts}
        <div class="exemplum">
          <strong>Core Thomistic Doctrines Mapped (${esc(urbanoLedger?.imprint || 'Madrid, 1926')}):</strong>
          <ul class="dossier-list">${thesesHtml}</ul>
        </div>`;
    }
  };

  const renderAllViews = () => {
    renderOverview();
    renderMensura();
    renderUrbanoLedger();
    renderRecertAnalytics();
    renderUrbano();
    if (ready && !$('#panel-texts').hidden) renderReader();   // otherwise drawn when first opened
    renderDossiers();
  };

  // Delegated listeners so re-renders never stall or leave stale bindings
  document.addEventListener('change', (e) => {
    const target = e.target;
    if (!target) return;
    if (target.id === 'phase-filter') {
      renderMensura();
    } else if (target.classList?.contains('phase-action-select')) {
      const idx = Number(target.dataset.phaseIdx);
      if (target.value === 'complete') setPhaseCompletion(mensura?.phases || [], idx, true);
      else if (target.value === 'reopen') setPhaseCompletion(mensura?.phases || [], idx, false);
      else if (target.value === 'claude-start') {
        triggerClaudePhaseWork(mensura?.phases || [], idx, 'start');
        renderMensura();
      }
    } else if (target.id === 'ra-source' || target.id === 'ra-sort') {
      renderRecertAnalytics();
    } else if (target.id === 'uledger-filter') {
      renderULedgerTable();
    } else if (target.id === 'urbano-group') {
      renderUrbano();
    } else if (target.id === 'reader-division') {
      activeDivision = ['mensura1', 'mensura2', 'other'].includes(target.value) ? target.value : 'mensura1';
      activeDocChapterIdx = 0;
      crossfadeReader(renderReader);
    } else if (target.id === 'reader-other-section') {
      activeOtherSection = target.value === 'articles' ? 'articles' : 'book';
      activeDocChapterIdx = 0;
      crossfadeReader(renderReader);
    } else if (target.id === 'reader-article') {
      activeDocChapterIdx = Number(target.value || 0);
      crossfadeReader(renderReader);
    } else if (target.id === 'reader-lang') {
      renderReader();
    } else if (target.id === 'art-translation-select') {
      const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
      const activeItem = docChapters[activeDocChapterIdx];
      const gIdx = activeItem ? globalIndexOf(activeItem) : 0;
      if (target.value && gIdx >= 0) setArticleStatus(gIdx, 'translation', target.value);
    } else if (target.id === 'art-recert-select') {
      const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
      const activeItem = docChapters[activeDocChapterIdx];
      const gIdx = activeItem ? globalIndexOf(activeItem) : 0;
      if (target.value && gIdx >= 0) setArticleStatus(gIdx, 'recertification', target.value);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target?.id === 'urbano-search') {
      renderUrbano();
    }
  });

  // Contents: a floating round button (bottom left) opens a panel with the chapters and sections
  // It grows out of the button (clip circle, CSS) and folds back into it before it is hidden.
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let tocCloseTimer = null;
  const setTocOpen = (open) => {
    const pop = $('#ebook-toc'), fab = $('#toggle-toc-drawer');
    if (!pop || !fab) return;
    clearTimeout(tocCloseTimer);
    fab.setAttribute('aria-expanded', String(open));
    if (open) {
      pop.querySelectorAll('.toc-list li').forEach((li, i) => li.style.setProperty('--i', String(Math.min(i, 16))));
      pop.classList.remove('closing');
      pop.hidden = false;
      const r = parseFloat(getComputedStyle(pop).getPropertyValue('--fab-r')) || 28;
      pop.style.setProperty('--open-r', `${Math.ceil(Math.hypot(pop.offsetWidth - r, pop.offsetHeight - r)) + 2}px`);
      void pop.offsetWidth;                       // start from the closed circle
      pop.classList.add('open');
      const active = pop.querySelector('.toc-link.active');
      if (active) active.scrollIntoView({ block: 'nearest' });
    } else {
      pop.classList.add('closing');
      pop.classList.remove('open');
      tocCloseTimer = setTimeout(() => { if (!pop.classList.contains('open')) { pop.hidden = true; pop.classList.remove('closing'); } }, reduceMotion?.matches ? 0 : 450);
    }
  };
  const toReaderTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
  // a new chapter: the old one fades out, the new one fades in
  const crossfadeReader = (fn) => {
    const els = [$('#reader-host'), $('#reader-status-bar'), $('#reader-bottom-nav')].filter(Boolean);
    if (reduceMotion?.matches) { fn(); toReaderTop(); syncRoute(); return; }
    els.forEach((el) => el.classList.add('mx-leaving'));
    setTimeout(() => { fn(); els.forEach((el) => el.classList.remove('mx-leaving')); toReaderTop(); syncRoute(); }, 180);
  };
  const stepChapter = (delta) => {
    const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
    const nextIdx = activeDocChapterIdx + delta;
    if (nextIdx < 0 || nextIdx >= docChapters.length) return;
    activeDocChapterIdx = nextIdx;
    setTocOpen(false);
    crossfadeReader(renderReader);
  };
  const arriveAt = (el) => {
    if (!el) return;
    el.classList.remove('mx-arrive'); void el.offsetWidth; el.classList.add('mx-arrive');
    setTimeout(() => el.classList.remove('mx-arrive'), 1900);
  };
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#ebook-toc')?.hidden) { setTocOpen(false); $('#toggle-toc-drawer')?.focus(); }
  });
  document.addEventListener('click', (e) => {
    const pop = $('#ebook-toc');
    if (!pop || pop.hidden) return;
    if (!e.target.closest?.('#ebook-toc') && !e.target.closest?.('#toggle-toc-drawer')) setTocOpen(false);
  }, true);

  document.addEventListener('click', async (e) => {
    const target = e.target;
    if (!target) return;

    if (target.id === 'copy-claude-prompt-btn') {
      const ok = await copyPromptText(claudeDispatch?.prompt || '');
      target.textContent = ok ? 'Copied!' : 'Copy Failed';
      setTimeout(() => {
        const btn = $('#copy-claude-prompt-btn');
        if (btn) btn.textContent = 'Copy Prompt';
      }, 1800);
      return;
    }

    if (target.id === 'dismiss-claude-dispatch') {
      claudeDispatch = null;
      saveClaudeDispatch();
      renderClaudeDispatchBanner();
      return;
    }

    if (target.id === 'reset-local-overrides') {
      overrides = defaultOverrides();
      claudeDispatch = null;
      saveOverrides();
      saveClaudeDispatch();
      renderAllViews();
      return;
    }

    if (target.closest?.('#prev-chapter-btn')) {
      stepChapter(-1);
      return;
    }

    if (target.closest?.('#next-chapter-btn')) {
      stepChapter(1);
      return;
    }

    if (target.closest?.('#float-prev-chapter-btn') || target.closest?.('#bottom-prev-chapter-btn')) {
      stepChapter(-1);
      return;
    }

    if (target.closest?.('#float-next-chapter-btn') || target.closest?.('#bottom-next-chapter-btn')) {
      stepChapter(1);
      return;
    }

    if (target.closest?.('#toggle-toc-drawer')) {
      setTocOpen($('#ebook-toc')?.hidden);
      return;
    }

    if (target.closest?.('#collapse-toc-btn')) {
      setTocOpen(false);
      return;
    }

    const jumpDocChapBtn = target.closest?.('[data-jump-doc-chapter]');
    if (jumpDocChapBtn) {
      activeDocChapterIdx = Number(jumpDocChapBtn.dataset.jumpDocChapter || 0);
      setTocOpen(false);
      crossfadeReader(renderReader);
      return;
    }

    const jumpAnchorBtn = target.closest?.('[data-jump-anchor]');
    if (jumpAnchorBtn) {
      const el = document.getElementById(jumpAnchorBtn.dataset.jumpAnchor);
      setTocOpen(false);
      if (el) { el.scrollIntoView({ behavior: reduceMotion?.matches ? 'auto' : 'smooth', block: 'start' }); setTimeout(() => arriveAt(el), 350); }
      return;
    }

    if (target.id === 'add-placeholder-btn') {
      const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
      if (!docChapters.length) return;
      const activeArt = docChapters[activeDocChapterIdx] || docChapters[0];
      const kind = $('#ph-kind')?.value || 'Bookmark';
      const anchor = ($('#ph-anchor')?.value || '').trim();
      const note = ($('#ph-note')?.value || '').trim();
      if (!anchor && !note) return;
      placeholders.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        chapterId: activeArt.id,
        kind,
        anchor,
        note
      });
      savePlaceholders();
      if ($('#ph-anchor')) $('#ph-anchor').value = '';
      if ($('#ph-note')) $('#ph-note').value = '';
      renderPlaceholders(activeArt.id);
      return;
    }

    const delBtn = target.closest?.('.del-ph-btn');
    if (delBtn) {
      const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
      const activeArt = docChapters[activeDocChapterIdx] || docChapters[0];
      placeholders = placeholders.filter((x) => x.id !== delBtn.dataset.phId);
      savePlaceholders();
      if (activeArt) renderPlaceholders(activeArt.id);
    }
  });

  document.addEventListener('toggle', (e) => { if (e.target.classList?.contains('reader-status-card')) marksOpen = e.target.open; }, true);

  // The wordmark in the bar appears once the large title has scrolled away
  const masthead = $('#masthead');
  if (masthead && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => document.documentElement.classList.toggle('title-in-view', en.isIntersecting), { rootMargin: '-64px 0px 0px 0px' }).observe(masthead);
  }

  // tables that scroll sideways can be reached and scrolled from the keyboard
  document.querySelectorAll('.table-wrap').forEach((w) => { w.tabIndex = 0; w.setAttribute('role', 'region'); w.setAttribute('aria-label', `Table: ${w.closest('.nested-section')?.querySelector('h2')?.firstChild?.textContent || 'data'}`); });

  renderInstruments();
  renderAllViews();
  ready = true;
  window.removeEventListener('hashchange', preview);
  window.TER = {
    entries: allReaderEntries, chapters: mensuraChapters, book: bookItems, articles: articleItems, instruments: INSTRUMENTS, apparatus, bookData, mensuraText,
    active: activeItem, step: (d) => stepChapter(d), fullTitle, placeNo, inline: renderInlineHtml, esc, reading, readingKey: READING_KEY, reduce: () => !!reduceMotion?.matches,
    notes: () => placeholders,
    addNote: (n) => { placeholders.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, kind: 'Bookmark', ...n }); savePlaceholders(); renderPlaceholders(activeItem()?.id); },
    removeNote: (id) => { placeholders = placeholders.filter((x) => x.id !== id); savePlaceholders(); if (activeItem()) renderPlaceholders(activeItem().id); },
    goTo: () => {}
  };
  document.dispatchEvent(new Event('ter:ready'));
  applyRoute();
  window.addEventListener('hashchange', applyRoute);
  window.addEventListener('popstate', applyRoute);
})();
