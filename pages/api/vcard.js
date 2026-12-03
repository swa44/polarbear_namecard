import { cardUrl, getCard } from "../../lib/cards";

// 연락처 저장 파일(vCard 3.0). /api/vcard?u=정태영
// - 아이폰(사파리): inline 으로 주면 "새로운 연락처 생성" 미리보기가 바로 뜸
// - 갤럭시(크롬·삼성인터넷): attachment 로 내려받은 뒤 알림/파일을 누르면 연락처 앱으로 가져오기
// - vCard 3.0 은 UTF-8 이 기본이라 CHARSET 파라미터는 넣지 않음 (2.1 전용 문법)
function esc(v) {
  return String(v || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

export function buildVcard(card) {
  const family = card.name.slice(0, 1);
  const given = card.name.slice(1);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N:" + esc(family) + ";" + esc(given) + ";;;",
    "FN:" + esc(card.name),
    card.company && "ORG:" + esc(card.company),
    card.title && "TITLE:" + esc(card.title),
    card.phone && "TEL;TYPE=CELL,VOICE:" + card.phone.replace(/[^0-9+]/g, ""),
    card.fax && "TEL;TYPE=WORK,FAX:" + card.fax.replace(/[^0-9+]/g, ""),
    card.email && "EMAIL;TYPE=INTERNET,WORK:" + card.email,
    card.address && "ADR;TYPE=WORK:;;" + esc(card.address) + ";;;;KR",
    "URL:" + cardUrl(card.slug),
    "END:VCARD",
  ].filter(Boolean);
  return lines.join("\r\n") + "\r\n";
}

export default function handler(req, res) {
  const card = getCard(req.query.u);
  if (!card) return res.status(404).send("Not found");

  const ua = String(req.headers["user-agent"] || "");
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && /Mobile/i.test(ua));
  const fname = encodeURIComponent(card.name) + ".vcf";

  res.setHeader("Content-Type", "text/vcard; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    (isIOS ? "inline" : "attachment") + "; filename=\"contact.vcf\"; filename*=UTF-8''" + fname
  );
  res.setHeader("Cache-Control", "no-store");
  res.send(buildVcard(card));
}
