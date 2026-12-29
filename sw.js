// Keeps the whole app on the phone. Saved files always win over the network.
importScripts('sw-files.js');

const PREFIX = 'offline-sudoku-';
const CACHE = PREFIX + self.APP_VERSION;

self.addEventListener('install', (event) => {
  // addAll keeps all files or none. "reload" skips the browser cache, which could hold old files.
  event.waitUntil(caches.open(CACHE).then((cache) =>
    cache.addAll(self.APP_FILES.map((file) => new Request(file, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// A new version waits until the page asks for it at start-up, so it never changes a running game.
self.addEventListener('message', (event) => {
  if (event.data === 'use-new-version') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  const isApp = request.mode === 'navigate' && [scope, `${scope}index.html`].includes(url.pathname);
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(isApp ? 'index.html' : request, { ignoreSearch: true });
    return saved ?? fetch(request);
  })());
});
