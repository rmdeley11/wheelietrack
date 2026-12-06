/* Lightweight edition service worker. */
var CACHE = "wheelietrack-iphone5s-v1";
var FILES = ["./", "./index.html", "./manifest.webmanifest", "../icon.svg", "../icon-180.png"];
self.addEventListener("install", function(event) {
  event.waitUntil(caches.open(CACHE).then(function(cache) { return cache.addAll(FILES); }).then(function() { return self.skipWaiting(); }));
});
self.addEventListener("activate", function(event) {
  event.waitUntil(caches.keys().then(function(keys) {
    return Promise.all(keys.map(function(key) { if (key !== CACHE && key.indexOf("wheelietrack-iphone5s-") === 0) return caches.delete(key); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener("fetch", function(event) {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then(function(cached) {
    if (cached) return cached;
    return fetch(event.request).then(function(response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(CACHE).then(function(cache) { cache.put(event.request, copy); });
      }
      return response;
    }).catch(function() { return caches.match("./index.html"); });
  }));
});