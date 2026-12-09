// 심야 골목 주방 — offline service worker
// 게임 파일을 고칠 때마다 아래 버전 숫자를 올리면 폰에서도 새 버전으로 바뀌어요.
const CACHE = "midnight-kitchen-v23";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Pages: network first (always get the newest game when online), fall back to cache offline.
// Other files: cache first.
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const isPage = req.mode === "navigate" || req.destination === "document";
  if (isPage) {
    event.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); return res; })
        .catch(() => caches.match("./index.html"))
    );
  } else {
    event.respondWith(caches.match(req).then(hit => hit || fetch(req)));
  }
});
