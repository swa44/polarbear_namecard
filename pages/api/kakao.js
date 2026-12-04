import { getCard } from "../../lib/cards";

// 카카오톡(알림톡)으로 명함 보내기. POST { u: "정태영", phone: "01012345678" }
// 아직 발송 대행사가 연결되지 않아 "not_configured" 를 돌려줌.
// 연결할 때: 대행사 API 키를 Vercel 환경변수(ALIMTALK_API_KEY 등)에 넣고 아래 send() 를 채우면 됨.
// 전화번호는 저장하지 않고 발송에만 씀.

const recent = new Map(); // 같은 번호 연속 발송 막기 (서버 인스턴스 메모리 기준, 간이)
const GAP_MS = 60 * 1000;

async function send(/* card, phone */) {
  throw new Error("not_configured");
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method" });
  const { u, phone } = req.body || {};
  const card = getCard(u);
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (!card) return res.status(404).json({ error: "card" });
  if (!/^01[016789][0-9]{7,8}$/.test(digits)) return res.status(400).json({ error: "phone" });

  if (!process.env.ALIMTALK_API_KEY) return res.status(503).json({ error: "not_configured" });

  const last = recent.get(digits);
  if (last && Date.now() - last < GAP_MS) return res.status(429).json({ error: "too_many" });
  recent.set(digits, Date.now());

  try {
    await send(card, digits);
    return res.status(200).json({ ok: true });
  } catch (e) {
    if (e.message === "not_configured") return res.status(503).json({ error: "not_configured" });
    return res.status(502).json({ error: "send" });
  }
}
