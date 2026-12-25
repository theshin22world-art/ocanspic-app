/* OCansPic PWA Service Worker : network-first no-store for HTML documents, cache fallback offline */
const VER = 'ocan-v146';
const SHELL = ['/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/media/odari-lounge-poster.webp?v=179'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then(async (c) => {
    await c.addAll(SHELL);
    try { const r = await fetch(new Request('/', { cache: 'no-store' })); if (r && r.ok) await c.put('/', r); } catch (err) {}
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.headers.has('range') || /\.(webm|mp4)$/i.test(u.pathname)) return;
  if (u.pathname === '/' || u.pathname === '/index.html') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => { const cp = r.clone(); caches.open(VER).then((c) => c.put('/', cp)); return r; }).catch(() => caches.match('/')));
    return;
  }
  if (e.request.mode === 'navigate' || u.pathname.endsWith('.html')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).then((r) => { const cp = r.clone(); caches.open(VER).then((c) => c.put(e.request, cp)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { const cp = r.clone(); caches.open(VER).then((c) => c.put(e.request, cp)); return r; })));
});
self.addEventListener('push', (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || '오캔스픽', {
    body: d.body || '', icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: d.tag || 'ocan-daily', renotify: true, data: { url: d.url || '/?src=twa' }
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/?src=twa';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ws) => { for (const w of ws) { if ('focus' in w) { w.navigate && w.navigate(url); return w.focus(); } } return clients.openWindow(url); }));
});
