// Při změně seznamu souborů zvyš číslo verze.
const PREFIX = 'omalovanka-'
const CACHE = PREFIX + 'v1'
const FILES = [
  './jesterka.html',
  './jesterka.webmanifest',
  './jesterka-192.png',
  './jesterka-512.png',
  './jesterka-maskable-512.png',
  './gfx/akvarium.jpeg',
  './gfx/zelva.jpeg',
  './gfx/gekon.jpeg',
  './gfx/pes.jpg',
]
const URLS = FILES.map((f) => new URL(f, self.location).href)

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(URLS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(PREFIX) && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

// Hned odpoví z cache a na pozadí stáhne novější verzi pro příští spuštění.
self.addEventListener('fetch', (event) => {
  const url = event.request.url.split(/[?#]/)[0]
  if (event.request.method !== 'GET' || !URLS.includes(url)) return

  const cache = caches.open(CACHE)
  const cached = cache.then((c) => c.match(url))
  const fresh = fetch(url, { cache: 'no-cache' }).then(async (res) => {
    if (res.ok) await (await cache).put(url, res.clone())
    return res
  })

  event.respondWith(cached.then((hit) => hit || fresh))
  event.waitUntil(fresh.catch(() => {}))
})