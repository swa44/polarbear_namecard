import { useEffect } from "react";
import "../styles/globals.css";

// 개발 중에만: 같은 localhost:3000 을 쓰던 다른 프로젝트(PWA)의 서비스워커·캐시가 남아 있으면
// 요청을 가로채 Fast Refresh 전체 새로고침이 무한 반복됨 → 지우고 한 번만 새로고침
function useDevServiceWorkerCleanup() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || !("serviceWorker" in navigator)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);
    Promise.all([
      navigator.serviceWorker.getRegistrations().then((rs) => Promise.all(rs.map((r) => r.unregister()))),
      window.caches ? caches.keys().then((ks) => Promise.all(ks.map((k) => caches.delete(k)))) : null,
    ]).then(([removed]) => {
      if (removed && removed.length && hadController) location.reload();
    }).catch(() => {});
  }, []);
}

// 배포 환경에서만: 홈 화면 설치(PWA)용 서비스워커 등록
function useServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
}

export default function App({ Component, pageProps }) {
  useDevServiceWorkerCleanup();
  useServiceWorker();
  return <Component {...pageProps} />;
}
