const CACHE = "artistry-suite-home-v1-13";

/* This worker is registered with scope "/", so it can be the org-root PWA.
 * It must not intercept or cache the other apps, which have their own
 * service workers under these prefixes. */
const SIBLING_PREFIXES = [
  "/artistry-launchpad",
  "/artistry-route",
  "/artistry-templates",
  "/artistry-estimates",
  "/artistry-site-plan",
  "/artistry-cam"
];

const ASSETS = [
  "/", "/index.html", "/style.css", "/app.js", "/config.js",
  "/manifest.webmanifest", "/favicon.ico",
  "/icons/favicon-32.png", "/icons/icon-192.png", "/icons/icon-512.png",
  "/icons/icon-192-maskable.png", "/icons/icon-512-maskable.png",
  "/icons/apple-touch-icon.png", "/icons/hub.svg",
  "/icons/apps/intake.png", "/icons/apps/routes.png",
  "/icons/apps/templates.png", "/icons/apps/estimates.png", "/icons/apps/ar.png",
  "/sounds/click.mp3", "/assets/logo.png", "/assets/logo-header.png"
];

function pathnameOf(requestOrUrl) {
  try {
    return new URL(requestOrUrl, self.location.origin).pathname;
  } catch (e) {
    return "";
  }
}

function isSiblingApp(pathname) {
  for (var i = 0; i < SIBLING_PREFIXES.length; i++) {
    var p = SIBLING_PREFIXES[i];
    if (pathname === p || pathname.indexOf(p + "/") === 0) return true;
  }
  return false;
}

function isLauncherPath(pathname) {
  if (pathname === "/" || pathname === "/index.html") return true;
  if (pathname === "/sw.js") return false;
  var prefixes = ["/icons/", "/sounds/", "/assets/"];
  for (var i = 0; i < prefixes.length; i++) {
    if (pathname.indexOf(prefixes[i]) === 0) return true;
  }
  var exact = {
    "/style.css": 1, "/app.js": 1, "/config.js": 1,
    "/manifest.webmanifest": 1, "/favicon.ico": 1, "/robots.txt": 1
  };
  return !!exact[pathname];
}

self.addEventListener("install", function (event) {
  event.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("artistry-suite-home-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function isNavigationOrHtml(request, pathname) {
  if (request.mode === "navigate") return true;
  if (request.destination === "document") return true;
  if (pathname === "/" || pathname === "/index.html") return true;
  var accept = request.headers.get("Accept") || request.headers.get("accept") || "";
  return accept.indexOf("text/html") !== -1;
}

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (isSiblingApp(url.pathname)) return;
  if (!isLauncherPath(url.pathname)) return;

  if (isNavigationOrHtml(event.request, url.pathname)) {
    event.respondWith(fetch(event.request).then(function (res) {
      if (res && res.status === 200 && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(event.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.open(CACHE).then(function (cache) {
        return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
          return cached || cache.match("/index.html") || cache.match("/");
        });
      });
    }));
    return;
  }

  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(event.request, { ignoreSearch: true }).then(function (cached) {
      var fetched = fetch(event.request).then(function (res) {
        if (res && res.status === 200 && res.type === "basic") cache.put(event.request, res.clone());
        return res;
      }).catch(function () { return cached || cache.match("/index.html") || cache.match("/"); });
      return cached || fetched;
    });
  }));
});
