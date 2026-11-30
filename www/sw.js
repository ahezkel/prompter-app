// Bump on every release so old caches are dropped.
const CACHE_NAME = 'prompter-v9';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './icon-512.png',
  './vendor/tailwind.css',
  './vendor/fonts/heebo-hebrew-400-normal.woff2',
  './vendor/fonts/heebo-hebrew-600-normal.woff2',
  './vendor/fonts/heebo-hebrew-700-normal.woff2',
  './vendor/fonts/heebo-hebrew-800-normal.woff2',
  './vendor/fonts/heebo-latin-400-normal.woff2',
  './vendor/fonts/heebo-latin-600-normal.woff2',
  './vendor/fonts/heebo-latin-700-normal.woff2',
  './vendor/fonts/heebo-latin-800-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // App page: network first, so updates arrive immediately; cache when offline.
  if (req.mode === 'navigate' || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/')) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Static files (CSS, fonts, AI model): cache first, filled on first use.
  e.respondWith(
    caches.match(req).then((cached) => cached || fetch(req).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(req, copy));
      }
      return res;
    }))
  );
});
