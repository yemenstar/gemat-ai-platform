// Shows a contact page when a navigation fails offline. Pages, API replies and orders are never cached.
const CACHE = "gemat-offline-v1";
const FILES = ["/offline.html", "/gemat-logo.webp"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("gemat-offline") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.mode === "navigate") e.respondWith(fetch(e.request).catch(() => caches.match("/offline.html")));
  else if (new URL(e.request.url).pathname === "/gemat-logo.webp") e.respondWith(fetch(e.request).catch(() => caches.match("/gemat-logo.webp")));
});
