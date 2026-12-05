// 비즈고(인포뱅크) 커뮤니케이션 API — 문자·알림톡 공통 발송
// POST {BIZGO_BASE_URL}/api/comm/v1/send/omni, 헤더 Authorization: {API 키}
// messageFlow 에 여러 개를 넣으면 앞의 것이 실패할 때 다음 것으로 대체 발송됨 (알림톡 → 문자)

export async function sendOmni(key, to, messageFlow) {
  const base = process.env.BIZGO_BASE_URL || "https://mars.ibapi.kr";
  const resp = await fetch(base + "/api/comm/v1/send/omni", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: key },
    body: JSON.stringify({
      destinations: [{ to }],
      messageFlow,
      ref: "namecard",
    }),
  });
  const data = await resp.json().catch(() => ({}));
  // 성공 코드 A000 (응답 안쪽 data.code 와 수신자별 code)
  const inner = data.data || data;
  const dest = inner && inner.data && inner.data.destinations && inner.data.destinations[0];
  const ok = resp.ok && inner && inner.code === "A000" && (!dest || dest.code === "A000");
  if (!ok) console.error("bizgo send failed", resp.status, JSON.stringify(data).slice(0, 500));
  return ok;
}
