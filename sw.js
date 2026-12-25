// Keeps the last version that was opened, so the game also starts without a connection.
// With a connection the newest version is always used. Requests to other addresses (accounts) are left alone.
const KEPT = 'base-defence';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(KEPT);
    try {
      const fresh = await fetch(e.request);
      if (fresh.ok) e.waitUntil(cache.put(e.request, fresh.clone()).catch(() => {}));
      return fresh;
    } catch (offline) {
      const kept = await cache.match(e.request, { ignoreSearch: true });
      if (kept) return kept;
      throw offline;
    }
  })());
});
