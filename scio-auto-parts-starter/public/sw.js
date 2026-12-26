
const CACHE = "scio-auto-parts-demo-v3";

const OLD_CACHE_PREFIX = "scio-auto-parts-demo-";

const FILES = [
  "/",
  "/index.html",
  "/styles.css",
  "/app.js",
  "/manifest.webmanifest",
  "/shop.html",
  "/shop.css",
  "/shop.js"
];

// Install the new version and prepare offline files.
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await Promise.all(
        FILES.map(async file => {
          try {
            const response = await fetch(file, {
              cache: "reload"
            });

            if (response.ok) {
              await cache.put(file, response);
            }
          } catch (error) {
            console.log("Could not cache:", file);
          }
        })
      );
    })
  );

  self.skipWaiting();
});

// Activate the new version and remove old Scio caches.
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key =>
            key.startsWith(OLD_CACHE_PREFIX) &&
            key !== CACHE
          )
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Retrieve fresh files first, use cached files if offline.
self.addEventListener("fetch", event => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  // Always try the newest page first.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache =>
              cache.put(request, copy)
            );
          }
          return response;
        })
        .catch(async () => {
          return (
            await caches.match(request) ||
            await caches.match("/index.html")
          );
        })
    );
    return;
  }

  // Network-first for CSS, JavaScript and other static files.
  const isStatic =
    /\.(css|js|webmanifest|png|jpg|jpeg|svg|ico|woff2?)$/i
      .test(url.pathname);

  if (!isStatic) return;

  event.respondWith(
    fetch(request, { cache: "no-cache" })
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache =>
            cache.put(request, copy)
          );
        }
        return response;
      })
      .catch(async () => {
        return (
          await caches.match(request) ||
          Response.error()
        );
      })
  );
});
