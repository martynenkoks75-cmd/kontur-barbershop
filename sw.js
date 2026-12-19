const prefix = 'kontur-' + self.registration.scope + '-';
const cacheName = prefix + 'v1';
const resources = [
  "index.html",
  "catalog.html",
  "product.html",
  "cart.html",
  "checkout.html",
  "soon.html",
  "contacts.html",
  "team.html",
  "app.js",
  "style.css",
  "manifest.webmanifest",
  "assets/cut.png",
  "assets/beard.png",
  "assets/clay.png",
  "assets/oil.png",
  "assets/icon-192.png",
  "assets/icon-512.png"
];
const local = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) => cache.addAll(resources.map(local))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(prefix) && key !== cacheName).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const path = url.pathname.slice(scope.pathname.length) || 'index.html';
  if (!resources.includes(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(local(path))) || fetch(request);
  })());
});
