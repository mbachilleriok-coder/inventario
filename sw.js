// Guarda la herramienta en el celular para que abra sin internet.
// Con internet siempre busca la versión nueva (sin copias viejas); sin internet usa la guardada.
const CACHE = 'inventario-manual-v8';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const mismo = new URL(e.request.url).origin === location.origin;
  e.respondWith(
    fetch(mismo ? new Request(e.request, {cache: 'no-store'}) : e.request).then(r => {
      if (r.ok && mismo) {
        const copia = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
      }
      return r;
    }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html')))
  );
});
