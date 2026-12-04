import { cardUrl } from "../../lib/cards";
import { checkRequest, tooSoon } from "../../lib/receive";

// 문자로 명함 받기 — 비즈고(인포뱅크) 커뮤니케이션 API v2
// POST https://mars.ibapi.kr/api/comm/v1/send/omni, 헤더 Authorization: {API 키}
// 필요한 Vercel 환경변수:
//   BIZGO_API_KEY  비즈고 API 키
//   BIZGO_SENDER   등록된 발신번호 (숫자만, 예: 0421234567)
//   BIZGO_BASE_URL (선택) 기본 https://mars.ibapi.kr
// 전화번호는 저장하지 않고 발송에만 씀.

// 문자 길이는 EUC-KR 기준 바이트: 한글 2, 영문·숫자·줄바꿈 1. SMS 90byte 넘으면 LMS
const bytes = (t) => [...t].reduce((n, ch) => n + (ch.charCodeAt(0) > 127 ? 2 : 1), 0);

export function buildMessage(card) {
  const who = [card.name, card.title].filter(Boolean).join(" ");
  const url = cardUrl(card.slug); // 퓨니코드 주소: 문자 앱에서 링크로 잘 인식됨
  const short = "[폴라베어] " + who + " 명함\n" + url;
  if (bytes(short) <= 90) return { sms: { text: short } };
  return {
    mms: {
      title: "[폴라베어] " + who + " 명함",
      text: who + " 명함입니다.\n" + url + "\n링크에서 연락처를 저장할 수 있어요.",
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

  const msg = buildMessage(r.card);
  const kind = msg.sms ? "sms" : "mms";
  msg[kind].from = from;

  try {
    const base = process.env.BIZGO_BASE_URL || "https://mars.ibapi.kr";
    const resp = await fetch(base + "/api/comm/v1/send/omni", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: key },
      body: JSON.stringify({
        destinations: [{ to: r.phone }],
        messageFlow: [msg],
        ref: "namecard",
      }),
    });
    const data = await resp.json().catch(() => ({}));
    // 성공 코드 A000 (응답 안쪽 data.code 와 수신자별 code)
    const inner = data.data || data;
    const dest = inner && inner.data && inner.data.destinations && inner.data.destinations[0];
    const ok = resp.ok && inner && inner.code === "A000" && (!dest || dest.code === "A000");
    if (!ok) {
      console.error("bizgo send failed", resp.status, JSON.stringify(data).slice(0, 500));
      return res.status(502).json({ error: "send" });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("bizgo send error", e && e.message);
    return res.status(502).json({ error: "send" });
  }
}
