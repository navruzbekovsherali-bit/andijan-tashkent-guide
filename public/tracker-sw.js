const C = 'rasxody-v1';
const HOME = '/tracker';
const CORE = [HOME, '/tracker/manifest.webmanifest', '/tracker/icon-180.png', '/tracker/icon-192.png', '/tracker/icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(C).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          if (r.ok && !r.redirected) {
            const cp = r.clone();
            caches.open(C).then((c) => c.put(HOME, cp));
          }
          return r;
        })
        .catch(() => caches.match(HOME))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request).then((r) => {
          if (r.ok || r.type === 'opaque') {
            const cp = r.clone();
            caches.open(C).then((c) => c.put(e.request, cp));
          }
          return r;
        })
    )
  );
});
