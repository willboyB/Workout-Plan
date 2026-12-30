/* Keeps the app working with no signal. The page itself is refreshed first when there is one. */
const NAME = 'workout-v1', FILES = ['./', 'foods.json', 'barcode.js', 'manifest.json', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('workout-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(key);
    const net = fetch(page ? new Request(u.href, { cache: 'no-cache' }) : e.request).then(r => { if (r.ok) e.waitUntil(c.put(key, r.clone())); return r; });
    if (!old) return net;
    if (page) return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 2500, old))]).then(r => r.ok ? r : old);
    e.waitUntil(net.catch(() => { })); return old;
  })());
});
