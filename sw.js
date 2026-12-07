/* Nuwairat service worker.
   Rule: online means fresh. Every same-origin request goes to the network first and the
   cache is only a fallback, so a new deploy is picked up on the next page load.
   Every fetch revalidates with the server (cache: 'no-cache'), so a deploy is never masked
   by the browser's HTTP cache either. Bump VERSION on every deploy that needs the old cache dropped. */
const VERSION = 'nw-v3-2026-12-07';
const CACHE = VERSION;
const OFFLINE = 'offline.html';
const PRECACHE = [OFFLINE, 'index.html', 'welcome/', 'stories/', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(PRECACHE.map((u) =>
      c.add(new Request(u, { cache: 'reload' })).catch(() => {})
    ));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;              /* Supabase, CDNs, PeerJS: never touched */
  if (req.headers.get('range')) return;                          /* range/media requests: straight to network */
  if (/\.(mp4|webm|ogv|mp3|wav|m4a|ogg)$/i.test(url.pathname)) return;  /* episode videos: never cached */

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      try {
        const fresh = await fetch(req, { cache: 'no-cache' });
        if (fresh && fresh.ok) {
          const c = await caches.open(CACHE);
          c.put(req, fresh.clone());
        }
        return fresh;
      } catch (err) {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        const off = await caches.match(OFFLINE);
        if (off) return off;
        return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  e.respondWith((async () => {
    try {
      const fresh = await fetch(req, { cache: 'no-cache' });
      if (fresh && fresh.ok && fresh.type === 'basic') {
        const c = await caches.open(CACHE);
        c.put(req, fresh.clone());
      }
      return fresh;
    } catch (err) {
      const cached = await caches.match(req);
      if (cached) return cached;
      throw err;
    }
  })());
});
