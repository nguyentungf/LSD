const name = "hust-history-1.2.0",
  root = self.registration.scope;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) =>
        c.addAll(["./", "./manifest.webmanifest", "./192.png", "./512.png"]),
      )
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("hust-history-") && k !== name)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(root)) return;
  const key = e.request.mode === "navigate" ? root : e.request;
  e.respondWith(
    fetch(e.request)
      .then(async (r) => {
        if (r.ok && !r.redirected && r.type === "basic") {
          const c = await caches.open(name);
          await c.put(key, r.clone());
        }
        return r;
      })
      .catch(() => caches.match(key)),
  );
});
