const ROOT = new URL('./', self.location.href).href;
const PREFIX = 'gymlog-shell-' + new URL(ROOT).pathname + '-';
const CACHE = PREFIX + 'BUILD_VERSION';
const INDEX = new URL('index.html', ROOT).href;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
const EXERCISES = [
  'leg_press', 'rdl', 'leg_curl', 'leg_ext', 'calf', 'bb_curl', 'oh_db_ext', 'ab_machine',
  'pullup_plain', 'incline_db', 'cable_row', 'dips_plain', 'lat_seated', 'rear_fly',
  'bench', 'tbar', 'latpd', 'ohp'
];
const GIFS = new Set(EXERCISES.map(id => new URL('gif/' + id + '.gif', ROOT).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(path => new Request(new URL(path, ROOT), {cache: 'reload'})));
    // A missing or slow demonstration must not prevent the rest of the update.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      await Promise.allSettled([...GIFS].map(url =>
        cache.add(new Request(url, {cache: 'reload', signal: controller.signal}))
      ));
    } finally {
      clearTimeout(timer);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name === CACHE) continue;
      // GitHub Pages projects share one origin. Check ownership of pre-scope caches.
      const legacy = /^gymlog-shell-[0-9a-f]{40}$/.test(name);
      if (name.startsWith(PREFIX) || (legacy && await caches.match(INDEX, {cacheName: name}))) {
        await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});

async function save(cache, key, response) {
  // Quota failures must not turn successful online requests into errors.
  try { await cache.put(key, response.clone()); } catch {}
  return response;
}

async function documentResponse(request) {
  const cache = await caches.open(CACHE);
  let response;
  try {
    response = await fetch(request, {cache: 'no-store'});
    if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
      return save(cache, INDEX, response);
    }
  } catch {}
  return (await cache.match(INDEX)) || response || Response.error();
}

async function assetResponse(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  // Also repairs individual GIFs missed during installation.
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') return save(cache, request, response);
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const path = url.origin + url.pathname;
  if (path === ROOT || path === INDEX) {
    event.respondWith(documentResponse(request));
  } else if (url.href.startsWith(ROOT) || ['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) {
    event.respondWith(assetResponse(request));
  }
});
