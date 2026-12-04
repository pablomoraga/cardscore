/* CardScore · Service worker: permite instalar el mando como app y abrirlo aunque falle la red.
   Siempre intenta primero la versión de internet (así las mejoras llegan solas) y, si no hay red, usa la guardada.
   Firebase no pasa por aquí: los votos sin red los guarda el propio mando y los envía al volver. */
const CACHE = 'cardscore-v2';
const ARCHIVOS = ['./', 'index.html', 'scan.html', 'lib/qrcode.js', 'lib/tiempo-real.js', 'manifest.webmanifest', 'iconos/icono-180.png', 'iconos/icono-192.png', 'iconos/icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
