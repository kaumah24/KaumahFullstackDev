// Kaumah Portfolio — Service Worker
// Stale-while-revalidate for HTML; cache-first for static assets.

const CACHE_NAME = 'kaumah-portfolio-v2';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/css/main.css',
  '/assets/js/main.js',
  '/assets/js/terminal.js',
  '/assets/vendor/bootstrap/css/bootstrap.min.css',
  '/assets/vendor/bootstrap/js/bootstrap.bundle.min.js',
  '/assets/vendor/aos/aos.css',
  '/assets/vendor/aos/aos.js',
  '/assets/vendor/bootstrap-icons/bootstrap-icons.min.css',
  '/assets/vendor/glightbox/css/glightbox.min.css',
  '/assets/vendor/swiper/swiper-bundle.min.css',
  '/assets/vendor/typed.js/typed.umd.js',
  '/assets/vendor/purecounter/purecounter_vanilla.js',
  '/assets/vendor/imagesloaded/imagesloaded.pkgd.min.js',
  '/assets/vendor/isotope-layout/isotope.pkgd.min.js',
  '/assets/vendor/waypoints/noframework.waypoints.js',
  '/assets/img/favicon.svg',
  '/assets/img/image3.jpeg'
];

const IMAGE_CACHE = 'kaumah-images-v1';
const FONT_CACHE = 'kaumah-fonts-v1';

// Install — cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate — clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => ![CACHE_NAME, IMAGE_CACHE, FONT_CACHE].includes(key))
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch — stale-while-revalidate for HTML, cache-first for static assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip cross-origin requests (except fonts)
  if (url.origin !== location.origin && !url.hostname.includes('fonts.gstatic.com')) return;

  // HTML pages — stale-while-revalidate
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(staleWhileRevalidate(request, CACHE_NAME));
    return;
  }

  // Fonts — cache-first with long TTL
  if (request.destination === 'font' || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(cacheFirst(request, FONT_CACHE, 31536000000)); // 1 year
    return;
  }

  // Images — cache-first with dedicated cache
  if (request.destination === 'image') {
    event.respondWith(cacheFirst(request, IMAGE_CACHE, 2592000000)); // 30 days
    return;
  }

  // CSS/JS — cache-first
  if (request.destination === 'style' || request.destination === 'script') {
    event.respondWith(cacheFirst(request, CACHE_NAME));
    return;
  }

  // Default: network-first for API, cache-first for others
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});

// Stale-while-revalidate: serve cached immediately, update in background
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  const fetchPromise = fetch(request).then((networkResponse) => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  }).catch(() => cached);

  return cached || fetchPromise;
}

// Cache-first with max-age check
async function cacheFirst(request, cacheName, maxAge = 0) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);

  if (cached) {
    // Check age if maxAge specified
    if (maxAge > 0) {
      const cachedDate = new Date(cached.headers.get('date') || 0);
      const age = Date.now() - cachedDate.getTime();
      if (age < maxAge) {
        return cached;
      }
    } else {
      return cached;
    }
  }

  try {
    const networkResponse = await fetch(request);
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone());
    }
    return networkResponse;
  } catch {
    return cached || new Response('Offline', { status: 503 });
  }
}