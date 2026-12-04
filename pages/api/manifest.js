import { getCard, slugFromHost } from "../../lib/cards";

// 홈 화면에 설치(PWA)용 웹앱 매니페스트. 사람마다 이름이 다르게 나오도록 접속 주소로 만듦
// 배정훈.폴라베어.kr → "배정훈 명함" 앱 / 로컬 확인: /api/manifest?u=정태영
export default function handler(req, res) {
  const hostSlug = slugFromHost(req.headers["x-forwarded-host"] || req.headers.host);
  const card = getCard(hostSlug || req.query.u);
  const name = card ? card.name + " " + (card.title || "") : "폴라베어 명함";
  // 로컬(쿼리로 사람 지정)일 땐 시작 주소에도 붙여야 같은 명함이 열림
  const start = hostSlug || !card ? "/" : "/?u=" + encodeURIComponent(card.slug);

  res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.status(200).json({
    id: start,
    name: (name.trim() + " 명함").replace(/\s+/g, " "),
    short_name: card ? card.name : "폴라베어",
    description: card ? (card.company || "폴라베어") + " 모바일 명함" : "폴라베어 모바일 명함",
    lang: "ko",
    start_url: start,
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fcfbf7",
    theme_color: "#fcfbf7",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  });
}
