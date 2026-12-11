const CACHE_NAME = 'fans-del-padel-shell-v3';
const APP_SHELL = [
  './',
  './index.html',
  './app.js',
  './app.js?v=20261211-interaccion-anonima-1',
  './firebase-config.js',
  './manifest.webmanifest',
  './logo-fans-del-padel.webp',
  './logo-padel-cordoba-oficial.jpeg',
  './pwa-icon-192.png',
  './pwa-icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('fans-del-padel-shell-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // HTML: prefer the live version; use the cached shell only if the network is unavailable.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then(response => {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put('./index.html', copy));
      return response;
    }).catch(() => caches.match('./index.html')));
    return;
  }

  // Same-origin app files: cache first, then update from the network.
  event.respondWith(caches.match(request).then(cached => {
    const update = fetch(request).then(response => {
      if (response && response.ok) caches.open(CACHE_NAME).then(cache => cache.put(request, response.clone()));
      return response;
    });
    return cached || update;
  }));
});
