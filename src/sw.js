// Vite substitutes the production asset list and build version.
const CACHE = 'sob-tracker-__VERSION__';
const FILES = ['/index.html', '/assets/Parchment.jpg', ...__ASSETS__];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(url => new Request(url, { cache: 'reload' })))));
});

// Wait for old tabs to close before removing their chunks.
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('sob-tracker-') && k !== CACHE).map(k => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = request.mode === 'navigate' &&
    ['/', '/dm', '/enemies', '/active-enemies'].includes(url.pathname)
    ? '/index.html' : url.pathname;
  if (!FILES.includes(path)) return;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(path)) || fetch(request)));
});
