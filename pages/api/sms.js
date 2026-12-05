import { cardUrlDisplay } from "../../lib/cards";
import { checkRequest, tooSoon } from "../../lib/receive";
import { sendOmni } from "../../lib/bizgo";

// 문자로 명함 받기 — 비즈고(인포뱅크) 커뮤니케이션 API v2 (lib/bizgo.js)
// 필요한 Vercel 환경변수:
//   BIZGO_API_KEY  비즈고 API 키
//   BIZGO_SENDER   등록된 발신번호 (숫자만, 예: 0421234567)
//   BIZGO_BASE_URL (선택) 기본 https://mars.ibapi.kr
// 전화번호는 저장하지 않고 발송에만 씀.

// 장문(LMS)으로 발송, 주소는 한글로 (https://정태영.폴라베어.kr)
// 카카오톡 받기에서 알림톡이 실패했을 때 대체 문자로도 씀
export function buildMessage(card, from) {
  const who = [card.name, card.title].filter(Boolean).join(" ");
  const url = "https://" + cardUrlDisplay(card.slug);
  return {
    mms: {
      from,
      title: "[폴라베어] " + who + " 명함",
      text:
        "안녕하세요 주식회사 폴라베어입니다\n" +
        "요청하신 " + who + "의 명함 보내드립니다.\n\n" +
        url + "\n\n" +
        "링크에서 연락처를 저장할 수 있습니다",
    },
  };
}

export default async function handler(req, res) {
  const r = checkRequest(req);
  if (r.error) return res.status(r.status).json({ error: r.error });

  const key = process.env.BIZGO_API_KEY;
  const from = (process.env.BIZGO_SENDER || "").replace(/[^0-9]/g, "");
  if (!key || !from) return res.status(503).json({ error: "not_configured" });
  if (tooSoon("sms:" + r.phone)) return res.status(429).json({ error: "too_many" });

  try {
    const ok = await sendOmni(key, r.phone, [buildMessage(r.card, from)]);
    if (!ok) return res.status(502).json({ error: "send" });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("bizgo send error", e && e.message);
    return res.status(502).json({ error: "send" });
  }
}
