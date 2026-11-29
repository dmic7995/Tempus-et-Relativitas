(async function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Theme toggle (Mensura light / Marian Blue Nocturne dark mode)
  const themeBtn = $('#theme-toggle');
  const epigraph = $('#epigraph');
  const applyTheme = (mode) => {
    document.documentElement.dataset.theme = mode;
    themeBtn.textContent = mode === 'nocturne' ? 'Theme: Nocturne (Marian Blue)' : 'Theme: Mensura';
    epigraph.innerHTML = mode === 'nocturne'
      ? 'Signum magnum apparuit in caelo: mulier amicta sole, et luna sub pedibus eius.<span>Apoc. xii. 1</span>'
      : 'Sed omnia in mensura, et numero, et pondere disposuisti.<span>Sap. xi. 21</span>';
    try { localStorage.setItem('ter-theme', mode); } catch (_) {}
  };
  const savedTheme = (() => { try { return localStorage.getItem('ter-theme'); } catch (_) { return null; } })();
  if (savedTheme === 'nocturne') applyTheme('nocturne');
  themeBtn?.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'nocturne' ? 'mensura' : 'nocturne'));

  // Primary branch tabs
  const tabs = [...document.querySelectorAll('.tab')];
  const showTab = (id) => {
    tabs.forEach((b) => {
      const on = b.dataset.tab === id;
      b.setAttribute('aria-selected', String(on));
      const p = $('#panel-' + b.dataset.tab);
      if (p) p.hidden = !on;
    });
  };
  tabs.forEach((b) => b.addEventListener('click', () => showTab(b.dataset.tab)));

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
    btns.forEach((btn) => btn.addEventListener('click', () => activate(btn.getAttribute(attrName))));
  };
  wireSubtabs('data-analytics-tab', 'subpanel');
  wireSubtabs('data-texts-tab', 'subpanel');

  // Load JSON datasets
  const loadJson = async (relPath) => {
    for (const candidate of ['./' + relPath, '../' + relPath]) {
      try {
        const r = await fetch(candidate);
        if (r.ok) return await r.json();
      } catch (_) {}
    }
    return null;
  };

  const [mensura, urbano, recert, bookData, dtData, urbanoLedger, mensuraNotes] = await Promise.all([
    loadJson('data/mensura_phases.json'),
    loadJson('data/urbano_status.json'),
    loadJson('data/recertification/manifest.json'),
    loadJson('data/book_data.json'),
    loadJson('data/thomist/divus_thomas_1925_1927.json'),
    loadJson('data/thomist/urbano_1926_edition_ledger.json'),
    loadJson('data/thomist/mensura_thomist_notes.json')
  ]);

  // Interactive status & placeholder state
  const OVERRIDE_KEY = 'ter-status-overrides-v1';
  const PLACEHOLDER_KEY = 'ter-reader-placeholders-v1';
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
  let overrides = loadOverrides();
  let placeholders = loadPlaceholders();
  const saveOverrides = () => {
    try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides)); } catch (_) {}
  };
  const savePlaceholders = () => {
    try { localStorage.setItem(PLACEHOLDER_KEY, JSON.stringify(placeholders)); } catch (_) {}
  };

  const isPhaseDone = (p, idx) => {
    if (overrides.phases[idx]) return overrides.phases[idx] === 'Done';
    return p.status === 'Done';
  };

  const getPhaseStatus = (p, idx) => overrides.phases[idx] || p.status;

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
    saveOverrides();
    renderAllViews();
  };

  const kpi = (label, val, sub) =>
    `<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-val">${esc(val)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;

  // Build ordered reader chapters/works: books/articles + inline Mensura, Numerus, Pondus e-book chapters & equations
  const mensuraChapters = [
    {
      id: 'MENSURA-PROLEGOMENA',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Prolegomena: The Seven Questions, Thomist Stances & Two Clouds',
      status: 'Phase 2 Complete',
      equations: [
        { label: '(P.1) Newton’s Laws & Gravitation', formula: '$$F = \\frac{dp}{dt} = m\\dot{x}, \\qquad F_{12} = -\\frac{Gm_1m_2}{r^2}\\hat{r}_{12}$$' },
        { label: '(P.2) Galilean Transformation', formula: '$$t\' = t, \\quad x\' = x - vt, \\quad y\' = y, \\quad z\' = z$$' },
        { label: '(P.3) Bradley’s Aberration Angle', formula: '$$\\tan\\alpha \\approx \\frac{v}{c} \\approx \\frac{3\\times 10^4\\text{ m/s}}{3\\times 10^8\\text{ m/s}} = 10^{-4}\\text{ rad} \\approx 20.5\'\'$$' }
      ],
      seq: [
        { k: 'sh', es: 'Las siete preguntas y las tres posturas tomistas (1919–1955)', en: 'The Seven Questions and the Three Thomist Stances (1919–1955)' },
        { k: 'p', es: 'Los Prolegómenos plantean las siete preguntas fundamentales —espacio, tiempo, movimiento, luz, percepción del movimiento, observador en movimiento y término del regreso— desde Aristóteles, Agustín y Santo Tomás hasta Newton, Leibniz, Kant, Mach y Einstein, distinguiendo las posturas tomistas crítica, separadora y comprometida.', en: 'The Prolegomena pose the seven central questions—space, time, motion, light, perceiving motion, the moving observer, and the end of the regress—from Aristotle, Augustine, and St. Thomas through Newton, Leibniz, Kant, Mach, and Einstein, distinguishing the critical, separating, and engaging Thomist stances.' },
        { k: 'p', es: 'También examinan las hipótesis que «salvan las apariencias» (S. Th. I, q. 32, a. 1, ad 2), los tres sentidos históricos del éter y las «dos nubes» de Lord Kelvin (1900).', en: 'They also examine hypotheses that "save the appearances" (S. Th. I, q. 32, a. 1, ad 2), the three historical senses of the æther, and Lord Kelvin\'s "two clouds" (1900).' }
      ]
    },
    {
      id: 'MENSURA-CAP-I',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput I: Electricity and Magnetism before Maxwell (1600–1855)',
      status: 'Phase 4 Complete',
      equations: [
        { label: '(1.2) Coulomb’s Law', formula: '$$F = \\frac{1}{4\\pi\\epsilon_0}\\frac{q_1q_2}{r^2}$$' },
        { label: '(1.3) Gauss’s Law (Integral Form)', formula: '$$\\oint_S \\mathbf{E}\\cdot d\\mathbf{S} = \\frac{Q_{\\text{enc}}}{\\epsilon_0} \\iff \\nabla\\cdot\\mathbf{E} = \\frac{\\rho}{\\epsilon_0}$$' },
        { label: '(1.8) Faraday’s Law of Induction', formula: '$$\\mathcal{E} = \\oint_C \\mathbf{E}\\cdot d\\mathbf{l} = -\\frac{d\\Phi_B}{dt} \\iff \\nabla\\times\\mathbf{E} = -\\frac{\\partial\\mathbf{B}}{\\partial t}$$' }
      ],
      seq: [
        { k: 'sh', es: 'De Gilbert y Coulomb hasta Faraday y las cuatro leyes pre-maxwellianas', en: 'From Gilbert and Coulomb to Faraday and the Four Pre-Maxwell Laws' },
        { k: 'p', es: 'Recorre las mediciones eléctricas y magnéticas desde Gilbert, Cavendish, Coulomb y Gauss hasta Volta, Ohm, Joule, Ørsted, Biot-Savart, Ampère y Faraday, preparando la síntesis de campo de Maxwell.', en: 'Traces electrical and magnetic measurements from Gilbert, Cavendish, Coulomb, and Gauss through Volta, Ohm, Joule, Ørsted, Biot-Savart, Ampère, and Faraday, preparing Maxwell\'s field synthesis.' }
      ]
    },
    {
      id: 'MENSURA-CAP-II-VI',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput II–VI: Maxwell, Lorentz, 1905 Special Relativity, Minkowski & General Relativity',
      status: 'Phase 5 Next',
      equations: [
        { label: '(II.3) Electromagnetic Wave Equation', formula: '$$\\nabla^2\\mathbf{E} - \\frac{1}{c^2}\\frac{\\partial^2\\mathbf{E}}{\\partial t^2} = 0, \\qquad c = \\frac{1}{\\sqrt{\\mu_0\\epsilon_0}}$$' },
        { label: '(III.3) Lorentz Transformation', formula: '$$x\' = \\gamma(x - vt), \\quad y\' = y, \\quad z\' = z, \\quad t\' = \\gamma\\left(t - \\frac{vx}{c^2}\\right)$$' },
        { label: '(V.1) Spacetime Interval', formula: '$$ds^2 = -c^2dt^2 + dx^2 + dy^2 + dz^2 = \\eta_{\\mu\\nu}dx^\\mu dx^\\nu$$' },
        { label: '(VI.6) Einstein Field Equations', formula: '$$R_{\\mu\\nu} - \\frac{1}{2}g_{\\mu\\nu}R = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}$$' }
      ],
      seq: [
        { k: 'sh', es: 'Éter luminífero, invariancia de Lorentz, intervalo de Minkowski y geometría gravitatoria', en: 'Luminiferous Æther, Lorentz Invariance, Minkowski Interval & Gravitational Geometry' },
        { k: 'p', es: 'Reúne las ecuaciones de Maxwell, el experimento de Michelson-Morley, la relatividad restringida de 1905, el continuo tetradimensional de Minkowski y las ecuaciones de campo de la relatividad general (1907–1917) junto con sus Notanda pro Philosopho.', en: 'Brings together Maxwell\'s equations, the Michelson-Morley experiment, 1905 special relativity, Minkowski\'s four-dimensional continuum, and the field equations of general relativity (1907–1917) alongside their Notanda pro Philosopho.' }
      ]
    },
    {
      id: 'MENSURA-CAP-VII-XIII',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput VII–XIII: Planck, Light Quanta, Bohr–Sommerfeld, de Broglie, Matrix & Wave Mechanics, Copenhagen',
      status: 'Treatise Apparatus',
      equations: [
        { label: '(VII.3) Planck’s Radiation Law', formula: '$$u(\\nu, T) = \\frac{8\\pi h\\nu^3}{c^3}\\frac{1}{e^{h\\nu/kT} - 1}$$' },
        { label: '(VIII.1) Einstein’s Photoelectric Equation', formula: '$$eV_{\\text{stop}} = K_{\\max} = h\\nu - W$$' },
        { label: '(XII.1) Schrödinger Equation', formula: '$$i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\mathbf{x})\\right)\\psi = \\hat{H}\\psi$$' },
        { label: '(XIII.1) Heisenberg–Kennard Uncertainty Relation', formula: '$$\\sigma_x\\sigma_p \\ge \\frac{\\hbar}{2}$$' }
      ],
      seq: [
        { k: 'sh', es: 'El cuanto de acción, dualidad onda-corpúsculo, mecánica cuántica y complementariedad (1900–1935)', en: 'Quantum of Action, Wave–Particle Duality, Quantum Mechanics & Complementarity (1900–1935)' },
        { k: 'p', es: 'Cubre la radiación del cuerpo negro de Planck, el efecto fotoeléctrico y Compton, el átomo de Bohr-Sommerfeld, las ondas de materia de de Broglie y estadística de Bose-Einstein, la mecánica matricial y ondulatoria, la ecuación de Dirac y el debate Bohr-Einstein hasta 1935.', en: 'Covers Planck\'s black-body radiation, the photoelectric effect and Compton scattering, the Bohr-Sommerfeld atom, de Broglie matter waves and Bose-Einstein statistics, matrix and wave mechanics, the Dirac equation, and the Bohr-Einstein debate through 1935.' }
      ]
    }
  ];

  const arts = [];
  if (bookData) {
    if (bookData.intro) arts.push({ id: 'INTRO', group: 'Einstein y Santo Tomás (1926)', title: 'Introducción General', seq: bookData.intro.seq || [], status: 'Verified', equations: [] });
    (bookData.caps || []).forEach((c) => (c.arts || []).forEach((a) => arts.push({ group: 'Einstein y Santo Tomás (1926)', status: 'Verified', equations: [], ...a })));
    if (bookData.apendice?.arts) bookData.apendice.arts.forEach((a) => arts.push({ group: 'Einstein y Santo Tomás (1926) — Apéndice', status: 'Verified', equations: [], ...a }));
    if (Array.isArray(bookData.articles)) bookData.articles.forEach((a) => arts.push({ group: 'Compiled Editions & Articles', status: 'Collated', equations: [], ...a }));
  }
  mensuraChapters.forEach((mc) => arts.push(mc));

  let activeArticleIdx = 0;

  const getArticleState = (art, idx) => {
    const saved = overrides.articles[idx];
    if (saved) {
      return {
        translation: saved.translation || 'Translated',
        recertification: saved.recertification || 'Verified',
        note: overrides.articleNotes[idx] || ''
      };
    }
    return {
      translation: 'Translated',
      recertification: art.status || 'Collated',
      note: overrides.articleNotes[idx] || ''
    };
  };

  const setArticleStatus = (idx, field, value) => {
    activeArticleIdx = idx;
    const cur = getArticleState(arts[idx], idx);
    const next = { translation: cur.translation, recertification: cur.recertification, ...cur };
    next[field] = value;
    overrides.articles[idx] = { translation: next.translation, recertification: next.recertification };

    const isCompletedAction = value === 'Completed' || value === 'Recertified & Verified';
    if (isCompletedAction) {
      delete overrides.articleNotes[idx];
      if (overrides.lastCompletedArticleIdx > idx) {
        for (let later = idx + 1; later < arts.length; later++) {
          const laterSt = getArticleState(arts[later], later);
          if (laterSt.translation === 'Completed' || laterSt.recertification === 'Recertified & Verified') {
            overrides.articles[later] = {
              translation: laterSt.translation === 'Completed' ? 'Needs Verification' : laterSt.translation,
              recertification: laterSt.recertification === 'Recertified & Verified' ? 'Needs Verification' : laterSt.recertification
            };
            overrides.articleNotes[later] = `Reset for post-completion verification after ${arts[idx].id} was completed.`;
          }
        }
      }
      overrides.lastCompletedArticleIdx = Math.max(overrides.lastCompletedArticleIdx, idx);
    } else {
      overrides.articleNotes[idx] = `Status set to ${value}.`;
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

    $('#overview-kpis').innerHTML = [
      kpi('Mensura Complete', `${pctNum}%`, `${doneCount} of ${mensura.total_phases} phases done`),
      kpi('Next Treatise Phase', 'Phase 5', 'Chapter III: The Æther and Maxwell'),
      kpi('Urbano Book Coverage', `${urbano.summary.verified_sections_in_v28_report} / ${urbano.summary.book_sections_total}`, `${urbano.summary.divus_thomas_modules} Divus Thomas modules`),
      kpi('Reader Chapters', `${arts.length}`, 'Books, Articles & Mensura Inline')
    ].join('');
  };

  const renderMensura = () => {
    if (!mensura) return;
    const { phases, doneCount, verifyCount, totalW, pctNum } = computeMensuraStats();

    $('#mensura-kpis').innerHTML = [
      kpi('Overall Complete', `${pctNum}%`, 'Weighted by estimated pages'),
      kpi('Phases Complete', `${doneCount} / ${mensura.total_phases}`, 'Phases 0 to 26'),
      kpi('Implementation Runs', `${mensura.runs.length}`, `Latest run: ${mensura.runs[mensura.runs.length - 1]?.date || '—'}`),
      kpi('Next Up', 'Phase 5', 'Chapter III: The Æther and Maxwell')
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
                  <option value="complete">Activate Phase Completion</option>
                  <option value="reopen">Mark Planned / Pending Verification</option>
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
  const artSel = $('#reader-article');
  const langSel = $('#reader-lang');
  const tocBody = $('#ebook-toc-body');
  const phListEl = $('#placeholder-list');

  let mathJaxTimer = null;
  const typesetReaderMath = () => {
    if (!host) return;
    if (mathJaxTimer) clearTimeout(mathJaxTimer);
    mathJaxTimer = setTimeout(() => {
      if (window.MathJax?.typesetPromise) {
        window.MathJax.typesetPromise([host]).catch(() => {});
      }
    }, 60);
  };

  const renderPlaceholders = (chapterId) => {
    const items = placeholders.filter((item) => item.chapterId === chapterId);
    if (!items.length) {
      phListEl.innerHTML = `<p style="font-size:0.88rem;color:var(--soft);margin:6px 0 0;">No placeholders recorded for <strong>${esc(chapterId)}</strong> yet.</p>`;
      return;
    }
    phListEl.innerHTML = items.map((item) => `
      <div class="placeholder-item">
        <div>
          <span class="badge b-part">${esc(item.kind)}</span>
          <strong>${esc(item.anchor || chapterId)}</strong> — ${esc(item.note || 'Placeholder')}
        </div>
        <button type="button" class="theme-btn del-ph-btn" data-ph-id="${esc(item.id)}">Remove</button>
      </div>`).join('');
  };

  const renderReader = () => {
    if (!arts.length) {
      artSel.innerHTML = '<option value="">No chapters or articles available</option>';
      statusBar.innerHTML = '';
      tocBody.innerHTML = '';
      host.innerHTML = `<div class="box"><h3>Awaiting Reader Data</h3><p>No compiled sections found.</p></div>`;
      return;
    }

    if (activeArticleIdx < 0) activeArticleIdx = 0;
    if (activeArticleIdx >= arts.length) activeArticleIdx = arts.length - 1;

    artSel.innerHTML = arts.map((a, i) => `<option value="${i}">${esc(a.id)} — ${esc(a.title || a.id)}</option>`).join('');
    artSel.value = String(activeArticleIdx);

    const a = arts[activeArticleIdx] || arts[0];
    const st = getArticleState(a, activeArticleIdx);
    const mode = langSel.value;

    const prevBtn = $('#prev-chapter-btn');
    const nextBtn = $('#next-chapter-btn');
    if (prevBtn) prevBtn.disabled = activeArticleIdx <= 0;
    if (nextBtn) nextBtn.disabled = activeArticleIdx >= arts.length - 1;

    const trCls = st.translation === 'Completed' ? 'b-done' : st.translation === 'Needs Verification' ? 'b-part' : 'b-plan';
    const rcCls = st.recertification === 'Recertified & Verified' ? 'b-done' : st.recertification === 'Needs Verification' ? 'b-part' : 'b-plan';

    statusBar.innerHTML = `
      <div class="reader-status-card">
        <div class="reader-status-grid">
          <div class="marker-group">
            <span class="marker-label">Active Chapter / Work:</span>
            <strong>${esc(a.id)}</strong> <span>(${esc(a.group || 'Edition')})</span>
          </div>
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
      </div>`;

    const body = (a.seq || []).filter((x) => x.k !== 'fn');
    const fns = (a.seq || []).filter((x) => x.k === 'fn');
    const eqs = Array.isArray(a.equations) ? a.equations : [];

    const chapItemsHtml = arts.map((item, i) => `
      <li>
        <button type="button" class="toc-link ${i === activeArticleIdx ? 'active' : ''}" data-jump-chapter="${i}">
          ${esc(item.id)} · ${esc(item.title || item.id)}
        </button>
      </li>`).join('');

    const secAnchors = [];
    body.forEach((x, sIdx) => {
      if (x.k === 'sh') {
        const lbl = mode === 'es' ? (x.es || x.en) : (x.en || x.es);
        secAnchors.push(`<li><button type="button" class="toc-link" data-jump-anchor="sec-anchor-${sIdx}">§ ${esc(lbl)}</button></li>`);
      }
    });

    const eqAnchors = eqs.map((eq, eIdx) => `
      <li><button type="button" class="toc-link eq-link" data-jump-anchor="eq-anchor-${eIdx}">${esc(eq.label)}</button></li>
    `).join('');

    tocBody.innerHTML = `
      <div class="toc-group-title">All Chapters &amp; Articles (${arts.length})</div>
      <ul class="toc-list">${chapItemsHtml}</ul>
      ${secAnchors.length ? `<div class="toc-group-title">Sections in Current Chapter</div><ul class="toc-list">${secAnchors.join('')}</ul>` : ''}
      ${eqAnchors ? `<div class="toc-group-title">Equations in Chapter (${eqs.length})</div><ul class="toc-list">${eqAnchors}</ul>` : ''}
    `;

    const colHtml = (lang) => body.map((x, sIdx) => {
      const txt = x[lang] || (lang === 'en' ? '[Translation pending]' : '');
      const anchorAttr = x.k === 'sh' ? ` id="sec-anchor-${sIdx}"` : '';
      return x.k === 'sh' ? `<h4${anchorAttr}>${esc(txt)}</h4>` : `<p>${esc(txt)}</p>`;
    }).join('');

    const eqHtml = eqs.length
      ? eqs.map((eq, eIdx) => `
          <div class="eq-card" id="eq-anchor-${eIdx}">
            <div class="eq-meta">${esc(eq.label)}</div>
            <div>${eq.formula}</div>
          </div>`).join('')
      : '';

    host.innerHTML = mode === 'both'
      ? `<div class="reader-grid"><div class="reader-col"><h4>Español (1926)</h4>${colHtml('es')}</div><div class="reader-col"><h4>English</h4>${colHtml('en')}</div></div>${eqHtml}`
      : `<div class="reader-col"><h4>${mode === 'en' ? 'English' : 'Español (1926)'}</h4>${colHtml(mode)}</div>${eqHtml}`;

    if (fns.length) {
      host.innerHTML += `<div class="exemplum"><strong>${mode === 'en' ? 'Notes' : 'Notas'} (${fns.length}):</strong>` +
        fns.map((f) => `<p style="font-size:0.9rem;margin:6px 0;">${esc(mode === 'en' ? (f.en || f.es) : f.es)}</p>`).join('') + '</div>';
    }

    renderPlaceholders(a.id);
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
    renderUrbano();
    renderReader();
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
    } else if (target.id === 'urbano-group') {
      renderUrbano();
    } else if (target.id === 'reader-article') {
      activeArticleIdx = Number(target.value || 0);
      renderReader();
    } else if (target.id === 'reader-lang') {
      renderReader();
    } else if (target.id === 'art-translation-select') {
      if (target.value) setArticleStatus(activeArticleIdx, 'translation', target.value);
    } else if (target.id === 'art-recert-select') {
      if (target.value) setArticleStatus(activeArticleIdx, 'recertification', target.value);
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target?.id === 'urbano-search') {
      renderUrbano();
    }
  });

  const setTocCollapsed = (collapsed) => {
    const shell = $('#ebook-shell');
    if (!shell) return;
    shell.classList.toggle('toc-collapsed', collapsed);
    const togBtn = $('#toggle-toc-drawer');
    if (togBtn) togBtn.textContent = collapsed ? 'Show Contents Drawer' : 'Contents Drawer';
  };

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (!target) return;

    if (target.id === 'reset-local-overrides') {
      overrides = defaultOverrides();
      saveOverrides();
      renderAllViews();
      return;
    }

    if (target.id === 'prev-chapter-btn') {
      if (activeArticleIdx > 0) {
        activeArticleIdx -= 1;
        renderReader();
      }
      return;
    }

    if (target.id === 'next-chapter-btn') {
      if (activeArticleIdx < arts.length - 1) {
        activeArticleIdx += 1;
        renderReader();
      }
      return;
    }

    if (target.id === 'toggle-toc-drawer') {
      const shell = $('#ebook-shell');
      if (shell) setTocCollapsed(!shell.classList.contains('toc-collapsed'));
      return;
    }

    if (target.id === 'collapse-toc-btn') {
      setTocCollapsed(true);
      return;
    }

    const jumpChapBtn = target.closest?.('[data-jump-chapter]');
    if (jumpChapBtn) {
      activeArticleIdx = Number(jumpChapBtn.dataset.jumpChapter || 0);
      renderReader();
      return;
    }

    const jumpAnchorBtn = target.closest?.('[data-jump-anchor]');
    if (jumpAnchorBtn) {
      const el = document.getElementById(jumpAnchorBtn.dataset.jumpAnchor);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (target.id === 'add-placeholder-btn') {
      if (!arts.length) return;
      const activeArt = arts[activeArticleIdx] || arts[0];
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
      const activeArt = arts[activeArticleIdx] || arts[0];
      placeholders = placeholders.filter((x) => x.id !== delBtn.dataset.phId);
      savePlaceholders();
      if (activeArt) renderPlaceholders(activeArt.id);
    }
  });

  renderAllViews();
})();
