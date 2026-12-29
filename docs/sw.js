/* Offline copy. The network always comes first, so a reader with a connection never sees an old page;
   what was last fetched is used only when there is none. The PDFs are left out: they are large and the reader holds the same text. */
const CACHE = 'tempus-v1';
const SHELL = ['./', 'styles.css', 'app.js', 'folio.js', 'aesthetics-selector.js', 'aesthetics-selector.css', 'fonts/eb-garamond.woff2', 'fonts/eb-garamond-italic.woff2', 'fonts/im-fell-english.woff2', 'fonts/im-fell-english-italic.woff2', 'fonts/im-fell-english-sc.woff2', 'fonts/unifraktur.woff2',
  'data/mensura_phases.json', 'data/urbano_status.json', 'data/recertification/manifest.json', 'data/book_data.json', 'data/thomist/divus_thomas_1925_1927.json', 'data/thomist/urbano_1926_edition_ledger.json', 'data/thomist/mensura_thomist_notes.json', 'data/urbano_phases.json', 'data/recertification/analytics.json', 'pdf/web/mensura_text.json', 'data/divus_thomas.json', 'data/book_apparatus.json'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(SHELL.map((u) => c.add(u))))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('tempus-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), own = u.origin === location.origin, maths = u.hostname === 'cdn.jsdelivr.net';
  if (e.request.method !== 'GET' || (!own && !maths) || /\.pdf$/.test(u.pathname) || e.request.headers.has('range')) return;
  const keep = (r) => { if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); } return r; };
  const old = () => caches.match(e.request, { ignoreSearch: own });
  e.respondWith(maths ? old().then((r) => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => old().then((r) => r || Response.error())));
});
