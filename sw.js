/* Offline support. Bump VERSION whenever you change app files so phones pick up the update. */
const VERSION = "food-app-v30";
const SHELL = [
  "./", "index.html", "styles.css", "manifest.webmanifest",
  "js/config.js", "js/db.js", "js/mealdb.js", "js/rules.js", "data/foods.js", "js/kcal.js", "js/charts.js", "js/app.js", "data/recipes.js", "data/favorites.js", "data/more-recipes.js", "data/classic-recipes.js", "data/openstove-recipes.js", "data/components.js", "js/notebook.js", "js/builder.js", "js/health.js", "js/report.js", "js/snacks.js", "js/scan.js", "js/find.js", "js/share.js", "js/paste.js", "js/mealtime.js", "js/recipeview.js", "js/lists.js", "js/mascot.js", "js/joy.js", "vendor/zxing.min.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
];

self.addEventListener("install", e => {
  // cache: "reload" = skip the browser's HTTP cache, so a new version never installs old files
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // App files: network first (so updates land), fall back to cache when offline.
  // Food photos: cache first (they rarely change).
  const isImage = url.pathname.includes("/images/");
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    if (isImage) {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    }
    try {
      // "no-cache" = always ask the server if the file changed (cheap: unchanged files come back as 304).
      // GitHub Pages tells browsers to keep files 10 minutes, which otherwise served the old app after an update.
      const fresh = e.request.mode === "navigate" ? new Request(url.href, { cache: "no-cache", credentials: "same-origin" }) : new Request(e.request, { cache: "no-cache" });
      const res = await fetch(fresh);
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    } catch {
      return (await cache.match(e.request)) || (await cache.match("index.html"));
    }
  })());
});
