/* Astro-Ma Service Worker — Safe Offline App Shell & Runtime Poster Cache
 * - Never precaches large posters or MP4 videos during install.
 * - Uses NetworkFirst for HTML navigations so republishing always loads fresh chunks.
 * - Uses CacheFirst/StaleWhileRevalidate for /assets/aistudio/* posters and /api/nasa/image-proxy.
 */
const SHELL_CACHE = 'astroma-shell-v4';
const ASSETS_CACHE = 'astroma-assets-v4';
const POSTERS_CACHE = 'astroma-posters-v3';
const API_CACHE = 'astroma-api-v2';

const PRECACHE_URLS = [
  '/',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/assets/milky-way-logo.png',
];

function isImageResponse(response) {
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  return ct.startsWith('image/');
}

function isHtmlResponse(response) {
  const ct = (response.headers.get('content-type') || '').toLowerCase();
  return ct.includes('text/html');
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const allowedCaches = new Set([SHELL_CACHE, ASSETS_CACHE, POSTERS_CACHE, API_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !allowedCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // Never intercept Range requests or streaming media
  if (request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Skip large videos entirely
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(url.pathname)) return;

  // Skip WebSocket / HMR endpoints
  if (url.pathname.startsWith('/ws') || url.pathname.includes('__vite')) return;

  const isSameOrigin = url.origin === self.location.origin;

  // 1. HTML Navigation: NetworkFirst with cache: 'no-store' so republish always loads fresh HTML & chunk hashes
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(new Request(request.url, { cache: 'no-store', credentials: 'same-origin' }))
        .then((response) => {
          if (response && response.ok && isHtmlResponse(response)) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/', copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match('/');
          return (
            cached ||
            new Response('Astro-Ma est actuellement hors-ligne.', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  // 2. Infographic Posters & NASA Image Proxy: NetworkFirst with validated image cache fallback
  // Ensures republished image updates appear immediately while staying viewable offline,
  // and prevents caching HTML error/SPA fallbacks as broken images.
  if (
    isSameOrigin &&
    (url.pathname.startsWith('/assets/aistudio/') ||
      url.pathname.startsWith('/api/nasa/image-proxy'))
  ) {
    event.respondWith(
      caches.open(POSTERS_CACHE).then(async (cache) => {
        try {
          const response = await fetch(request);
          if (response && response.ok && isImageResponse(response)) {
            cache.put(request, response.clone()).catch(() => {});
            return response;
          }
          const cached = await cache.match(request);
          if (cached && isImageResponse(cached)) return cached;
          return response;
        } catch {
          const cached = await cache.match(request);
          if (cached && isImageResponse(cached)) return cached;
          if (cached) cache.delete(request).catch(() => {});
          return new Response('', { status: 504 });
        }
      })
    );
    return;
  }

  // 3. Same-origin API JSON (GET only): NetworkFirst with cached fallback
  if (isSameOrigin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && !isHtmlResponse(response)) {
            const copy = response.clone();
            caches.open(API_CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return (
            cached ||
            new Response(JSON.stringify({ offline: true }), {
              status: 503,
              headers: { 'Content-Type': 'application/json; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  // 4. Same-origin hashed JS/CSS & icons: StaleWhileRevalidate (never caches HTML fallbacks)
  if (isSameOrigin) {
    if (
      /\.(js|css|png|jpg|jpeg|webp|svg|ico|woff2?|vtt|webmanifest)(\?|$)/i.test(
        url.pathname
      )
    ) {
      const isHashedBundle = /\/assets\/.+-[A-Za-z0-9_-]{6,}\.(js|css)$/.test(url.pathname);
      event.respondWith(
        caches.open(ASSETS_CACHE).then(async (cache) => {
          const cached = await cache.match(request);
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.ok && !isHtmlResponse(response)) {
                cache.put(request, response.clone()).catch(() => {});
              }
              return response;
            })
            .catch(() => cached);

          if (isHashedBundle && cached && !isHtmlResponse(cached)) {
            return cached;
          }
          return (await networkFetch) || (cached && !isHtmlResponse(cached) ? cached : new Response('', { status: 504 }));
        })
      );
    }
    return;
  }

  // 5. Google Fonts & Font Awesome CDN: StaleWhileRevalidate
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com' ||
    url.hostname === 'cdnjs.cloudflare.com'
  ) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && (response.ok || response.type === 'opaque')) {
              cache.put(request, response.clone()).catch(() => {});
            }
            return response;
          })
          .catch(() => cached);
        return cached || (await networkPromise) || new Response('', { status: 504 });
      })
    );
  }
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
