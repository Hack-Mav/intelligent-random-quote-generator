/* eslint-disable */
const APP_CACHE = 'quote-app-v1';
const API_CACHE = 'quote-api-v1';
const MAX_API_CACHE = 50;

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

async function cacheResponse(cacheName, request, response) {
  if (!response || !response.ok) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());

  if (cacheName === API_CACHE) {
    const keys = await cache.keys();
    while (keys.length > MAX_API_CACHE) {
      await cache.delete(keys.shift());
    }
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  // API calls: network first, then cache
  if (url.hostname === 'api.quotable.io' || url.hostname === 'stoic-quotes.com') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          await cacheResponse(API_CACHE, request, response);
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || new Response(JSON.stringify({ error: 'Offline' }), { status: 503 });
        })
    );
    return;
  }

  // HTML navigation: network first with cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          await cacheResponse(APP_CACHE, request, response);
          return response;
        })
        .catch(async () => caches.match(request))
    );
    return;
  }

  // Static assets: cache first
  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;
      const response = await fetch(request);
      await cacheResponse(APP_CACHE, request, response);
      return response;
    })
  );
});
