import { domainToASCII } from "url";
import { ROOT_DOMAIN } from "../../lib/cards";
import { checkRequest, tooSoon } from "../../lib/receive";
import { sendOmni } from "../../lib/bizgo";
import { buildMessage } from "./sms";

// 카카오톡(알림톡)으로 명함 받기 — 비즈고 omni API (lib/bizgo.js)
// POST { u: "정태영", phone: "01012345678" }
// 필요한 Vercel 환경변수:
//   BIZGO_API_KEY        비즈고 API 키 (문자와 같음)
//   BIZGO_KAKAO_SENDER   카카오 발신프로필 키(senderKey)
//   BIZGO_SENDER         (선택) 있으면 알림톡 실패 시 같은 명함을 문자(LMS)로 대체 발송
// 전화번호는 저장하지 않고 발송에만 씀.

// 심사 통과한 템플릿. 문구는 한 글자(띄어쓰기 포함)라도 다르면 발송이 거절되므로 그대로 둘 것
export const TEMPLATE_CODE = "NAMECARD";

export function buildAlimtalk(card, senderKey) {
  const text =
    "안녕하세요.\n" +
    "주식회사 폴라베어입니다.\n" +
    "\n" +
    card.name + " " + card.title + "의 \n" +
    "명함 정보를 보내드립니다.\n" +
    "\n" +
    "아래 [명함 보기] 버튼을 누르면 \n" +
    "연락처를 확인 및  저장하실 수 있습니다.\n" +
    "\n" +
    "※ 이 메시지는 폴라베어 모바일 명함 페이지에서 '카카오톡으로 받기'를 직접 요청하여 발송되었습니다.";

  // 버튼 링크 템플릿: https://#{명함링크} → 퓨니코드 주소 (카톡 인앱 브라우저 호환)
  const link = "https://" + domainToASCII(card.slug + "." + ROOT_DOMAIN);

  return {
    alimtalk: {
      msgType: "AI", // NAMECARD 는 이미지형 템플릿 (AT 로 보내면 63030 강조유형 불일치)
      senderKey,
      templateCode: TEMPLATE_CODE,
      text,
      attachment: {
        button: [{ type: "WL", name: "명함보기", urlMobile: link }],
      },
    },
  };
}

export default async function handler(req, res) {
  const r = checkRequest(req);
  if (r.error) return res.status(r.status).json({ error: r.error });

  const key = process.env.BIZGO_API_KEY;
  const senderKey = process.env.BIZGO_KAKAO_SENDER;
  const from = (process.env.BIZGO_SENDER || "").replace(/[^0-9]/g, "");
  if (!key || !senderKey) return res.status(503).json({ error: "not_configured" });
  if (tooSoon("kakao:" + r.phone)) return res.status(429).json({ error: "too_many" });

  const flow = [buildAlimtalk(r.card, senderKey)];
  if (from) flow.push(buildMessage(r.card, from)); // 카카오톡 미사용자 등 알림톡 실패 시 문자로

  try {
    const ok = await sendOmni(key, r.phone, flow);
    if (!ok) return res.status(502).json({ error: "send" });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error("bizgo kakao error", e && e.message);
    return res.status(502).json({ error: "send" });
  }
}
