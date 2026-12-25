// Offline-first Service Worker for Crease & Crown (PWA + Android WebView compatible)
const CACHE_NAME = "crease-crown-v2.1.0";
const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./update.json",
  "./manifest.webmanifest",
  "./launcher/index.html",
  "./launcher/launcher.css",
  "./launcher/launcher.js",
  "./launcher/launcher-config.js",
  "./src/app.js",
  "./src/data.js",
  "./src/state.js",
  "./src/matchEngine.js",
  "./src/events.js",
  "./src/empire.js",
  "./src/empireUI.js",
  "./src/economy.js",
  "./src/countryFlavor.js",
  "./src/activities.js",
  "./src/businessSim.js",
  "./src/legalSim.js",
  "./src/socialSim.js",
  "./src/realismSim.js",
  "./src/mediaDrama.js",
  "./src/modMenu.js",
  "./src/saves.js",
  "./src/audioFx.js",
  "./src/cricketDepth.js",
  "./src/marketsAndSociety.js",
  "./src/dramaAndLaw.js",
  "./src/empireAndWorld.js",
  "./src/alternateCareers.js",
  "./src/indianLifePack.js",
  "./src/indianRoyalty.js",
  "./src/careerDeepDive.js",
  "./src/lifeExperience.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first for update.json so updates are always noticed; cache-first for fast offline game launch
self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  if (url.includes("update.json") || url.includes("status.json")) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" }).catch(() => caches.match(event.request))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.ok && event.request.method === "GET") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
