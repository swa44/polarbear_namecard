import { domainToASCII, domainToUnicode } from "url";
import cards from "../data/cards.json";

// 명함 주소의 뒷부분. 배정훈.폴라베어.kr → "배정훈"
export const ROOT_DOMAIN = "폴라베어.kr";

export function getCard(slug) {
  if (!slug) return null;
  const key = String(slug).normalize("NFC");
  const card = cards[key];
  return card ? { slug: key, ...card } : null;
}

// 접속 주소(Host 헤더, 퓨니코드일 수 있음)에서 사람 이름 부분을 꺼냄
export function slugFromHost(hostHeader) {
  const host = String(hostHeader || "").split(":")[0].toLowerCase();
  const unicode = (domainToUnicode(host) || host).normalize("NFC");
  for (const root of [ROOT_DOMAIN, "localhost"]) {
    if (unicode.endsWith("." + root)) {
      const sub = unicode.slice(0, -(root.length + 1));
      if (sub && !sub.includes(".") && sub !== "www") return sub;
    }
  }
  return null;
}

// QR·공유용 주소. 카메라 앱 호환을 위해 퓨니코드(ASCII)로
export function cardUrl(slug) {
  return "https://" + domainToASCII(slug + "." + ROOT_DOMAIN) + "/";
}

export function cardUrlDisplay(slug) {
  return slug + "." + ROOT_DOMAIN;
}
