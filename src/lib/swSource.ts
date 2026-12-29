/**
 * swSource.ts — generador pur del codi del Service Worker de FARMA-SIM.
 *
 * L'usa `farmaSimServiceWorker()` (vite.config.ts) en acabar el build. El
 * precache i el fallback de navegació fan servir `'/'` (mai el fitxer
 * `index.html`): Cloudflare Pages redirigeix `/index.html` cap a `/`, i una
 * resposta redirigida en una navegació offline provoca ERR_FAILED al navegador.
 * Per això, si una resposta cachejada arriba amb `redirected === true`, es
 * reconstrueix amb `new Response(...)` abans de retornar-la.
 *
 * Estratègies:
 * - Navegació SPA: network-first amb fallback a la còpia cachejada de `'/'`.
 * - `/assets/*` i fitxers `.csv` (p. ex. el Nomenclàtor): cache-first.
 * - Resta (manifest, icones…): cache-first amb xarxa de reserva.
 */

export interface ServiceWorkerSourceOptions {
  /** Prefix de les cachés (p. ex. `farma-sim-`). */
  cachePrefix: string;
  /** Hash SHA-256 truncat (12 hex) que identifica la versió del build. */
  version: string;
  /** Llista d'URLs precachejades (ha d'incloure `'/'` i no el fitxer index.html). */
  precache: readonly string[];
}

export function buildServiceWorkerSource({
  cachePrefix,
  version,
  precache,
}: ServiceWorkerSourceOptions): string {
  return `/* FARMA-SIM · Service Worker generat pel build (v${version}) — no editar a mà */
const VERSION = '${version}';
const CACHE_NAME = '${cachePrefix}' + VERSION;
const PRECACHE_URLS = ${JSON.stringify(precache, null, 2)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('${cachePrefix}') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function isCacheFirst(url) {
  return url.pathname.startsWith('/assets/') || url.pathname.endsWith('.csv');
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response && response.status === 200) {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((c) => c.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navegació SPA: network-first amb fallback a la còpia local de '/'.
  // (Mai el fitxer index.html: Cloudflare el redirigeix a '/' i el navegador
  // rebutja respostes redirigides en navegacions offline.)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const hit = await caches.match('/');
        if (!hit) {
          return new Response(
            '<!doctype html><meta charset="utf-8"><title>FARMA-SIM</title><p>Sense connexió i sense còpia local disponible.</p>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
        if (hit.redirected === true) {
          return new Response(hit.body, {
            status: hit.status,
            statusText: hit.statusText,
            headers: hit.headers,
          });
        }
        return hit;
      })
    );
    return;
  }

  // Actius amb hash de /assets/* i .csv: cache-first
  if (isCacheFirst(url)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  // Resta (manifest, icones, etc.): cache-first amb xarxa de reserva
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request)));
});
`;
}
