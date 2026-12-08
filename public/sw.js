// Service worker: lets the installed app open offline.
// Network first, so a new deploy shows up as soon as the phone is online;
// the cached copy is used only when the network fails. Pages are checked with
// the server rather than taken from the browser's HTTP cache, so Reload after
// an update notice (src/useUpdateCheck.js) gets the new version.
const CACHE = 'bookend-system'
const FILES = [
  './',
  './bookend-system.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
]

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)))
  self.skipWaiting()
})

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  event.respondWith(
    fetch(request.mode === 'navigate' ? new Request(request.url, { cache: 'no-cache' }) : request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(CACHE).then(cache => cache.put(request, copy))
        }
        return response
      })
      .catch(() => caches.match(request, { ignoreSearch: true })),
  )
})
