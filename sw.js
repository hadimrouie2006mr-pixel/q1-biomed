// Mon Q1 Biomed : lecture hors ligne.
// Pages et données : réseau d'abord, cache si hors ligne.
// PDF chiffrés et bibliothèques : cache d'abord (mis à jour en arrière-plan).
const CACHE = 'q1biomed-v58';
// Les PDF (≈ 180 Mo) ont leur propre cache, sans numéro de version : une mise à jour du site ne les retélécharge plus.
const PDFS = 'q1biomed-pdf';
const estPdf = (url) => /\/pdf\/[^/]+\.enc$/.test(new URL(url).pathname);
const SHELL = ['./', 'index.html', 'cfg.json', 'data.enc', 'ayah/cfg.json', 'ayah/data.enc', 'manifest.webmanifest', 'icon-192.png',
  'vendor/pdf.min.js',
  'vendor/pdf.worker.min.js',
  'vendor/perfect-freehand-1.2.2.js', 'vendor/pdf-lib-1.17.1.min.js',
  'vendor/fonts/outfit-latin-400-normal.woff2', 'vendor/fonts/outfit-latin-500-normal.woff2', 'vendor/fonts/outfit-latin-600-normal.woff2', 'vendor/fonts/outfit-latin-700-normal.woff2', 'vendor/fonts/outfit-latin-800-normal.woff2',
  'notes.css', 'theme.css', 'glass.css', 'pages.css', 'motion.css', 'motion.js', 'notes-sync.js', 'notes.js', 'notes-render.js', 'notes-editor.js', 'notes-panels.js', 'etude.js', 'etude.css'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  // les anciens caches sont vidés plus bas, une fois leurs PDF déplacés (ici, cela bloquerait l'ouverture du site)
  e.waitUntil(self.clients.claim());
});

const networkFirst = async (req) => {
  const c = await caches.open(CACHE);
  try {
    const r = await fetch(req, { cache: 'no-cache' });
    if (r.ok) c.put(req, r.clone());
    return r;
  } catch (_) {
    return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('index.html') : Response.error());
  }
};
const cacheFirst = async (req, nom = CACHE) => {
  const c = await caches.open(nom);
  const hit = (await c.match(req)) || (nom === PDFS ? await caches.match(req) : null);
  const fresh = fetch(req).then((r) => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }).catch(() => null);
  return hit || (await fresh) || Response.error();
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.hostname.endsWith('google.com')) return; // agenda intégré : en ligne seulement
  if (u.hostname === 'api.github.com') return; // synchro des cahiers : jamais en cache
  if (u.origin === location.origin && estPdf(u)) return e.respondWith(cacheFirst(req, PDFS));
  if (u.origin === location.origin && /\/vendor\/.+$/.test(u.pathname)) return e.respondWith(cacheFirst(req));
  if (u.origin === location.origin) return e.respondWith(networkFirst(req));
  if (/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) return e.respondWith(cacheFirst(req));
});

// Anciennes versions du site : leurs PDF sont déplacés un par un (jamais deux fois 180 Mo), puis leur cache est supprimé.
async function reprendreAnciens(c, keep) {
  for (const k of await caches.keys()) {
    if (k === CACHE || k === PDFS || !k.startsWith('q1biomed-')) continue;
    const vieux = await caches.open(k);
    for (const req of await vieux.keys()) {
      if (estPdf(req.url) && keep.has(req.url) && !(await c.match(req))) { const r = await vieux.match(req); if (r) await c.put(req, r).catch(() => null); }
      await vieux.delete(req);
    }
    await caches.delete(k);
  }
}
async function garderPdf(keep) {
  const c = await caches.open(PDFS);
  await reprendreAnciens(c, keep).catch(() => null);
  for (const req of await c.keys()) if (!keep.has(req.url)) await c.delete(req);
  for (const href of keep) if (!(await c.match(href))) await c.add(href).catch(() => null);
}
// Après déverrouillage, la page envoie la liste des PDF à garder pour le hors-ligne.
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'cache' || !Array.isArray(d.urls)) return;
  e.waitUntil(garderPdf(new Set(d.urls.map((x) => new URL(x, self.registration.scope).href))));
});

// Toucher une notification du minuteur : revenir sur le site (ou l'ouvrir).
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow(url);
  }));
});
