/**
 * sw.js — Service Worker
 * Caches the app shell for offline use.
 * The shorthand lookup works fully offline.
 * Translation requires internet (calls Hugging Face API).
 */

const CACHE_NAME = "mesaj-v1";

const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/style.css",
  "/shorthand.js",
  "/translate.js",
  "/app.js",
  "/manifest.json"
];

// Install: cache app shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Fetch: serve from cache, fall back to network
self.addEventListener("fetch", (event) => {
  // Don't intercept HuggingFace API calls — always go to network
  if (event.request.url.includes("api-inference.huggingface.co")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request);
    })
  );
});
