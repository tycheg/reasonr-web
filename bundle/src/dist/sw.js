// The service worker of the built-in bundle (plan 0033, §2): it caches the
// app shell so an installed app opens without the network. Data never
// comes from the cache: the app API and the public API go to the network.
const shell = "reasonr-shell-v1";

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(shell).then((c) => c.addAll(["./", "./manifest.webmanifest", "./icon.svg"])));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== shell).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith("/ui/")) return;
  if (url.pathname.startsWith("/ui/assets/")) {
    // Built assets have content hashes: the cache is enough.
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((resp) => {
      const copy = resp.clone();
      caches.open(shell).then((c) => c.put(e.request, copy));
      return resp;
    })));
    return;
  }
  // The page: the network first, the cached shell offline.
  e.respondWith(fetch(e.request).catch(() => caches.match("./").then((hit) => hit || Response.error())));
});
