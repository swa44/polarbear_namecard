import { checkRequest, tooSoon } from "../../lib/receive";

// 카카오톡(알림톡)으로 명함 보내기. POST { u: "정태영", phone: "01012345678" }
// 아직 발송 대행사가 연결되지 않아 "not_configured" 를 돌려줌.
// 연결할 때: 대행사 API 키를 Vercel 환경변수(ALIMTALK_API_KEY 등)에 넣고 아래 send() 를 채우면 됨.
// 전화번호는 저장하지 않고 발송에만 씀.

async function send(/* card, phone */) {
  throw new Error("not_configured");
}

export default async function handler(req, res) {
  const r = checkRequest(req);
  if (r.error) return res.status(r.status).json({ error: r.error });
  if (!process.env.ALIMTALK_API_KEY) return res.status(503).json({ error: "not_configured" });
  if (tooSoon("kakao:" + r.phone)) return res.status(429).json({ error: "too_many" });

  try {
    await send(r.card, r.phone);
    return res.status(200).json({ ok: true });
  } catch (e) {
    if (e.message === "not_configured") return res.status(503).json({ error: "not_configured" });
    return res.status(502).json({ error: "send" });
  }
}
