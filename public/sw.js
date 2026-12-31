/* Service worker de l'ÉPUC Nkoabang : lecture hors connexion des pages déjà visitées. */
const VERSION = 'v4';
const PAGES = `epuc-pages-${VERSION}`;
const FILES = `epuc-files-${VERSION}`;
const OFFLINE = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(FILES)
      .then((cache) => cache.addAll([OFFLINE, '/site/logo.webp']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== PAGES && key !== FILES).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

/** Page fraîche si possible, sinon la dernière copie, sinon la page hors connexion. */
async function openPage(request) {
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) {
      const cache = await caches.open(PAGES);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return (await caches.match(request)) || (await caches.match(OFFLINE)) || Response.error();
  }
}

/** Fichiers dont l'adresse change à chaque version : la copie locale suffit. */
async function openFile(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(FILES);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || /^\/(fr|en)\/(admin|unsubscribe|donate\/[^/]+)(\/|$)/.test(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
  } else if (/^\/(_next\/static|site\/photos|icons)\//.test(url.pathname) || url.pathname === '/site/logo.webp') {
    event.respondWith(openFile(request));
  }
});
