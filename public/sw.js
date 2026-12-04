// 폴라베어 명함 서비스워커
// - 화면(페이지)은 항상 인터넷에서 새로 받고, 끊겼을 때만 마지막으로 본 화면을 보여줌
// - 이미지·아이콘·JS 같은 파일은 한 번 받으면 저장해두고 바로 씀
const CACHE = "pb-namecard-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // 다른 사이트(폰트 등)는 손대지 않음
  if (url.pathname.startsWith("/api/")) return; // 연락처 파일·카카오 등은 항상 서버로

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match("/")))
    );
    return;
  }

  // 빌드 파일(_next/static)은 이름에 버전이 붙어 있어 저장본을 그대로 씀
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(caches.match(req).then((hit) => hit || fetchAndStore(req)));
    return;
  }
  // 이미지·아이콘: 저장본을 바로 보여주고 뒤에서 새로 받아 교체 (같은 이름으로 이미지를 바꿔도 다음 방문엔 반영)
  if (/\.(png|webp|jpg|jpeg|svg)$/.test(url.pathname)) {
    e.respondWith(caches.match(req).then((hit) => {
      const fresh = fetchAndStore(req).catch(() => hit);
      return hit || fresh;
    }));
  }
});

function fetchAndStore(req) {
  return fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  });
}
