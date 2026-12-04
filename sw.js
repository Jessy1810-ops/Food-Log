/* Offline-Cache für die App-Dateien. Löscht nur eigene alte Caches (nicht die von Fight Fuel unter derselben Adresse). Anfragen an andere Server (Open Food Facts, Schriften) laufen normal übers Netz. */
const CACHE = 'foodlog-v5';
const FILES = ['./', './index.html', './manifest.webmanifest', './zxing.min.js', './anthropic-sdk.js',
  './icon-192.png', './icon-512.png', './maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('foodlog-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Netzwerk zuerst (damit Updates ankommen), sonst aus dem Cache
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then(m => m || caches.match('./index.html'))));
});
