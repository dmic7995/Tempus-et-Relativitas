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

  // Load JSON datasets with cache-busting query so back-end refreshes are picked up
  const cacheBust = Date.now();
  const loadJson = async (relPath) => {
    for (const base of ['./' + relPath, '../' + relPath]) {
      const candidate = `${base}${base.includes('?') ? '&' : '?'}v=${cacheBust}`;
      try {
        const r = await fetch(candidate, { cache: 'no-store' });
        if (r.ok) return await r.json();
      } catch (_) {}
    }
    return null;
  };

  const [mensura, urbano, recert, bookData, dtData, urbanoLedger, mensuraNotes, uplan] = await Promise.all([
    loadJson('data/mensura_phases.json'),
    loadJson('data/urbano_status.json'),
    loadJson('data/recertification/manifest.json'),
    loadJson('data/book_data.json'),
    loadJson('data/thomist/divus_thomas_1925_1927.json'),
    loadJson('data/thomist/urbano_1926_edition_ledger.json'),
    loadJson('data/thomist/mensura_thomist_notes.json'),
    loadJson('data/urbano_phases.json')
  ]);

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

  // Complete chapter-by-chapter equation sets for Mensura, Numerus, Pondus (Prolegomena & Cap. I–XIII)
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
      id: 'MENSURA-CAP-II',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput II: Maxwell’s Equations and the Luminiferous Æther',
      status: 'Phase 5 Next',
      equations: [
        { label: '(2.1) Ampère–Maxwell Law', formula: '$$\\nabla\\times\\mathbf{B} = \\mu_0\\mathbf{J} + \\mu_0\\epsilon_0\\frac{\\partial\\mathbf{E}}{\\partial t}$$' },
        { label: '(2.3) Electromagnetic Wave Equation & Speed of Light', formula: '$$\\nabla^2\\mathbf{E} - \\frac{1}{c^2}\\frac{\\partial^2\\mathbf{E}}{\\partial t^2} = 0, \\qquad c = \\frac{1}{\\sqrt{\\mu_0\\epsilon_0}}$$' },
        { label: '(2.6) Poynting Flux Vector', formula: '$$\\mathbf{S} = \\frac{1}{\\mu_0}(\\mathbf{E}\\times\\mathbf{B})$$' }
      ],
      seq: [
        { k: 'sh', es: 'Síntesis electromagnética de Maxwell, corriente de desplazamiento y ondas transversales', en: 'Maxwell’s Electromagnetic Synthesis, Displacement Current & Transverse Waves' },
        { k: 'p', es: 'Analiza la introducción de la corriente de desplazamiento por Maxwell, la unificación de la óptica con el electromagnetismo y los límites mecánicos del éter luminífero.', en: 'Examines Maxwell\'s introduction of the displacement current, the unification of optics with electromagnetism, and the mechanical strains of the luminiferous æther.' }
      ]
    },
    {
      id: 'MENSURA-CAP-III',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput III: Michelson–Morley, Lorentz, FitzGerald & Poincaré',
      status: 'Treatise Chapter',
      equations: [
        { label: '(3.1) Michelson–Morley Fringe Shift', formula: '$$\\Delta N = \\frac{2L}{\\lambda}\\left(\\frac{v^2}{c^2}\\right)$$' },
        { label: '(3.2) FitzGerald–Lorentz Length Contraction', formula: '$$L = L_0\\sqrt{1 - \\frac{v^2}{c^2}} = \\frac{L_0}{\\gamma}$$' },
        { label: '(3.4) Lorentz Local Time', formula: '$$t\' = \\gamma\\left(t - \\frac{vx}{c^2}\\right), \\qquad \\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}}$$' }
      ],
      seq: [
        { k: 'sh', es: 'Resultado nulo interferométrico, contracción compensadora y tiempo local', en: 'Interferometric Null Result, Compensating Contraction & Local Time' },
        { k: 'p', es: 'Estudia el experimento de Michelson-Morley, la hipótesis de contracción de FitzGerald y Lorentz, el tiempo local y la formulación de Poincaré sobre el principio de relatividad.', en: 'Studies the Michelson-Morley experiment, the FitzGerald-Lorentz contraction hypothesis, local time, and Poincaré\'s formulation of the relativity principle.' }
      ]
    },
    {
      id: 'MENSURA-CAP-IV',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput IV: Einstein’s Special Relativity (1905) & Relativistic Kinematics',
      status: 'Treatise Chapter',
      equations: [
        { label: '(4.1) Lorentz Velocity Addition', formula: '$$u_x\' = \\frac{u_x - v}{1 - u_x v / c^2}$$' },
        { label: '(4.2) Proper Time & Time Dilation', formula: '$$d\\tau = \\frac{dt}{\\gamma} = dt\\sqrt{1 - \\frac{v^2}{c^2}}$$' },
        { label: '(4.5) Relativistic Mass–Energy Equivalence', formula: '$$E = \\gamma mc^2, \\qquad E_0 = mc^2$$' }
      ],
      seq: [
        { k: 'sh', es: 'Sincronía de relojes, dilatación temporal, composición de velocidades e inercia de la energía', en: 'Clock Synchrony, Time Dilation, Velocity Composition & Inertia of Energy' },
        { k: 'p', es: 'Deriva la cinemática relativista a partir de los dos postulados de 1905, redefiniendo la simultaneidad a distancia y estableciendo la equivalencia entre masa y energía.', en: 'Derives relativistic kinematics from the two 1905 postulates, redefining distant simultaneity and establishing the equivalence of mass and energy.' }
      ]
    },
    {
      id: 'MENSURA-CAP-V',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput V: Minkowski Spacetime & Four-Dimensional Geometry',
      status: 'Treatise Chapter',
      equations: [
        { label: '(5.1) Spacetime Interval & Minkowski Metric', formula: '$$ds^2 = -c^2dt^2 + dx^2 + dy^2 + dz^2 = \\eta_{\\mu\\nu}dx^\\mu dx^\\nu$$' },
        { label: '(5.3) Four-Velocity & Four-Momentum Norm', formula: '$$U^\\mu = \\frac{dx^\\mu}{d\\tau}, \\qquad p_\\mu p^\\mu = -m^2c^2$$' }
      ],
      seq: [
        { k: 'sh', es: 'El continuo tetradimensional, el cono luminoso y los cuadrivectores invariantes', en: 'Four-Dimensional Continuum, Light-Cone & Lorentz-Invariant Four-Vectors' },
        { k: 'p', es: 'Expone la reformulación geométrica de Minkowski, la clasificación causal de intervalos (temporal, lumínico, espacial) y el análisis filosófico sobre espacio-tiempo y realidad sucesiva.', en: 'Sets out Minkowski\'s geometric reformulation, the causal classification of intervals (timelike, lightlike, spacelike), and philosophical notes on spacetime and successive reality.' }
      ]
    },
    {
      id: 'MENSURA-CAP-VI',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput VI: General Relativity (1907–1917), Gravitation & Cosmology',
      status: 'Treatise Chapter',
      equations: [
        { label: '(6.1) Geodesic Equation in Curved Spacetime', formula: '$$\\frac{d^2x^\\mu}{d\\tau^2} + \\Gamma^\\mu_{\\alpha\\beta}\\frac{dx^\\alpha}{d\\tau}\\frac{dx^\\beta}{d\\tau} = 0$$' },
        { label: '(6.4) Einstein Field Equations', formula: '$$R_{\\mu\\nu} - \\frac{1}{2}g_{\\mu\\nu}R + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4}T_{\\mu\\nu}$$' },
        { label: '(6.7) Schwarzschild Line Element', formula: '$$ds^2 = -\\left(1 - \\frac{2GM}{c^2r}\\right)c^2dt^2 + \\left(1 - \\frac{2GM}{c^2r}\\right)^{-1}dr^2 + r^2d\\Omega^2$$' }
      ],
      seq: [
        { k: 'sh', es: 'Principio de equivalencia, covariancia general, métrica de Schwarzschild y cosmología relativista', en: 'Equivalence Principle, General Covariance, Schwarzschild Metric & Relativistic Cosmology' },
        { k: 'p', es: 'Traza el paso de la equivalencia entre inercia y gravitación a la geometría riemanniana, las ecuaciones de campo, las pruebas clásicas y los modelos cosmológicos de Einstein, de Sitter, Friedmann y Lemaître.', en: 'Traces the passage from inertial-gravitational equivalence to Riemannian geometry, the field equations, classical tests, and relativistic cosmological models.' }
      ]
    },
    {
      id: 'MENSURA-CAP-VII',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput VII: Planck & the Quantum of Action (1900)',
      status: 'Treatise Chapter',
      equations: [
        { label: '(7.1) Planck’s Energy Quantum', formula: '$$E = nh\\nu, \\qquad h \\approx 6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$$' },
        { label: '(7.3) Planck Black-Body Spectral Distribution', formula: '$$u(\\nu, T) = \\frac{8\\pi h\\nu^3}{c^3}\\frac{1}{e^{h\\nu/k_BT} - 1}$$' }
      ],
      seq: [
        { k: 'sh', es: 'La catástrofe ultravioleta y la discontinuidad elemental de la acción', en: 'Ultraviolet Catastrophe & Elementary Discontinuity of Action' },
        { k: 'p', es: 'Examines black-body thermodynamics, Wien and Rayleigh-Jeans laws, and Planck\'s discretization of oscillator energy that inaugurated quantum theory.', en: 'Examines black-body thermodynamics, the Wien and Rayleigh-Jeans laws, and Planck\'s energy discretization that inaugurated quantum theory.' }
      ]
    },
    {
      id: 'MENSURA-CAP-VIII',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput VIII: Light Quanta — Einstein, Millikan & Compton',
      status: 'Treatise Chapter',
      equations: [
        { label: '(8.1) Einstein Photoelectric Relation', formula: '$$K_{\\max} = h\\nu - \\Phi_0$$' },
        { label: '(8.3) Compton Scattering Wavelength Shift', formula: '$$\\Delta\\lambda = \\lambda\' - \\lambda = \\frac{h}{m_ec}(1 - \\cos\\theta)$$' }
      ],
      seq: [
        { k: 'sh', es: 'Cuantos de luz localizados, umbral fotoeléctrico y dispersión de Compton', en: 'Localized Light Quanta, Photoelectric Threshold & Compton Scattering' },
        { k: 'p', es: 'Recorre la hipótesis heurística de Einstein de 1905 sobre los cuantos de luz, las mediciones de Millikan y el impulso fotónico confirmado por Compton.', en: 'Traces Einstein\'s 1905 light-quantum hypothesis, Millikan\'s photoelectric measurements, and photon momentum confirmed by Compton scattering.' }
      ]
    },
    {
      id: 'MENSURA-CAP-IX',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput IX: The Quantum Atom — Rutherford, Bohr & Sommerfeld',
      status: 'Treatise Chapter',
      equations: [
        { label: '(9.1) Bohr Angular Momentum Quantization', formula: '$$L = mvr = n\\hbar, \\qquad n = 1, 2, 3, \\dots$$' },
        { label: '(9.2) Bohr Energy Levels & Transition Frequency', formula: '$$E_n = -\\frac{m_ee^4}{8\\epsilon_0^2h^2n^2}, \\qquad h\\nu = E_i - E_f$$' },
        { label: '(9.4) Sommerfeld Wilson–Sommerfeld Phase Integral', formula: '$$\\oint p_q\\,dq = n_q h$$' }
      ],
      seq: [
        { k: 'sh', es: 'Núcleo atómico, estados estacionarios, líneas espectrales y cuantización de Sommerfeld', en: 'Atomic Nucleus, Stationary States, Spectral Lines & Sommerfeld Quantization' },
        { k: 'p', es: 'Analiza el modelo nuclear de Rutherford, los postulados de Bohr sobre estados estacionarios y saltos cuánticos, y la generalización elíptica y relativista de Sommerfeld.', en: 'Examines Rutherford\'s nuclear model, Bohr\'s postulates of stationary states and quantum transitions, and Sommerfeld\'s elliptical and relativistic quantization.' }
      ]
    },
    {
      id: 'MENSURA-CAP-X',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput X: Matter Waves & Quantum Statistics — de Broglie, Bose & Einstein',
      status: 'Treatise Chapter',
      equations: [
        { label: '(10.1) de Broglie Wavelength', formula: '$$\\lambda = \\frac{h}{p} = \\frac{h}{\\gamma mv}$$' },
        { label: '(10.4) Bose–Einstein Occupation Number', formula: '$$\\langle n_i \\rangle = \\frac{1}{e^{(\\epsilon_i - \\mu)/k_BT} - 1}$$' }
      ],
      seq: [
        { k: 'sh', es: 'Ondas asociadas a la materia, indistinguibilidad cuántica y condensación de Bose-Einstein', en: 'Matter Waves, Quantum Indistinguishability & Bose–Einstein Statistics' },
        { k: 'p', es: 'Estudia la extensión de la dualidad onda-corpúsculo a las partículas materiales de de Broglie y las estadísticas cuánticas de Bose-Einstein (y Fermi-Dirac).', en: 'Studies de Broglie\'s extension of wave-particle duality to material particles and the quantum statistics of Bose-Einstein (and Fermi-Dirac).' }
      ]
    },
    {
      id: 'MENSURA-CAP-XI',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput XI: Matrix Mechanics, Pauli Exclusion & Neutrino Hypothesis (1930)',
      status: 'Treatise Chapter',
      equations: [
        { label: '(11.1) Canonical Commutation Relation', formula: '$$[\\hat{x}, \\hat{p}_x] = \\hat{x}\\hat{p}_x - \\hat{p}_x\\hat{x} = i\\hbar$$' },
        { label: '(11.3) Pauli Spin Matrices', formula: '$$\\sigma_x = \\begin{pmatrix}0 & 1\\\\ 1 & 0\\end{pmatrix}, \\quad \\sigma_y = \\begin{pmatrix}0 & -i\\\\ i & 0\\end{pmatrix}, \\quad \\sigma_z = \\begin{pmatrix}1 & 0\\\\ 0 & -1\\end{pmatrix}$$' },
        { label: '(11.5) Beta-Decay Energy–Momentum Balance (Pauli Neutrino)', formula: '$$n \\to p + e^- + \\bar{\\nu}_e, \\qquad Q_\\beta = T_e + T_{\\bar{\\nu}_e} + T_p$$' }
      ],
      seq: [
        { k: 'sh', es: 'Observables no conmutativos, espín, exclusión de Pauli y la hipótesis del neutrino (1930)', en: 'Non-Commuting Observables, Spin, Pauli Exclusion & the Neutrino Hypothesis (1930)' },
        { k: 'p', es: 'Presenta el tránsito de Heisenberg hacia las cantidades observables, la mecánica matricial de Born y Jordan, el espín electrónico, el principio de exclusión de Pauli y su propuesta de 1930 del neutrino para conservar energía, impulso y espín en la desintegración beta.', en: 'Presents Heisenberg\'s shift to observable quantities, Born and Jordan\'s matrix mechanics, electron spin, Pauli\'s exclusion principle, and his 1930 neutrino proposal to conserve energy, momentum, and spin in beta decay.' },
        { k: 'p', es: 'Puente del Cursus (Biologia et Psychologia · Tract. II Q. II–III y Tract. III Q. I De potentiis; Filosofía Natural): cómo los principios compositivos (materia y forma) y las potencias especificadas por sus actos ordenan la lectura física de entidades débilmente acopladas.', en: 'Cursus Bridge (Biologia et Psychologia · Tract. II Q. II–III & Tract. III Q. I De potentiis; Natural Philosophy): how compositive principles (matter and form) and powers specified by their acts inform the philosophical reading of weakly coupled physical entities.' }
      ]
    },
    {
      id: 'MENSURA-CAP-XII',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput XII: Wave Mechanics, Dirac Equation & Beta-Decay / Neutrino Physics',
      status: 'Treatise Chapter',
      equations: [
        { label: '(12.1) Time-Dependent Schrödinger Equation', formula: '$$i\\hbar\\frac{\\partial\\psi}{\\partial t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\mathbf{x})\\right)\\psi$$' },
        { label: '(12.2) Born Probability Density', formula: '$$\\rho(\\mathbf{x}, t) = |\\psi(\\mathbf{x}, t)|^2 = \\psi^*\\psi$$' },
        { label: '(12.5) Dirac Relativistic Wave Equation', formula: '$$\\left(i\\hbar\\gamma^\\mu\\partial_\\mu - mc\\right)\\psi = 0$$' },
        { label: '(12.6) Fermi Four-Fermion Beta-Decay Current', formula: '$$\\mathcal{H}_{\\text{Fermi}} = \\frac{G_F}{\\sqrt{2}}\\left[\\bar{\\psi}_p\\gamma^\\mu(1 - g_A\\gamma^5)\\psi_n\\right]\\left[\\bar{\\psi}_e\\gamma_\\mu(1 - \\gamma^5)\\psi_{\\nu_e}\\right]$$' }
      ],
      seq: [
        { k: 'sh', es: 'Ecuación de Schrödinger, regla de Born, ecuación de Dirac y teoría del decaimiento beta', en: 'Schrödinger Equation, Born Rule, Dirac Equation & Beta-Decay Theory' },
        { k: 'p', es: 'Examina la mecánica ondulatoria de Schrödinger, la regla probabilística de Born, la ecuación relativista de Dirac y el marco de desintegración beta asociado al neutrino.', en: 'Examines Schrödinger\'s wave mechanics, Born\'s probability rule, Dirac\'s relativistic wave equation, and the beta-decay framework associated with the neutrino.' },
        { k: 'p', es: 'Puente del Cursus (Biologia et Psychologia · De unione formae/materiae y De potentiis; Filosofía Natural): relación entre unidad compositiva, potencias operativas y signos experimentales en la filosofía de la naturaleza.', en: 'Cursus Bridge (Biologia et Psychologia · De unione formae/materiae & De potentiis; Natural Philosophy): relation between compositive unity, operative powers, and experimental signs in natural philosophy.' }
      ]
    },
    {
      id: 'MENSURA-CAP-XIII',
      group: 'Mensura, Numerus, Pondus (Treatise)',
      title: 'Caput XIII: Indeterminacy, Complementarity & the Bohr–Einstein Debate (1927–1935)',
      status: 'Treatise Chapter',
      equations: [
        { label: '(13.1) Position–Momentum Uncertainty Relation', formula: '$$\\Delta x\\,\\Delta p_x \\ge \\frac{\\hbar}{2}$$' },
        { label: '(13.2) Time–Energy Uncertainty Relation', formula: '$$\\Delta E\\,\\Delta t \\ge \\frac{\\hbar}{2}$$' }
      ],
      seq: [
        { k: 'sh', es: 'Relaciones de indeterminación, complementariedad de Bohr y discusión con Einstein (1927–1935)', en: 'Indeterminacy Relations, Bohr’s Complementarity & Debate with Einstein (1927–1935)' },
        { k: 'p', es: 'Concluye el tratado con el principio de indeterminación de Heisenberg, la complementariedad de Bohr, las objeciones de Einstein en Solvay (1927, 1930) y EPR (1935), y su valoración filosófica.', en: 'Concludes the treatise with Heisenberg\'s indeterminacy principle, Bohr\'s complementarity, Einstein\'s objections at Solvay (1927, 1930) and EPR (1935), and philosophical evaluation.' }
      ]
    }
  ];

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

  const allReaderEntries = [...mensuraChapters, ...bookItems, ...articleItems];
  const globalIndexOf = (item) => allReaderEntries.indexOf(item);

  const getDocumentChapters = (division, otherSection) => {
    if (division === 'mensura') return mensuraChapters;
    return otherSection === 'book' ? bookItems : articleItems;
  };

  let activeDivision = 'mensura';
  let activeOtherSection = 'book';
  let activeDocChapterIdx = 0;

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

    $('#overview-kpis').innerHTML = [
      kpi('Mensura Complete', `${pctNum}%`, `${doneCount} of ${mensura.total_phases} phases done`),
      kpi('Next Treatise Phase', (mensura.next_phase || 'Phase 5: Chapter III: The Æther and Maxwell').split(':')[0], (mensura.next_phase || 'Phase 5: Chapter III: The Æther and Maxwell').split(': ').slice(1).join(': ')),
      uplan
        ? kpi('Urbano Edition', `${uplan.overall_complete_pct}%`, `${uplan.completed_phases} of ${uplan.total_phases} phases done · ${Number(uplan.open_items_total).toLocaleString()} open items`)
        : kpi('Urbano Book Coverage', `${urbano.summary.verified_sections_in_v28_report} / ${urbano.summary.book_sections_total}`, `${urbano.summary.divus_thomas_modules} Divus Thomas modules`),
      kpi('Reader Chapters', `${allReaderEntries.length}`, `${mensuraChapters.length} Mensura · ${bookItems.length} Book · ${articleItems.length} Articles`)
    ].join('');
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
            <span style="font-size:0.85rem;color:var(--soft);">(${esc(claudeDispatch.triggeredAt)})</span>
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
    if (divSel) divSel.value = activeDivision;
    if (otherSecSel) {
      otherSecSel.hidden = activeDivision !== 'other';
      otherSecSel.value = activeOtherSection;
    }

    const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
    if (!docChapters.length) {
      artSel.innerHTML = '<option value="">No chapters in selected document</option>';
      statusBar.innerHTML = '';
      tocBody.innerHTML = '';
      host.innerHTML = `<div class="box"><h3>No Entries in This Document Section</h3><p>Switch division or document section above.</p></div>`;
      return;
    }

    if (activeDocChapterIdx < 0) activeDocChapterIdx = 0;
    if (activeDocChapterIdx >= docChapters.length) activeDocChapterIdx = docChapters.length - 1;

    artSel.innerHTML = docChapters.map((a, i) => `<option value="${i}">${esc(a.id)} — ${esc(a.title || a.id)}</option>`).join('');
    artSel.value = String(activeDocChapterIdx);

    const a = docChapters[activeDocChapterIdx] || docChapters[0];
    const gIdx = globalIndexOf(a);
    const st = getArticleState(a, gIdx);
    const mode = langSel.value;

    const prevBtn = $('#prev-chapter-btn');
    const nextBtn = $('#next-chapter-btn');
    if (prevBtn) prevBtn.disabled = activeDocChapterIdx <= 0;
    if (nextBtn) nextBtn.disabled = activeDocChapterIdx >= docChapters.length - 1;

    const trCls = st.translation === 'Completed' ? 'b-done' : st.translation === 'Needs Verification' ? 'b-part' : 'b-plan';
    const rcCls = st.recertification === 'Recertified & Verified' ? 'b-done' : st.recertification === 'Needs Verification' ? 'b-part' : 'b-plan';

    const docLabel = activeDivision === 'mensura'
      ? 'Mensura, Numerus, Pondus'
      : (activeOtherSection === 'book' ? 'Book · Einstein y Santo Tomás (1926)' : 'Articles · Divus Thomas & Editions');

    statusBar.innerHTML = `
      <div class="reader-status-card">
        <div class="reader-status-grid">
          <div class="marker-group">
            <span class="marker-label">Document &amp; Chapter:</span>
            <strong>${esc(docLabel)}</strong> <span>· <strong>${esc(a.id)}</strong></span>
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

    const chapItemsHtml = docChapters.map((item, i) => `
      <li>
        <button type="button" class="toc-link ${i === activeDocChapterIdx ? 'active' : ''}" data-jump-doc-chapter="${i}">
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
      <div class="toc-group-title">${esc(docLabel)} (${docChapters.length})</div>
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
    renderUrbanoLedger();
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
      else if (target.value === 'claude-start') {
        triggerClaudePhaseWork(mensura?.phases || [], idx, 'start');
        renderMensura();
      }
    } else if (target.id === 'uledger-filter') {
      renderULedgerTable();
    } else if (target.id === 'urbano-group') {
      renderUrbano();
    } else if (target.id === 'reader-division') {
      activeDivision = target.value === 'other' ? 'other' : 'mensura';
      activeDocChapterIdx = 0;
      renderReader();
    } else if (target.id === 'reader-other-section') {
      activeOtherSection = target.value === 'articles' ? 'articles' : 'book';
      activeDocChapterIdx = 0;
      renderReader();
    } else if (target.id === 'reader-article') {
      activeDocChapterIdx = Number(target.value || 0);
      renderReader();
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

  const setTocCollapsed = (collapsed) => {
    const shell = $('#ebook-shell');
    if (!shell) return;
    shell.classList.toggle('toc-collapsed', collapsed);
    const togBtn = $('#toggle-toc-drawer');
    if (togBtn) togBtn.textContent = collapsed ? 'Show Contents Drawer' : 'Contents Drawer';
  };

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

    if (target.id === 'prev-chapter-btn') {
      if (activeDocChapterIdx > 0) {
        activeDocChapterIdx -= 1;
        renderReader();
      }
      return;
    }

    if (target.id === 'next-chapter-btn') {
      const docChapters = getDocumentChapters(activeDivision, activeOtherSection);
      if (activeDocChapterIdx < docChapters.length - 1) {
        activeDocChapterIdx += 1;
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

    const jumpDocChapBtn = target.closest?.('[data-jump-doc-chapter]');
    if (jumpDocChapBtn) {
      activeDocChapterIdx = Number(jumpDocChapBtn.dataset.jumpDocChapter || 0);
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

  renderAllViews();
})();
