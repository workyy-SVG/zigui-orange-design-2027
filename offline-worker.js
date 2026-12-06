const cacheName = "zigui-origin-v4";
const resources = ["knowledge-guide.js?v=1", "./", "index.html", "origin-guide.html?v=origin-offline-3", "origin-offline.html", "style.css?v=knowledge-1", "vendor/leaflet/leaflet.css", "variety-compare.js?v=2", "season-ring.js?v=1", "app.js?v=knowledge-1", "vendor/leaflet/leaflet.js", "features.js?v=knowledge-1", "climate-detail-data.js?v=1", "climate-dashboard.js?v=2", "assets/origin-flow/%E9%80%90%E6%9D%91-0-0.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-0-1.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-0-2.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-1-0.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-1-1.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-1-2.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-2-0.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-2-1.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-2-2.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-3-0.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-3-1.webp", "assets/origin-flow/%E9%80%90%E6%9D%91-3-2.webp"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(resources)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("zigui-origin-") && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).catch(async error => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(request) || (request.mode === "navigate" && await cache.match(request, {ignoreSearch:true}));
    if (response) return response;
    throw error;
  }));
});
