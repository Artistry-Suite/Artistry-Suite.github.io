const CACHE = "artistry-suite-home-v1-2";
const ASSETS = [
  "./", "./index.html", "./style.css", "./app.js", "./config.js",
  "./manifest.webmanifest", "./favicon.ico",
  "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png",
  "./icons/icon-192-maskable.png", "./icons/icon-512-maskable.png",
  "./icons/apple-touch-icon.png", "./icons/hub.svg",
  "./icons/apps/intake.png", "./icons/apps/routes.png",
  "./icons/apps/templates.png", "./icons/apps/estimates.png", "./icons/apps/ar.png",
  "./sounds/click.mp3", "./assets/logo.png"
];
self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("artistry-suite-home-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
      var fetched = fetch(event.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") cache.put(event.request, res.clone());
        return res;
      }).catch(function () { return cached || cache.match("./index.html"); });
      return cached || fetched;
    });
  }));
});
