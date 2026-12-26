// Generated into dist/sw.js by scripts/build.mjs. IdleGames and Soccer share this origin (timelessp.github.io), and with it
// Cache Storage: this worker only ever touches caches whose names start with "Klomper-".
const APP_VERSION = '__APP_VERSION__';
const CACHE_NAME = `Klomper-v${APP_VERSION}`;
const PRECACHE_URLS = __PRECACHE_LIST__;
const PRECACHE_URL_SET = new Set(PRECACHE_URLS);

async function precacheAll(cache, urls) {
  const failures = [];
  for (const url of urls) {
    let ok = false, last = null;
    for (let attempt = 0; attempt < 2 && !ok; attempt += 1) {
      try {
        const response = await fetch(url, { cache: 'no-store' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await cache.put(url, response.clone());
        ok = true;
      } catch (error) { last = error; }
    }
    if (!ok) failures.push(`${url}: ${last instanceof Error ? last.message : String(last)}`);
  }
  if (failures.length) {
    console.error('Klomper precache failed:', failures);
    throw new Error(`Precache failed for ${failures.length} URL(s)`);
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => precacheAll(cache, PRECACHE_URLS)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith('Klomper-') && key !== CACHE_NAME).map((key) => caches.delete(key)));
    await self.clients.claim();
    for (const client of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      client.postMessage({ type: 'klomper-sw-version', appVersion: APP_VERSION });
    }
  })());
});

const keep = async (cache, request, response) => {
  if (response && response.ok && (response.type === 'basic' || response.type === 'cors')) await cache.put(request, response.clone());
  return response;
};

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') return;

  // directory URLs mean index.html (/klomper/ -> /klomper/index.html)
  let normalized = request;
  if (url.pathname.endsWith('/')) {
    const indexUrl = new URL(url.href);
    indexUrl.pathname += 'index.html';
    normalized = new Request(indexUrl.href, { method: request.method, headers: request.headers, mode: request.mode === 'navigate' ? 'same-origin' : request.mode, credentials: request.credentials, redirect: request.redirect });
  }
  const preload = request.mode === 'navigate' && event.preloadResponse ? event.preloadResponse.catch(() => null) : null;

  event.respondWith((async () => {
    const path = new URL(normalized.url).pathname;

    const cache = await caches.open(CACHE_NAME);
    /* the precache list is relative to where the app lives (./assets/...), wherever that is (/klomper/ on Pages, / locally) */
    const scope = new URL(self.registration.scope).pathname, key = path.startsWith(scope) ? `./${path.slice(scope.length)}` : `.${path}`;

    // three.js and the letters: big, and fixed for a version, so the cache comes first
    if (PRECACHE_URL_SET.has(key) && (path.includes('/assets/vendor/') || path.includes('/assets/fonts/'))) {
      const hit = await cache.match(normalized, { ignoreSearch: true }) || await cache.match(key, { ignoreSearch: true });
      if (hit) return hit;
      return keep(cache, normalized, await fetch(normalized, { cache: 'no-store' }));
    }

    // pages: the preload or the network, but never wait more than 2 s when there is a copy
    if (request.mode === 'navigate') {
      const early = preload && await preload;
      if (early && early.ok) { cache.put(normalized, early.clone()); return early; }
      const cached = await cache.match(normalized, { ignoreSearch: true });
      const network = fetch(normalized, { cache: 'no-store' }).then((r) => keep(cache, normalized, r)).catch(() => null);
      if (cached) {
        const won = await Promise.race([network, new Promise((resolve) => setTimeout(() => resolve(null), 2000))]);
        return won && won.ok ? won : cached;
      }
      const fresh = await network;
      if (fresh) return fresh;
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
      throw new Error('No cached content available');
    }

    // everything else: network first, the cache when offline
    try {
      return await keep(cache, normalized, await fetch(normalized, { cache: 'no-store' }));
    } catch (error) {
      const cached = await cache.match(normalized, { ignoreSearch: true });
      if (cached) return cached;
      throw error;
    }
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'klomper-skip-waiting') self.skipWaiting();
});
