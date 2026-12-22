const CACHE = 'smj-v19'
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
  'qr.png',
]
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
// Odpoví z mezipaměti a na pozadí stáhne novější verzi
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const hit = await c.match(e.request, { ignoreSearch: true })
      const net = fetch(e.request).then((r) => {
        if (r.ok) c.put(e.request, r.clone())
        return r
      })
      if (hit) {
        e.waitUntil(net.catch(() => {}))
        return hit
      }
      return net
    }),
  )
})
