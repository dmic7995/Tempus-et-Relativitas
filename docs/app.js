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

  const [mensura, urbano, recert, bookData, dtMods, dtDossier, urbanoLedger, mensuraNotes, collation, build, uplan] = await Promise.all([
    loadJson('data/mensura_phases.json'),
    loadJson('data/urbano_status.json'),
    loadJson('data/recertification/manifest.json'),
    loadJson('data/book_data.json'),
    loadJson('data/divus_thomas.json'),
    loadJson('data/thomist/divus_thomas_1925_1927.json'),
    loadJson('data/thomist/urbano_1926_edition_ledger.json'),
    loadJson('data/thomist/mensura_thomist_notes.json'),
    loadJson('data/divus_thomas_collation.json'),
    (async () => { try { const r = await fetch('pdf/build.json'); return r.ok ? await r.json() : null; } catch (_) { return null; } })(),
    loadJson('data/urbano_phases.json')
  ]);

  // The edition's own markup (note numbers, formulas, italics, figures) is kept; everything else is shown as text.
  const ALLOWED = /^(sup|sub|i|b|em|strong|br|span|small)$/i;
  const richText = (html) => {
    const src = String(html ?? '');
    if (/^\s*<svg[\s>]/i.test(src)) return src;              // figures redrawn for the edition (repository data)
    const tpl = document.createElement('template');
    tpl.innerHTML = src;
    const walk = (node) => {
      [...node.childNodes].forEach((ch) => {
        if (ch.nodeType === 1) {
          if (!ALLOWED.test(ch.tagName)) { ch.replaceWith(document.createTextNode(ch.textContent)); return; }
          [...ch.attributes].forEach((a) => { if (!(a.name === 'class' && /^(eq|fn)$/.test(a.value))) ch.removeAttribute(a.name); });
          walk(ch);
        } else if (ch.nodeType !== 3) ch.remove();
      });
    };
    walk(tpl.content);
    return tpl.innerHTML;
  };
  const nextPhase = mensura ? (mensura.phases || []).find((p) => p.status !== 'Done') : null;
  const nextLabel = nextPhase ? `Phase ${nextPhase.phase}` : '—';
  const nextWork = nextPhase ? nextPhase.work : 'All phases complete';

  const kpi = (label, val, sub) =>
    `<div class="kpi"><div class="kpi-label">${esc(label)}</div><div class="kpi-val">${esc(val)}</div><div class="kpi-sub">${esc(sub)}</div></div>`;

  // Overview KPIs
  if (mensura && urbano) {
    $('#overview-kpis').innerHTML = [
      kpi('Mensura Complete', `${mensura.overall_complete_pct}%`, `${mensura.completed_phases} of ${mensura.total_phases} phases done`),
      kpi('Next Treatise Phase', nextLabel, nextWork),
      kpi('Urbano Edition', uplan ? `${uplan.overall_complete_pct}%` : `${urbano.summary.english_coverage_pct ?? '—'}%`, uplan ? `${uplan.completed_phases} of ${uplan.total_phases} phases done · ${Number(uplan.open_items_total).toLocaleString()} open items` : 'English coverage'),
      kpi('Next Urbano Phase', uplan ? uplan.next_phase.split(':')[0] : '—', uplan ? uplan.next_phase.split(': ').slice(1).join(': ') : '')
    ].join('');
  }

  // Branch 1: Tracking & Progress Analytics -> Mensura Progress
  if (mensura) {
    $('#mensura-kpis').innerHTML = [
      kpi('Overall Complete', `${mensura.overall_complete_pct}%`, 'Weighted by estimated pages'),
      kpi('Phases Complete', `${mensura.completed_phases} / ${mensura.total_phases}`, 'Phases 0 to 26'),
      kpi('Implementation Runs', `${mensura.runs.length}`, `Latest run: ${mensura.runs[mensura.runs.length - 1]?.date || '—'}`),
      kpi('Next Up', nextLabel, nextWork)
    ].join('');

    const strip = $('#phase-strip-note');
    if (strip) strip.textContent = `Crimson bars mark completed phases (${mensura.completed_phases} of ${mensura.total_phases}, ${mensura.overall_complete_pct}% weighted). Hover any segment for details.`;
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

  // Treatise Tab (pdf/build.json is written by the workflow after each build)
  const tHost = $('#treatise-host');
  if (tHost) {
    if (!build) {
      tHost.innerHTML = `<div class="box"><h3>Awaiting the first build</h3><p>The PDFs are compiled from <code>treatise/</code> by the <em>Treatise and site</em> workflow and published here with each push to <code>main</code>.</p></div>`;
    } else {
      const P = build.pars_prima, S = build.pars_secunda;
      $('#treatise-kpis').innerHTML = [
        kpi('Pars Prima', `${P.pages ?? '—'} pp.`, 'Prolegomena, Chapters I–XIV, Fontes'),
        kpi('Pars Secunda', `${S.pages ?? '—'} pp.`, 'Epilogue, Appendices A–G'),
        kpi('Experiments & Models', `${(P.experiments_and_models || 0) + (S.experiments_and_models || 0)}`, 'Experimenta, Opera, Usus'),
        kpi('Last Build', build.built_at.slice(0, 10), build.commit ? `commit ${build.commit}` : '')
      ].join('');
      const list = (part, file, name) => `
        <div class="box"><h3><a href="pdf/${esc(file)}">${esc(name)}</a> <span style="font-size:0.85rem;color:var(--soft)">(PDF, ${esc(part.pages ?? '?')} pages)</span></h3>
        <div class="table-wrap"><table><thead><tr><th></th><th>Chapter</th><th>Page</th></tr></thead><tbody>
        ${part.chapters.map((c) => `<tr><td>${esc(c.label)}</td><td>${esc(c.title)}</td><td>${esc(c.page)}</td></tr>`).join('')}
        </tbody></table></div></div>`;
      tHost.innerHTML = list(P, build.files.pars_prima, 'Pars Prima: Doctrina') + list(S, build.files.pars_secunda, 'Pars Secunda: Fructus et Instrumenta');
    }
  }

  // Urbano & Recertification Tab
  // Branch 1: Tracking & Progress Analytics -> Urbano Phase Ledger (data/urbano_phases.json)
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
    const renderU = () => {
      const f = $('#uledger-filter').value;
      const rows = ph.filter((p) => f === 'all' || (f === 'open' ? p.status !== 'Done' : p.status === f));
      $('#uledger-table tbody').innerHTML = rows.map((p) => `
        <tr>
          <td>${esc(p.phase)}</td>
          <td>${esc(p.work)}${p.reference ? `<div style="font-size:0.85rem;color:var(--soft)">${esc(p.reference)}</div>` : ''}</td>
          <td>${esc(p.part)}</td>
          <td>${esc(p.weight)}</td>
          <td><span class="badge ${stCls(p.status)}">${esc(p.status)}</span></td>
          <td>${esc(p.complete)}%</td>
          <td>${p.open == null ? '—' : esc(p.open)}</td>
          <td>${esc(p.claimed_by || '—')}${p.branch ? `<div style="font-size:0.85rem;color:var(--soft)">${esc(p.branch)}</div>` : ''}</td>
          <td>${esc(p.deliverable)}${p.notes ? `<div style="font-size:0.85rem;color:var(--soft)">${esc(p.notes)}</div>` : ''}</td>
        </tr>`).join('');
    };
    $('#uledger-filter').addEventListener('change', renderU);
    renderU();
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

  // Branch 1: Tracking & Progress Analytics -> Urbano Coverage & Recertification
  if (urbano) {
    const recertMap = new Map((recert?.completed_files || []).map((x) => [x.id, x]));
    $('#urbano-kpis').innerHTML = [
      kpi('Book Sections', `${urbano.summary.book_sections_total}`, 'INTRO, Cap. I–III, Apéndice'),
      kpi('Divus Thomas Modules', `${urbano.summary.divus_thomas_modules}`, '3 original treatises digitized'),
      kpi('Scan Clean', `${urbano.summary.sections_scan_clean ?? '—'}`, 'No flags from tools/scan_recertify.py'),
      kpi('To Restructure', `${urbano.summary.sections_to_restructure ?? '—'}`, 'Page-chunked OCR items; see the report')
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
        const rcCls = rc || /clean/i.test(s.recert_status) ? 'b-done' : /Check by hand/i.test(s.recert_status) ? 'b-part' : 'b-plan';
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

    const recTable = $('#recert-table tbody');
    if (recTable) recTable.innerHTML = (recert?.completed_files || []).map((f) => `
      <tr>
        <td>${esc(f.id)}</td>
        <td>${esc(f.date)}</td>
        <td>${esc(f.source_doc)}</td>
        <td><span class="badge b-part">${esc(f.status)}</span></td>
        <td>${esc(f.checked_against_repo_data || '—')}</td>
      </tr>`).join('') || '<tr><td colspan="5">No records yet.</td></tr>';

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
    if (bookData.apendice) arts.push({id: 'APENDICE', title: bookData.apendice.title || 'Apéndice', seq: bookData.apendice.seq || []});
    if (bookData.apendice?.arts) bookData.apendice.arts.forEach((a) => arts.push(a));
    const dtArts = [];
    (dtMods?.docs || []).forEach((doc) => (doc.mods || []).forEach((m) =>
      dtArts.push({id: `DT${doc.key}-${m.id}`, title: `Divus Thomas ${doc.key}, ${m.id}: ${m.t || m.es_t || ''}`, seq: m.seq || []})));
    arts.push(...dtArts);
    const colArts = (collation?.articles || []).map((a) => ({ ...a, id: `COL-${a.id}`, title: a.title || a.id }));
    arts.push(...colArts);

    artSel.innerHTML = '<optgroup label="Einstein y Santo Tomás (1926)">' +
      arts.filter((a) => !a.id.startsWith('DT') && !a.id.startsWith('COL-')).map((a) => `<option value="${esc(a.id)}">${esc(a.id)} — ${esc(a.title || a.id)}</option>`).join('') + '</optgroup>' +
      (dtArts.length ? '<optgroup label="Divus Thomas (1925–1927)">' + dtArts.map((a) => `<option value="${esc(a.id)}">${esc(a.title)}</option>`).join('') + '</optgroup>' : '') +
      (colArts.length ? '<optgroup label="Collation extracts (Gemini)">' + colArts.map((a) => `<option value="${esc(a.id)}">${esc(a.title)}</option>`).join('') + '</optgroup>' : '');
    const renderReader = () => {
      const a = arts.find((x) => x.id === artSel.value) || arts[0];
      if (!a) return;
      const mode = langSel.value;
      const body = (a.seq || []).filter((x) => x.k !== 'fn');
      const fns = (a.seq || []).filter((x) => x.k === 'fn');
      const colHtml = (lang) => body.map((x) => {
        const txt = x[lang] || (lang === 'en' ? '[Translation pending]' : '');
        if (x.k === 'sh') return `<h4>${richText(txt)}</h4>`;
        if (x.k === 'h') return `<div class="reader-h">${richText(txt)}</div>`;
        return `<p>${richText(txt)}</p>`;
      }).join('');
      host.innerHTML = mode === 'both'
        ? `<div class="reader-grid"><div class="reader-col"><h4>Español (1926)</h4>${colHtml('es')}</div><div class="reader-col"><h4>English</h4>${colHtml('en')}</div></div>`
        : `<div class="reader-col"><h4>${mode === 'en' ? 'English' : 'Español (1926)'}</h4>${colHtml(mode)}</div>`;
      if (fns.length) {
        host.innerHTML += `<div class="exemplum"><strong>${mode === 'en' ? 'Notes' : 'Notas'} (${fns.length}):</strong>` +
          fns.map((f) => `<p style="font-size:0.9rem;margin:6px 0;">${f.n ? `<b>${esc(f.n)}</b> ` : ''}${richText(mode === 'en' ? (f.en || f.es) : f.es)}</p>`).join('') + '</div>';
      }
    };
    artSel.addEventListener('change', renderReader);
    langSel.addEventListener('change', renderReader);
    renderReader();
  }

  // Branch 2: Treatises, Articles & Books -> Treatise & Thomist Dossiers
  const appHost = $('#mensura-apparatus-host');
  if (appHost && mensuraNotes) {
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
  if (dosHost && (dtDossier || urbanoLedger)) {
    const dtParts = (dtDossier?.parts || []).map((pt) => `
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
