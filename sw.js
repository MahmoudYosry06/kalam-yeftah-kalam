const CACHE_NAME = 'kalam-yeftah-kalam-v2';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './data/index.js',
  './data/intro.js',
  './data/cat1_nad7ak.js',
  './data/cat2_nekteshef.js',
  './data/cat3_7ekayatna.js',
  './data/cat4_ne7lam.js',
  './data/cat5_ne2arrab.js',
  './data/cat6_mohem.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
