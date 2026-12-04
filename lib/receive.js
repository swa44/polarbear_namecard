// 명함 받기(문자·카카오톡) 공통: 입력 확인 + 같은 번호 연속 발송 막기
import { getCard } from "./cards";

const recent = new Map(); // 서버 인스턴스 메모리 기준 간이 제한
const GAP_MS = 60 * 1000;

export function checkRequest(req) {
  if (req.method !== "POST") return { status: 405, error: "method" };
  const { u, phone } = req.body || {};
  const card = getCard(u);
  const digits = String(phone || "").replace(/[^0-9]/g, "");
  if (!card) return { status: 404, error: "card" };
  if (!/^01[016789][0-9]{7,8}$/.test(digits)) return { status: 400, error: "phone" };
  return { card, phone: digits };
}

export function tooSoon(key) {
  const last = recent.get(key);
  if (last && Date.now() - last < GAP_MS) return true;
  recent.set(key, Date.now());
  return false;
}
