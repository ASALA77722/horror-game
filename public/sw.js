/* CINQ — cache hors-ligne de la version web (Safari iPhone / navigateur).
   Stratégie simple "cache d'abord" : après une première visite en ligne,
   le jeu se rouvre sans connexion depuis l'icône écran d'accueil.
   Le multijoueur (WebSocket) n'est jamais mis en cache. */
const CACHE = 'cinq-web-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // La page elle-même, pour le réveil hors-ligne ; le reste est mis
    // en cache au fil des chargements (cache runtime ci-dessous).
    await cache.add(new Request('./', { credentials: 'same-origin' })).catch(() => {});
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone()).catch(() => {});
    return response;
  })());
});
