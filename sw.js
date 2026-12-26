const CACHE_PREFIX = 'alangulam-connect-';
const CACHE_NAME = CACHE_PREFIX + 'v42';
const APP_SCOPE = new URL(self.registration.scope);
const START_URL = APP_SCOPE.href;
const APP_FILES = [
  START_URL,
  new URL('manifest.json', APP_SCOPE).href,
  new URL('install.js', APP_SCOPE).href,
  new URL('icon-192.webp', APP_SCOPE).href,
  new URL('icon-512.webp', APP_SCOPE).href
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const requests = APP_FILES.map((url) => new Request(url, { cache: 'reload' }));
    await cache.addAll(requests);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(START_URL)) return;

  const url = new URL(request.url);
  const isStartPage = request.mode === 'navigate' &&
    (url.pathname === APP_SCOPE.pathname || url.pathname === APP_SCOPE.pathname + 'index.html');
  const cacheKey = isStartPage ? START_URL : request.url;
  if (!APP_FILES.includes(cacheKey)) return;

  event.respondWith((async () => {
    try {
      return await fetch(request);
    } catch {
      const cache = await caches.open(CACHE_NAME);
      return (await cache.match(cacheKey)) || Response.error();
    }
  })());
});
