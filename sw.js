// Español peruano – gyakorló: offline gyorsítótár
const V = "sg-v1";
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icons/apple-touch-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/favicon.png",
  "fonts/bsd-800-latin.woff2",
  "fonts/bsd-800-latin-ext.woff2",
  "fonts/is-400-latin.woff2",
  "fonts/is-400-latin-ext.woff2",
  "fonts/is-600-latin.woff2",
  "fonts/is-600-latin-ext.woff2",
  "data/cards.json"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Hálózat először, ha nincs net: a mentett változat
function networkFirst(request, cacheKey) {
  return fetch(request)
    .then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(V).then(c => c.put(cacheKey, copy));
      }
      return res;
    })
    .catch(() => caches.match(cacheKey));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // A kártyák mindig frissen jönnek, ha van net
  if (url.pathname.endsWith("/data/cards.json")) {
    e.respondWith(networkFirst(req, new URL("data/cards.json", self.registration.scope).href));
    return;
  }

  // Az app maga is frissül, ha van net
  if (req.mode === "navigate") {
    e.respondWith(networkFirst(req, new URL("index.html", self.registration.scope).href));
    return;
  }

  // Betűk, ikonok: gyorsítótárból
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(V).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
