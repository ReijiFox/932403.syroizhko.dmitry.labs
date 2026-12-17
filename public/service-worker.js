const CACHE_NAME = "eco-activist-v6";

const FILES_TO_CACHE = [
    "/",
    "/about",
    "/style.css",
    "/script.js",
    "/manifest.json",
    "/pictures/avatar.png",
    "/pictures/icon-192.png",
    "/pictures/icon-512.png",
    "/converter",
    "/converter.js"
];

self.addEventListener("install", function(event) {
    event.waitUntil(
        caches.open(CACHE_NAME).then(function(cache) {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

self.addEventListener("activate", function(event) {
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});


self.addEventListener("fetch", function(event) {
    const url = new URL(event.request.url);

    if (url.pathname === "/api/convert") {
        return;
    }

    if (event.request.method !== "GET") {
        return;
    }

    event.respondWith(
        caches.match(event.request).then(function(cachedResponse) {
            if (cachedResponse) {
                return cachedResponse;
            }

            return fetch(event.request);
        })
    );
});

