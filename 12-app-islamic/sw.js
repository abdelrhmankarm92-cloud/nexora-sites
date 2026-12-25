/* مواقيت — service worker: كل الملفات محلية، والتطبيق يعمل بدون إنترنت بعد أول فتحة. */
const CACHE = 'mawaqit-v1.0.0';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './fonts.css',
  './prayer.js',
  './adhkar.js',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './fonts/ibm-plex-sans-arabic-400-arabic.woff2',
  './fonts/ibm-plex-sans-arabic-400-latin.woff2',
  './fonts/ibm-plex-sans-arabic-500-arabic.woff2',
  './fonts/ibm-plex-sans-arabic-500-latin.woff2',
  './fonts/ibm-plex-sans-arabic-600-arabic.woff2',
  './fonts/ibm-plex-sans-arabic-600-latin.woff2',
  './fonts/ibm-plex-sans-arabic-700-arabic.woff2',
  './fonts/ibm-plex-sans-arabic-700-latin.woff2',
  './fonts/space-grotesk-500-latin.woff2',
  './fonts/space-grotesk-700-latin.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* صفحات: الشبكة أولًا ثم النسخة المحفوظة، وباقي الملفات: المحفوظ أولًا */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
