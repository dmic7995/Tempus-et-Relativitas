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

  const kpi = (label, val, sub) =>
    `<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-val">${esc(val)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;

  // Overview KPIs
  if (mensura && urbano) {
    $('#overview-kpis').innerHTML = [
      kpi('Mensura Complete', `${mensura.overall_complete_pct}%`, `${mensura.completed_phases} of ${mensura.total_phases} phases done`),
      kpi('Next Treatise Phase', 'Phase 5', 'Chapter III: The Æther and Maxwell'),
      kpi('Urbano Book Coverage', `${urbano.summary.verified_sections_in_v28_report} / ${urbano.summary.book_sections_total}`, `${urbano.summary.divus_thomas_modules} Divus Thomas modules`),
      kpi('Recertified Ledgers', `${(recert?.completed_files || []).length}`, 'Audited across ES/EN & Divus Thomas')
    ].join('');
  }

  // Branch 1: Tracking & Progress Analytics -> Mensura Progress
  if (mensura) {
    $('#mensura-kpis').innerHTML = [
      kpi('Overall Complete', `${mensura.overall_complete_pct}%`, 'Weighted by estimated pages'),
      kpi('Phases Complete', `${mensura.completed_phases} / ${mensura.total_phases}`, 'Phases 0 to 26'),
      kpi('Implementation Runs', `${mensura.runs.length}`, `Latest run: ${mensura.runs[mensura.runs.length - 1]?.date || '—'}`),
      kpi('Next Up', 'Phase 5', 'Chapter III: The Æther and Maxwell')
    ].join('');

    const totalW = mensura.phases.reduce((a, p) => a + (p.weight || 0), 0) || 1;
    $('#phase-strip').innerHTML = mensura.phases.map((p) => {
      const pct = (p.weight / totalW) * 100;
      const cls = p.status === 'Done' ? 'done' : 'planned';
      return `<div class="phase-seg ${cls}" style="width:${pct.toFixed(2)}%" title="Phase ${p.phase}: ${esc(p.work)} (${p.complete}%)"></div>`;
    }).join('');

    $('#runs-table tbody').innerHTML = mensura.runs.map((r) => `
      <tr>
        <td>Run ${esc(r.run)}</td>
        <td>${esc(r.date)}</td>
        <td>${r.started ? esc(r.started + (r.finished ? '–' + r.finished : '')) : '—'}</td>
        <td>${esc(r.phases)}</td>
        <td>${esc(r.delivered)}</td>
      </tr>`).join('');

    const renderPhases = () => {
      const f = $('#phase-filter').value;
      const rows = mensura.phases.filter((p) => f === 'all' || p.status === f);
      $('#phases-table tbody').innerHTML = rows.map((p) => `
        <tr>
          <td>Phase ${esc(p.phase)}</td>
          <td>${esc(p.work)}</td>
          <td>${esc(p.part)}</td>
          <td>${esc(p.weight)}</td>
          <td><span class="badge ${p.status === 'Done' ? 'b-done' : 'b-plan'}">${esc(p.status)}</span></td>
          <td>${esc(p.run || '—')}</td>
          <td>${esc(p.deliverable)}</td>
        </tr>`).join('');
    };
    $('#phase-filter').addEventListener('change', renderPhases);
    renderPhases();
  }

  // Branch 1: Tracking & Progress Analytics -> Urbano Coverage & Recertification
  if (urbano) {
    const recertMap = new Map((recert?.completed_files || []).map((x) => [x.id, x]));
    $('#urbano-kpis').innerHTML = [
      kpi('Book Sections', `${urbano.summary.book_sections_total}`, 'INTRO, Cap. I–III, Apéndice'),
      kpi('Divus Thomas Modules', `${urbano.summary.divus_thomas_modules}`, '3 original treatises digitized'),
      kpi('V28 Verified Words', `${Number(urbano.summary.book_spanish_words_v28 || 0).toLocaleString()}`, 'Spanish text audited in V28'),
      kpi('Recertified Ledgers', `${recertMap.size}`, 'Verified via scan_recertify.py')
    ].join('');

    const groups = [...new Set(urbano.sections.map((s) => s.group))];
    $('#urbano-group').innerHTML = '<option value="">All chapters</option>' + groups.map((g) => `<option value="${esc(g)}">${esc(g)}</option>`).join('');

    const renderUrbano = () => {
      const grp = $('#urbano-group').value;
      const q = $('#urbano-search').value.trim().toLowerCase();
      const rows = urbano.sections.filter((s) =>
        (!grp || s.group === grp) &&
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
    };
    $('#urbano-group').addEventListener('change', renderUrbano);
    $('#urbano-search').addEventListener('input', renderUrbano);
    renderUrbano();

    $('#dt-table tbody').innerHTML = urbano.divus_thomas.map((d) => `
      <tr>
        <td>${esc(d.id)}</td>
        <td>${esc(d.title)}</td>
        <td>${esc(d.modules)}</td>
        <td><span class="badge b-done">${esc(d.status)}</span></td>
      </tr>`).join('');
  }

  // Branch 2: Treatises, Articles & Books -> Books & Articles Reader
  const host = $('#reader-host');
  const artSel = $('#reader-article');
  const langSel = $('#reader-lang');

  if (!bookData) {
    artSel.innerHTML = '<option value="">No book_data.json loaded yet</option>';
    host.innerHTML = `<div class="box"><h3>Awaiting <code>data/book_data.json</code></h3><p>No compiled articles found.</p></div>`;
  } else {
    const arts = [];
    if (bookData.intro) arts.push({id: 'INTRO', title: 'Introducción General', seq: bookData.intro.seq || []});
    (bookData.caps || []).forEach((c) => (c.arts || []).forEach((a) => arts.push(a)));
    if (bookData.apendice?.arts) bookData.apendice.arts.forEach((a) => arts.push(a));
    if (Array.isArray(bookData.articles)) bookData.articles.forEach((a) => arts.push(a));

    artSel.innerHTML = arts.map((a) => `<option value="${esc(a.id)}">${esc(a.id)} — ${esc(a.title || a.id)}</option>`).join('');
    const renderReader = () => {
      const a = arts.find((x) => x.id === artSel.value) || arts[0];
      if (!a) return;
      const mode = langSel.value;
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
    artSel.addEventListener('change', renderReader);
    langSel.addEventListener('change', renderReader);
    renderReader();
  }

  // Branch 2: Treatises, Articles & Books -> Treatise & Thomist Dossiers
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
})();
