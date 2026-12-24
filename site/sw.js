const CACHE_NAME = 'valkyr-shell-v5';
const APP_SHELL = ['/', '/manifest.json', '/icons/icon.svg'];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith('valkyr-shell-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const navigation = event.request.mode === 'navigate' && requestUrl.pathname === '/';
  if (!navigation && !/^\/(assets\/|movements\/|training-\d+\.webp$|icons\/|manifest\.json$)/.test(requestUrl.pathname)) return;
  const key = navigation ? '/' : event.request;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch {
      return await cache.match(key) || Response.error();
    }
  })());
});
