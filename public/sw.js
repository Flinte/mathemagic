// Offline-Betrieb fuer die installierte App.
// - Seite selbst (index.html): erst Netz, sonst Zwischenspeicher — so kommt
//   eine neue Version sofort an, und ohne Internet startet trotzdem die alte.
// - Alles andere (Skripte, Kacheln, Schriften): Zwischenspeicher zuerst, im
//   Hintergrund aktualisieren. Die Dateinamen aendern sich bei jeder Version.
const CACHE = 'panda-3b-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

const FONTS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const own = url.origin === self.location.origin;
  if (!own && !FONTS.test(req.url)) return;

  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        cache.put('index', res.clone());
        return res;
      } catch {
        return (await cache.match('index')) || Response.error();
      }
    })());
    return;
  }

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req);
    const fresh = fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  })());
});
