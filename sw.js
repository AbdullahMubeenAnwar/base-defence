// Keeps the last version that was opened, so the game also starts without a connection.
// The page itself: the newest version, unless the connection is so slow that the kept one is there long before.
// Files with a fingerprint in their name never change, so a kept one is used at once. Other addresses (accounts) are left alone.
const KEPT = 'base-defence', PATIENCE = 3000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const { origin, pathname } = new URL(e.request.url);
  if (e.request.method !== 'GET' || origin !== location.origin) return;
  const kept = caches.open(KEPT).then((cache) => cache.match(e.request, { ignoreSearch: true })).catch(() => undefined);
  const fresh = () => fetch(e.request).then(async (answer) => {
    if (answer.ok) { const copy = answer.clone(); e.waitUntil(caches.open(KEPT).then((cache) => cache.put(e.request, copy)).catch(() => {})); }
    return answer;
  });
  if (/\/(files|pictures)\//.test(pathname)) { e.respondWith(kept.then((found) => found ?? fresh())); return; }
  const newest = fresh();
  e.waitUntil(newest.catch(() => {}));
  const late = new Promise((done) => setTimeout(done, PATIENCE)).then(() => kept).then((found) => found ?? newest);
  e.respondWith(Promise.race([newest, late]).catch(() => kept.then((found) => found ?? newest)));
});
