// Increment this version whenever a precached resource changes.
const cacheName = 'zigui-app-pack-details-20261209-1';
const resources = [
  "assets/season-gifts/0-detail.webp",
  "assets/season-gifts/1-detail.webp",
  "assets/season-gifts/2-detail.webp",
  "assets/season-gifts/3-detail.webp",

  "studio-atlas/work-format-previews.png",
  "studio-atlas/creative-workflow.css",
  "studio-atlas/creative-workflow.js",
  "edge-back.js",
  "knowledge-chat.css",
  "citrus-heroes.css",
  "assets/citrus-art-heroes-v1.png",
  "assets/gift-hd/0-4k.webp",
  "assets/gift-hd/0-assembly.webp",
  "assets/gift-hd/0-bag.webp",
  "assets/gift-hd/0-boxes.webp",
  "assets/gift-hd/0-views.webp",
  "assets/gift-hd/1-4k.webp",
  "assets/gift-hd/1-assembly.webp",
  "assets/gift-hd/1-bag.webp",
  "assets/gift-hd/1-boxes.webp",
  "assets/gift-hd/1-views.webp",
  "assets/gift-hd/2-4k.webp",
  "assets/gift-hd/2-assembly.webp",
  "assets/gift-hd/2-bag.webp",
  "assets/gift-hd/2-boxes.webp",
  "assets/gift-hd/2-views.webp",
  "assets/gift-hd/3-4k.webp",
  "assets/gift-hd/3-assembly.webp",
  "assets/gift-hd/3-bag.webp",
  "assets/gift-hd/3-boxes.webp",
  "assets/gift-hd/3-views.webp",

  "./",
  "gift-card.css",
  "variety-profile.css",
  "assets/spring-icon.webp",
  "assets/summer-icon.webp",
  "assets/autumn-icon.webp",
  "assets/winter-icon.webp",

  "season-layers.app.js?v=citrus-art-1",
  "app.js",
  "studio-atlas/4.webp",
  "studio-atlas/atlas-orange.webp",
  "studio-atlas/index.html",
  "studio-atlas/index.html?v=citrus-art-1",
  "studio-atlas/image-config.js",
  "studio-atlas/image-generation.js",
  "studio-atlas/misty-orchard-atlas.webp",
  "studio-atlas/orchard-motion-source.webp",

  "zigui-demo-parent.js",
  "zigui-widget.html?embed=selection",
  "zigui-widget.html?embed=growth",
  "zigui-widget.html?embed=terrain",
  "assets/zigui-gorge-aerial-2024.webp",
  "assets/orange-shopping-accent.webp",
  "assets/autumn-jiuyuehong-v2.jpg",
  "assets/crate.jpg",
  "assets/farmers.webp",
  "assets/four-seasons-orchard.webp",
  "assets/gorge.webp",
  "assets/harvest-photo.jpg",
  "assets/orchard-art-refined.webp",
  "assets/picking-sample.webp",
  "assets/juice-photo.jpg",
  "assets/juice.jpg",
  "assets/market-photo.jpg",
  "assets/orange.webp",
  "assets/orchard-photo.jpg",
  "assets/orchard.webp",
  "assets/origin-flow/流程-分选.webp",
  "assets/origin-flow/流程-外运.webp",
  "assets/origin-flow/流程-挂果.webp",
  "assets/origin-flow/流程-采摘.webp",
  "assets/origin-flow/逐村-0-0.webp",
  "assets/origin-flow/逐村-0-1.webp",
  "assets/origin-flow/逐村-0-2.webp",
  "assets/origin-flow/逐村-1-0.webp",
  "assets/origin-flow/逐村-1-1.webp",
  "assets/origin-flow/逐村-1-2.webp",
  "assets/origin-flow/逐村-2-0.webp",
  "assets/origin-flow/逐村-2-1.webp",
  "assets/origin-flow/逐村-2-2.webp",
  "assets/origin-flow/逐村-3-0.webp",
  "assets/origin-flow/逐村-3-1.webp",
  "assets/origin-flow/逐村-3-2.webp",
  "assets/poster.jpg",
  "assets/spring-lunwan-v2.jpg",
  "assets/studio-drink.jpg",
  "assets/summer-minai-v2.jpg",
  "assets/summer.jpg",
  "assets/table-photo.jpg",
  "assets/table.jpg",
  "assets/visit-qr.png",
  "assets/winter-newhall-cut-v2.jpg",
  "assets/xiling-photo.jpg",
  "autumn/autumn.html",
  "autumn/index.html",
  "autumn/qr.png",
  "autumn/style.css",
  "climate-2020-2025.json",
  "climate-2024.json",
  "climate-dashboard.js?v=phenology-playback-1",
  "climate-detail-data.js?v=1",
  "features.js?v=industry-visual-2",
  "index.html",
  "knowledge-guide.js?v=knowledge-orchard-1",
  "knowledge-config.js?v=bailian-1",
  "offline-worker.js",
  "origin-guide.html",
  "origin-guide.html?v=origin-warm-1",
  "map-config.js",
  "origin-map.js",
  "origin-map.css",
  "origin-offline.html",
  "photo-credits.html",
  "season-ring.js?v=gift-lining-1",
  "spring/index.html",
  "spring/qr.png",
  "spring/spring.html",
  "season-layers.style.css?v=gift-restore-art-1",
  "style.css",
  "summer/index.html",
  "summer/qr.png",
  "summer/summer.html",
  "variety-compare.js?v=2",
  "vendor/leaflet/leaflet.css",
  "vendor/leaflet/leaflet.js",
  "winter/index.html",
  "winter/qr.png",
  "winter/winter.html"
];
self.addEventListener('install', event => {
  // Activate only when every resource is available; keep the previous cache on failure.
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(resources.map(path => new Request(path, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key =>
    /^(zigui-origin-|zigui-app-|zigui-orange-wheel-)/.test(key) && key !== cacheName
  ).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request, {ignoreSearch: false});
    if (request.mode === 'navigate') {
      try {
        const fresh = await fetch(request, {cache: 'no-store'});
        if (fresh.ok || !cached) return fresh;
      } catch (error) {
        if (!cached) throw error;
      }
      return cached;
    }
    // Serve one complete cached version, including HTML and versioned script URLs.
    if (cached) return cached;
    return fetch(request);
  })());
});
