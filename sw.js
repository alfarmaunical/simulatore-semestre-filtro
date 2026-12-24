// Prima la rete, poi la copia salvata: online si vede sempre la versione aggiornata, offline l'ultima aperta.
const C = 'semestre-filtro-v1', BASE = ['./', 'manifest.webmanifest', 'icona-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('semestre-filtro-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? u.origin + u.pathname : e.request;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && r.status === 200) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k))); }
    return r;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
