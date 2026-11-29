(async function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Theme toggle (Mensura light / Nocturne candlelit dark)
  const themeBtn = $('#theme-toggle');
  const epigraph = $('#epigraph');
  const applyTheme = (mode) => {
    document.documentElement.dataset.theme = mode;
    themeBtn.textContent = mode === 'nocturne' ? 'Theme: Nocturne' : 'Theme: Mensura';
    epigraph.innerHTML = mode === 'nocturne'
      ? 'Benedicite, lux et tenebrae, Domino.<span>Dan. iii. 72</span>'
      : 'Sed omnia in mensura, et numero, et pondere disposuisti.<span>Sap. xi. 21</span>';
    try { localStorage.setItem('ter-theme', mode); } catch (_) {}
  };
  const savedTheme = (() => { try { return localStorage.getItem('ter-theme'); } catch (_) { return null; } })();
  if (savedTheme === 'nocturne') applyTheme('nocturne');
  themeBtn.addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'nocturne' ? 'mensura' : 'nocturne'));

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

  // Interactive status state with sequence-aware reset for skipped-ahead items
  const OVERRIDE_KEY = 'ter-status-overrides-v1';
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
  let overrides = loadOverrides();
  const saveOverrides = () => {
    try { localStorage.setItem(OVERRIDE_KEY, JSON.stringify(overrides)); } catch (_) {}
  };

  const isPhaseDone = (p, idx) => {
    if (overrides.phases[idx]) return overrides.phases[idx] === 'Done';
    return p.status === 'Done';
  };

  const setPhaseCompletion = (phasesList, idx, markDone) => {
    const target = phasesList[idx];
    if (!target) return;
    if (markDone) {
      overrides.phases[idx] = 'Done';
      delete overrides.phaseNotes[idx];
      // If a later phase was already marked done ahead of this earlier phase,
      // reset those later phases to Needs Verification so post-completion verification is thorough.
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

  // Build ordered article list for Book/Article reader & marker controls
  const arts = [];
  if (bookData) {
    if (bookData.intro) arts.push({ id: 'INTRO', title: 'Introducción General', seq: bookData.intro.seq || [], status: 'Verified' });
    (bookData.caps || []).forEach((c) => (c.arts || []).forEach((a) => arts.push({ status: 'Verified', ...a })));
    if (bookData.apendice?.arts) bookData.apendice.arts.forEach((a) => arts.push({ status: 'Verified', ...a }));
    if (Array.isArray(bookData.articles)) bookData.articles.forEach((a) => arts.push({ status: 'Collated', ...a }));
  }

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

  const renderOverview = () => {
    if (!mensura || !urbano) return;
    const phases = mensura.phases || [];
    const doneCount = phases.filter((p, i) => isPhaseDone(p, i)).length;
    const totalWeight = phases.reduce((a, p) => a + (p.weight || 0), 0) || 1;
    const doneWeight = phases.reduce((a, p, i) => a + (isPhaseDone(p, i) ? (p.weight || 0) : 0), 0);
    const pct = totalWeight === 247 + 8 + 8 + 30 + 26 + 34 + 26 + 6 + 10 + 5 + 10 + 12 + 26 + 26 + 9 + 10 + 19 && doneCount === mensura.completed_phases && Object.keys(overrides.phases).length === 0
      ? mensura.overall_complete_pct
      : ((doneWeight / totalWeight) * 100).toFixed(1);

    $('#overview-kpis').innerHTML = [
      kpi('Mensura Complete', `${pct}%`, `${doneCount} of ${mensura.total_phases} phases done`),
      kpi('Next Treatise Phase', 'Phase 5', 'Chapter III: The Æther and Maxwell'),
      kpi('Urbano Book Coverage', `${urbano.summary.verified_sections_in_v28_report} / ${urbano.summary.book_sections_total}`, `${urbano.summary.divus_thomas_modules} Divus Thomas modules`),
      kpi('Recertified Ledgers', `${(recert?.completed_files || []).length}`, 'Audited across ES/EN & Divus Thomas')
    ].join('');
  };

  const renderMensura = () => {
    if (!mensura) return;
    const phases = mensura.phases || [];
    const doneCount = phases.filter((p, i) => isPhaseDone(p, i)).length;
    const totalW = phases.reduce((a, p) => a + (p.weight || 0), 0) || 1;
    const doneW = phases.reduce((a, p, i) => a + (isPhaseDone(p, i) ? (p.weight || 0) : 0), 0);
    const pct = Object.keys(overrides.phases).length === 0
      ? mensura.overall_complete_pct
      : ((doneW / totalW) * 100).toFixed(1);

    $('#mensura-kpis').innerHTML = [
      kpi('Overall Complete', `${pct}%`, 'Weighted by estimated pages'),
      kpi('Phases Complete', `${doneCount} / ${mensura.total_phases}`, 'Phases 0 to 26'),
      kpi('Implementation Runs', `${mensura.runs.length}`, `Latest run: ${mensura.runs[mensura.runs.length - 1]?.date || '—'}`),
      kpi('Next Up', 'Phase 5', 'Chapter III: The Æther and Maxwell')
    ].join('');

    $('#phase-strip').innerHTML = phases.map((p, i) => {
      const wPct = ((p.weight || 0) / totalW) * 100;
      const cls = isPhaseDone(p, i) ? 'done' : 'planned';
      return `<div class="phase-seg ${cls}" style="width:${wPct.toFixed(2)}%" title="Phase ${p.phase}: ${esc(p.work)} (${isPhaseDone(p, i) ? 'Done' : 'Planned'})"></div>`;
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
      const currentStatus = overrides.phases[idx] || p.status;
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

    [...document.querySelectorAll('.phase-action-select')].forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.phaseIdx);
        if (e.target.value === 'complete') setPhaseCompletion(phases, idx, true);
        else if (e.target.value === 'reopen') setPhaseCompletion(phases, idx, false);
      });
    });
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

  const renderReader = () => {
    if (!bookData || !arts.length) {
      artSel.innerHTML = '<option value="">No book_data.json loaded yet</option>';
      statusBar.innerHTML = '';
      host.innerHTML = `<div class="box"><h3>Awaiting <code>data/book_data.json</code></h3><p>No compiled articles found.</p></div>`;
      return;
    }
    const prevVal = artSel.value;
    artSel.innerHTML = arts.map((a, i) => `<option value="${i}">${esc(a.id)} — ${esc(a.title || a.id)}</option>`).join('');
    if (prevVal !== '' && arts[Number(prevVal)]) artSel.value = prevVal;

    const idx = Number(artSel.value || 0);
    const a = arts[idx] || arts[0];
    const st = getArticleState(a, idx);
    const mode = langSel.value;

    const trCls = st.translation === 'Completed' ? 'b-done' : st.translation === 'Needs Verification' ? 'b-part' : 'b-plan';
    const rcCls = st.recertification === 'Recertified & Verified' ? 'b-done' : st.recertification === 'Needs Verification' ? 'b-part' : 'b-plan';

    statusBar.innerHTML = `
      <div class="reader-status-card">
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
      </div>`;

    const trSel = $('#art-translation-select');
    const rcSel = $('#art-recert-select');
    if (trSel) trSel.addEventListener('change', (e) => { if (e.target.value) setArticleStatus(idx, 'translation', e.target.value); });
    if (rcSel) rcSel.addEventListener('change', (e) => { if (e.target.value) setArticleStatus(idx, 'recertification', e.target.value); });

    const body = (a.seq || []).filter((x) => x.k !== 'fn');
    const fns = (a.seq || []).filter((x) => x.k === 'fn');
    const colHtml = (lang) => body.map((x) => {
      const txt = x[lang] || (lang === 'en' ? '[Translation pending]' : '');
      return x.k === 'sh' ? `<h4>${esc(txt)}</h4>` : `<p>${esc(txt)}</p>`;
    }).join('');
    host.innerHTML = mode === 'both'
      ? `<div class="reader-grid"><div class="reader-col"><h4>Español (1926)</h4>${colHtml('es')}</div><div class="reader-col"><h4>English</h4>${colHtml('en')}</div></div>`
      : `<div class="reader-col"><h4>${mode === 'en' ? 'English' : 'Español (1926)'}</h4>${colHtml(mode)}</div>`;
    if (fns.length) {
      host.innerHTML += `<div class="exemplum"><strong>${mode === 'en' ? 'Notes' : 'Notas'} (${fns.length}):</strong>` +
        fns.map((f) => `<p style="font-size:0.9rem;margin:6px 0;">${esc(mode === 'en' ? (f.en || f.es) : f.es)}</p>`).join('') + '</div>';
    }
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

  $('#phase-filter')?.addEventListener('change', renderMensura);
  $('#reset-local-overrides')?.addEventListener('click', () => {
    overrides = defaultOverrides();
    saveOverrides();
    renderAllViews();
  });
  $('#urbano-group')?.addEventListener('change', renderUrbano);
  $('#urbano-search')?.addEventListener('input', renderUrbano);
  artSel?.addEventListener('change', renderReader);
  langSel?.addEventListener('change', renderReader);

  renderAllViews();
})();
