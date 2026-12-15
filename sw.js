// Service worker: primero busca la versión nueva en internet (así la app se actualiza sola)
// y si no hay señal usa la copia guardada.
const CACHE = "extras-v18";
const BASE = ["./", "index.html", "config.js", "manifest.json", "icon.svg", "s1.css", "s2.css", "s3.css", "a1.js", "a2.js", "a3.js", "a4.js", "a5.js", "a6.js", "a7.js", "a8.js", "a9.js"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Firebase y fuentes van directo
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
