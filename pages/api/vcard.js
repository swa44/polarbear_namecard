import { cardUrl, getCard } from "../../lib/cards";

// 연락처 저장 파일(vCard). /api/vcard?u=배정훈
function esc(v) {
  return String(v || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

export default function handler(req, res) {
  const card = getCard(req.query.u);
  if (!card) return res.status(404).send("Not found");

  const family = card.name.slice(0, 1);
  const given = card.name.slice(1);
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    "N;CHARSET=UTF-8:" + esc(family) + ";" + esc(given) + ";;;",
    "FN;CHARSET=UTF-8:" + esc(card.name),
    card.company && "ORG;CHARSET=UTF-8:" + esc(card.company),
    card.title && "TITLE;CHARSET=UTF-8:" + esc(card.title),
    card.phone && "TEL;TYPE=CELL:" + card.phone.replace(/[^0-9+]/g, ""),
    card.email && "EMAIL;TYPE=INTERNET:" + card.email,
    card.address && "ADR;CHARSET=UTF-8;TYPE=WORK:;;" + esc(card.address) + ";;;;",
    "URL:" + cardUrl(card.slug),
    "END:VCARD",
  ].filter(Boolean);

  res.setHeader("Content-Type", "text/vcard; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    "attachment; filename=\"contact.vcf\"; filename*=UTF-8''" + encodeURIComponent(card.name) + ".vcf"
  );
  res.send(lines.join("\r\n") + "\r\n");
}
