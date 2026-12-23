/* global urls, version */
const prefix = "pu-gradebook-";
const name = prefix + version;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(urls)));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname === "/" && request.mode !== "navigate") return;
  if (!urls.includes(url.pathname)) return;
  event.respondWith(caches.open(name).then(async cache =>
    (await cache.match(url.pathname)) || fetch(request)
  ));
});
