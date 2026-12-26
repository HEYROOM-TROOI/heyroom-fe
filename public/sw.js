// HeyRoom service worker. One job: when a page cannot be loaded because the phone is offline, show
// /offline.html instead of the browser's error page. Pages and API answers are never stored: they hold bills,
// contracts and ID data that must not outlive a sign-out or be shown out of date.
// Push notifications have their own worker (/OneSignalSDKWorker.js, scope /push/onesignal/).
const CACHE = "heyroom-offline-v1"; // Raise the number when one of the files below changes.
const FILES = ["/offline.html", "/pwa/rumi-offline.webp"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("heyroom-offline-") && key !== CACHE) await caches.delete(key);
      }
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          return (await event.preloadResponse) || (await fetch(request));
        } catch {
          return (await caches.match("/offline.html")) || Response.error();
        }
      })(),
    );
  } else if (new URL(request.url).pathname === FILES[1]) {
    event.respondWith(caches.match(FILES[1]).then((hit) => hit || fetch(request)));
  }
});
