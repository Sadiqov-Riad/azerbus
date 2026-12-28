/**
 * Keeps the site usable without a connection, above all the tickets, which are stored in the browser.
 *
 * - Files in /assets/ have a hash of their content in the name, so a copy can never be out of date.
 * - Pages always come from the network. Only when there is none, `shell.html` starts the app, which then
 *   renders the page itself.
 *
 * The build fills in the two constants (scripts/prerender.mjs). A new build therefore makes a new worker, which
 * takes over once all tabs with the old version are closed, and only then removes the old files.
 */
const VERSION = 'development';
const CORE = [];

const CACHE = `azerbus-${VERSION}`;
const SHELL = '/shell';

/** Hosting answers with `Vary: Origin`, and a script is requested with another origin header than its copy was. */
const find = (url) => caches.match(url, { cacheName: CACHE, ignoreVary: true });

async function keep(cache, url) {
  if (await find(url)) return;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  // A copy, because hosting may redirect here from /shell.html, and a redirected response cannot open a page.
  await cache.put(url, new Response(await response.blob(), { headers: response.headers }));
}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all([SHELL, ...CORE].map((url) => keep(cache, url)))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((name) => name.startsWith('azerbus-') && name !== CACHE).map((name) => caches.delete(name)));
      // Otherwise every page would wait for the worker to start before it is requested.
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (!Array.isArray(event.data)) return;
  const files = event.data.filter((url) => typeof url === 'string' && url.startsWith('/assets/'));
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.allSettled(files.map((url) => keep(cache, url)))));
});

async function openPage(event) {
  try {
    return (await event.preloadResponse) ?? (await fetch(event.request));
  } catch (error) {
    const shell = await find(SHELL);
    if (shell) return shell;
    throw error;
  }
}

async function openAsset(request) {
  const cached = await find(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const copy = response.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') event.respondWith(openPage(event));
  else if (url.pathname.startsWith('/assets/')) event.respondWith(openAsset(request));
});
