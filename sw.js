// Офлайн: страница берётся из сети, а без сети из кэша. Запросы к ИИ не кэшируются.
const C = 'persik-1.1.0';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.pathname.includes('/api/')) return;
  const own = u.origin === location.origin, font = /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  const net = () => fetch(e.request).then(r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  if (e.request.mode === 'navigate') e.respondWith(net().catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(h => { const n = net(); if (h) { n.catch(() => {}); return h; } return n; }));
});
