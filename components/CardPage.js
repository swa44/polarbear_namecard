import Head from "next/head";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Calculator, Check, CirclePlay, Crown, Globe, IdCard, Lightbulb, Link2, Mail, MapPin, MessageSquareText, Package,
  BadgeCheck, ChevronRight, Copy, Phone, Printer, QrCode, Share2, ShoppingBag, Smartphone, Star, Store, ThumbsUp, UserPlus, Zap,
} from "lucide-react";

const STROKE = 1.5;

const TABS = [
  { id: "card", label: "명함", Icon: IdCard },
  { id: "products", label: "제품보기", Icon: Package },
  { id: "sites", label: "사이트", Icon: Globe },
];

const SITE_ICONS = { mall: ShoppingBag, store: Store, youtube: CirclePlay, calc: Calculator };
const BADGE_ICONS = { mall: Crown, store: Zap, youtube: Lightbulb, calc: ThumbsUp };

function SiteBadge({ site, light }) {
  if (!site.badge) return null;
  const Icon = BADGE_ICONS[site.icon] || Star;
  return <span className={"sBadge" + (light ? " light" : "")}><Icon size={12} strokeWidth={2.2} />{site.badge}</span>;
}

function Brand() {
  return (
    <div className="brand">
      <img src="/polarbear-logo.png" alt="" />
      <span>POLARBEAR</span>
    </div>
  );
}

function NotFound() {
  return (
    <main className="wrap">
      <Head>
        <title>폴라베어 명함</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="sheet empty">
        <Brand />
        <p>명함을 찾을 수 없어요.<br />주소를 다시 확인해 주세요.</p>
      </div>
    </main>
  );
}

// 카카오 말풍선 심볼
function KakaoSymbol() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12 3.5C6.75 3.5 2.5 6.86 2.5 11c0 2.66 1.76 5 4.4 6.33l-.9 3.3c-.08.3.26.54.52.37l3.93-2.6c.5.06 1.02.1 1.55.1 5.25 0 9.5-3.36 9.5-7.5S17.25 3.5 12 3.5Z" />
    </svg>
  );
}

// 명함 받기 창: 휴대폰 번호 + 개인정보 동의 → 문자(/api/sms) 또는 카카오톡 알림톡(/api/kakao)
const RECEIVE = {
  sms: { title: "문자로 명함 받기", via: "문자로", api: "/api/sms", done: "문자로 명함을 보냈어요", purpose: "문자(SMS)로" },
  kakao: { title: "카카오톡으로 명함 받기", via: "카카오톡으로", api: "/api/kakao", done: "카카오톡으로 명함을 보냈어요", purpose: "카카오톡(알림톡)으로" },
};
function ReceiveSheet({ card, channel, onClose, onDone }) {
  const cfg = RECEIVE[channel];
  const [phone, setPhone] = useState("");
  const [agree, setAgree] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const digits = phone.replace(/[^0-9]/g, "");
  const valid = /^01[016789][0-9]{7,8}$/.test(digits);

  // 입력하면서 010-1234-5678 모양으로
  const format = (v) => {
    const d = v.replace(/[^0-9]/g, "").slice(0, 11);
    if (d.length < 4) return d;
    if (d.length < 8) return d.slice(0, 3) + "-" + d.slice(3);
    return d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
  };

  async function submit(e) {
    e.preventDefault();
    if (!valid) return setError("휴대폰 번호를 확인해 주세요.");
    if (!agree) return setError("개인정보 수집·이용에 동의해 주세요.");
    setError("");
    setSending(true);
    try {
      const r = await fetch(cfg.api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ u: card.slug, phone: digits }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok) return onDone(cfg.done);
      if (data.error === "not_configured") return onDone(cfg.title.replace(" 명함", "") + "는 준비 중이에요");
      if (data.error === "too_many") return setError("잠시 후 다시 시도해 주세요.");
      setError("보내지 못했어요. 잠시 후 다시 시도해 주세요.");
    } catch {
      setError("인터넷 연결을 확인해 주세요.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="sheetLayer" onClick={onClose}>
      <form className="kSheet" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{cfg.title}</h2>
        <p className="kSub">휴대폰 번호를 넣으면 {card.name} {card.title}님의 명함을 {cfg.via} 보내드려요.</p>
        <input className="kInput" type="tel" inputMode="numeric" autoComplete="tel" placeholder="010-0000-0000"
          value={phone} onChange={(e) => setPhone(format(e.target.value))} aria-label="휴대폰 번호" />
        <label className="kAgree">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>[필수] 개인정보 수집·이용 동의</span>
          <button type="button" className="kTermsBtn" onClick={() => setShowTerms((v) => !v)}>{showTerms ? "닫기" : "보기"}</button>
        </label>
        {showTerms && (
          <div className="kTerms">
            수집 항목: 휴대폰 번호<br />
            이용 목적: 요청하신 명함을 {cfg.purpose} 발송<br />
            보유 기간: 발송 후 즉시 파기<br />
            동의하지 않으셔도 되며, 이 경우 {cfg.title.replace(" 명함", "")}를 이용할 수 없어요.
          </div>
        )}
        {error && <p className="kError" role="alert">{error}</p>}
        <div className="kBtns">
          <button type="button" className="kCancel" onClick={onClose}>닫기</button>
          <button type="submit" className={"kSend " + channel} disabled={sending}>{sending ? "보내는 중…" : "받기"}</button>
        </div>
      </form>
    </div>
  );
}

// 주차안내 창: data/cards.json 의 parking
//   "parking": "건물 뒤편 주차장 이용 (2시간 무료)"            ← 글만
//   "parking": { "text": "...", "image": "/parking/전찬수.jpg" } ← 글 + 사진(public/parking/)
//   "parking": { "text": "...", "video": "/parking/a.mp4", "poster": "/parking/a.jpg" } ← 글 + 영상(소리 없이 자동 반복, 누르면 멈춤/재생)
//   "notice": "..." 를 넣으면 안내 상자 안에 체크 아이콘 + 강조 한 줄
//   "address": "..." 를 넣으면 주차장 주소 + 복사 버튼, 지도 보기도 그 주소로
function ParkingSheet({ card, onClose, onCopy }) {
  const p = typeof card.parking === "string" ? { text: card.parking } : card.parking;
  // 지도 보기: 주차장 주소(parking.address)가 있으면 그 주소로, 없으면 명함 주소로
  const mapAddr = p.address || card.address || "";
  const map = "https://map.naver.com/p/search/" + encodeURIComponent(mapAddr);
  return (
    <div className="sheetLayer" onClick={onClose}>
      <div className="kSheet" role="dialog" aria-label="주차안내" onClick={(e) => e.stopPropagation()}>
        <h2 className="parkTitle">주차안내</h2>
        {p.video ? (
          <video className="parkImg" src={p.video} poster={p.poster} autoPlay muted loop playsInline preload="auto"
            aria-label="주차장 가는 길 영상"
            onClick={(e) => { const v = e.currentTarget; v.paused ? v.play() : v.pause(); }} />
        ) : p.image && <img className="parkImg" src={p.image} alt="주차 위치" />}
        {p.address && (
          <div className="parkAddr">
            <div className="parkAddrText">
              <span className="rowTag">주차장 주소</span>
              <strong>{p.address}</strong>
            </div>
            <button type="button" className="parkCopy" onClick={() => onCopy(p.address)}>
              <Copy size={14} strokeWidth={1.9} />복사
            </button>
          </div>
        )}
        {(p.text || p.notice) && (
          <div className="parkText">
            {p.text && <p>{p.text}</p>}
            {/* notice: 꼭 알아야 할 한 줄 (예: 무료주차 등록) → 체크 아이콘 + 강조 */}
            {p.notice && <p className="parkNotice"><BadgeCheck size={17} strokeWidth={2} />{p.notice}</p>}
          </div>
        )}
        <div className="kBtns">
          <button type="button" className="kCancel" onClick={onClose}>닫기</button>
          {mapAddr && <a className="kSend parkMap" href={map} target="_blank" rel="noreferrer">지도 보기</a>}
        </div>
      </div>
    </div>
  );
}

// 처음 들어올 때 한 번만: 로고 면 → 뒤집히며 명함 (탭을 오갈 때는 다시 안 함)
let introShown = false;

function CardTab({ card, url, qrSvg }) {
  const [intro, setIntro] = useState(!introShown);
  const [introGo, setIntroGo] = useState(false);
  useEffect(() => {
    introShown = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setIntro(false);
    // 글꼴(Pretendard)이 다 받아진 뒤에 뒤집기 시작 → 뒤집힌 다음 글꼴이 바뀌며 카드 높이가 변해 들썩이는 것 방지
    // (로고는 최소 0.35초 보여주고, 글꼴이 늦어도 1.5초면 시작)
    let alive = true;
    const minShow = new Promise((r) => setTimeout(r, 350));
    const fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    const cap = new Promise((r) => setTimeout(r, 1500));
    Promise.all([minShow, Promise.race([fonts, cap])]).then(() => { if (alive) setIntroGo(true); });
    return () => { alive = false; };
  }, []);
  const [shareOpen, setShareOpen] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState("");
  const [receive, setReceive] = useState(null); // "sms" | "kakao"
  const [parkingOpen, setParkingOpen] = useState(false);
  const toastTimer = useRef(null);
  const tel = card.phone ? card.phone.replace(/[^0-9+]/g, "") : "";

  // 클립보드 복사 (clipboard API 가 막힌 환경은 textarea 방식으로)
  async function copyText(text) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      document.body.removeChild(ta);
    }
    return ok;
  }

  async function copyLink() {
    if (await copyText(url)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  // 전화번호·이메일은 누르면 복사 + "복사되었습니다." 안내
  function showToast(msg, ms = 1800) {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), ms);
  }

  async function copyAndToast(text) {
    if (await copyText(text)) showToast("복사되었습니다.");
  }

  const vcardPath = "/api/vcard?u=" + encodeURIComponent(card.slug);

  // 아이폰: .vcf 를 inline 으로 열면 "새로운 연락처" 화면이 바로 뜸
  // 갤럭시: 크롬·삼성 인터넷은 웹에서 연락처 저장 화면을 직접 열 수 없게 막혀 있음
  //   → .vcf 를 내려받게 하고, 받은 파일을 누르면 연락처 앱이 열린다고 안내
  // 카톡 인앱 브라우저는 .vcf 를 못 열어서 기본 브라우저로 넘김
  function saveContact(e) {
    const ua = navigator.userAgent;
    if (/KAKAOTALK/i.test(ua)) {
      e.preventDefault();
      location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.origin + vcardPath);
      return;
    }
    if (/Android/i.test(ua)) showToast("다운로드된 파일을 누르면 연락처에 저장돼요", 5000);
  }

  const rows = [
    card.phone && { Icon: Smartphone, label: "휴대폰", tag: "PHONE", text: card.phone, onClick: () => copyAndToast(card.phone) },
    card.email && { Icon: Mail, label: "이메일", tag: "EMAIL", text: card.email, onClick: () => copyAndToast(card.email) },
    card.address && { Icon: MapPin, label: "주소", tag: "ADDRESS", text: card.address, onClick: () => copyAndToast(card.address) },
    // 팩스는 data/cards.json 의 fax 를 채우면 나옴
    card.fax && { Icon: Printer, label: "팩스", tag: "FAX", text: card.fax, onClick: () => copyAndToast(card.fax) },
  ].filter(Boolean);
  // 아이콘 대신 PHONE·EMAIL 같은 작은 영문 라벨 + 그 아래 값 (아이콘 버전은 git 태그 icon-style)
  const renderRows = (list) => list.map(({ label, tag, text, onClick, cls }) => (
    <li key={label}>
      <button type="button" className={"infoBtn labeled" + (cls ? " " + cls : "")} onClick={onClick}>
        <span className="rowTag">{tag}</span>
        <span className="val">{text}</span>
      </button>
    </li>
  ));

  return (
    <article className="sheet">
      <div className={"flip" + (intro ? " flipping" : "") + (intro && introGo ? " go" : "")}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget) setIntro(false); }}>
      {intro && (
        <div className="flipFront" aria-hidden="true" onClick={() => setIntro(false)}>
          <img src="/polarbear-logofull2.webp" alt="" />
        </div>
      )}
      <div className="bizCard">
        <div className="topbar">
          <img className="topLogo" src="/polarbear-logofull2.webp" alt="(주) 폴라베어" width="892" height="251" />
          <div className="shareWrap">
            <button type="button" className="shareBtn" aria-expanded={shareOpen}
              onClick={() => { setShareOpen(!shareOpen); setShowQr(false); }}>
              <Share2 size={13} strokeWidth={1.75} />
              <span>공유하기</span>
            </button>
            {shareOpen && (
              <>
                <div className="shareBackdrop" onClick={() => { setShareOpen(false); setShowQr(false); }} />
                <div className="shareMenu">
                  <button type="button" className={showQr ? "on" : ""} onClick={() => setShowQr(!showQr)}>
                    <QrCode size={17} strokeWidth={STROKE} />
                    <span>{showQr ? "QR 닫기" : "QR 보기"}</span>
                  </button>
                  <button type="button" onClick={copyLink}>
                    {copied ? <Check size={17} strokeWidth={STROKE} /> : <Link2 size={17} strokeWidth={STROKE} />}
                    <span>{copied ? "복사됐어요" : "링크 주소 복사하기"}</span>
                  </button>
                  {showQr && (
                    <div className="qrbox" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
        {/* 상단 사진: data/cards.json 의 photo (예: "/photos/정태영.jpg") */}
        {/* 사진이 없으면 칸 자체를 숨김 */}
        {card.photo && (
          <div className="cover">
            <img src={card.photo} alt={card.name} />
          </div>
        )}
        <header className="hero">
          <div className="who">
            <div className="whoText">
              <h1>
                {card.name}
                {card.title && <span className="titleTag">{card.title}</span>}
              </h1>
            </div>
          </div>
          {card.intro && <p className="intro">{card.intro}</p>}
          {rows.length > 0 && <ul className="info personal">{renderRows(rows)}</ul>}
          {/* 구분선 아래 줄: 왼쪽 "주차안내 ›"(parking 이 있을 때만) · 오른쪽 복사 안내 */}
          {rows.length > 0 && (
            <div className={"underInfo" + (card.parking ? " withBtn" : "")}>
              {card.parking && (
                <button type="button" className="sideLink" onClick={() => setParkingOpen(true)}>
                  주차안내<ChevronRight size={14} strokeWidth={2} />
                </button>
              )}
              <p className="copyHint">번호 · 이메일 · 주소를 누르면 복사돼요</p>
            </div>
          )}
        </header>

        <nav className="actions">
          {tel && (
            <a href={"tel:" + tel} className="act primary">
              <Phone size={20} strokeWidth={STROKE} />
              <span>전화걸기</span>
            </a>
          )}
          <a href={vcardPath} className="act" onClick={saveContact}>
            <UserPlus size={20} strokeWidth={STROKE} />
            <span>연락처 저장</span>
          </a>
          <button type="button" className="act sms" onClick={() => setReceive("sms")}>
            <MessageSquareText size={20} strokeWidth={STROKE} />
            <span>문자로 명함 받기</span>
          </button>
          <button type="button" className="act kakao" onClick={() => setReceive("kakao")}>
            <KakaoSymbol />
            <span>카카오톡으로 받기</span>
          </button>
        </nav>
      </div>
      </div>

      {receive && (
        <ReceiveSheet card={card} channel={receive} onClose={() => setReceive(null)}
          onDone={(msg) => { setReceive(null); showToast(msg, 2500); }} />
      )}

      {parkingOpen && <ParkingSheet card={card} onClose={() => setParkingOpen(false)} onCopy={copyAndToast} />}

      {toast && <div className="toast" role="status">{toast}</div>}
    </article>
  );
}

function ProductsTab({ products }) {
  return (
    <section className="sheet panel">
      {products.length === 0 ? (
        <div className="soon">
          <Package size={28} strokeWidth={1.25} />
          <p>판매 상품을 준비하고 있어요.</p>
        </div>
      ) : (
        <ul className="products">
          {products.map((p) => {
            const body = (
              <>
                {p.image ? (
                  <img src={p.image} alt="" />
                ) : (
                  <div className="noimg"><Package size={28} strokeWidth={1.25} /></div>
                )}
                <div className="pinfo">
                  <strong>{p.name}</strong>
                  {p.desc && <span className="pdesc">{p.desc}</span>}
                  {p.price && <span className="price">{p.price}</span>}
                </div>
              </>
            );
            return (
              <li key={p.name}>
                {p.url ? <a href={p.url} target="_blank" rel="noreferrer">{body}</a> : <div>{body}</div>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

// 사이트 탭: 사이트마다 브랜드 색 카드 + 펜던트 조명 불빛 (조명 회사)
// 배경 이미지: 실제로 불러와졌을 때만 보임. 파일이 없으면 색 배경과 아이콘이 그대로 남음
function SlideImage({ src }) {
  const [ok, setOk] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const img = ref.current;
    if (img && img.complete && img.naturalWidth > 0) setOk(true);
  }, []);
  return (
    <>
      <img ref={ref} className={"slideImg" + (ok ? " ok" : "")} src={src} alt="" draggable={false} onLoad={() => setOk(true)} />
      {ok && <span className="slideShade" aria-hidden="true" />}
    </>
  );
}

// 사이트 탭 배경 이미지를 모두 불러올 때까지 기다림 (실패해도 넘어가고, 최대 6초)
let sitesImagesReady = false; // 한 번 불러오면 탭을 다시 열 때는 바로 보여줌
function useSiteImages(sites) {
  const srcs = [...new Set(sites.map((s) => s.image).filter(Boolean))];
  const [done, setDone] = useState(sitesImagesReady || srcs.length === 0);
  useEffect(() => {
    if (done) return;
    let alive = true;
    const finish = () => { if (alive) { sitesImagesReady = true; setDone(true); } };
    const timer = setTimeout(finish, 6000);
    Promise.all(srcs.map((src) => new Promise((res) => {
      const img = new Image();
      img.onload = img.onerror = res;
      img.src = src;
    }))).then(finish);
    return () => { alive = false; clearTimeout(timer); };
  }, []);
  return done;
}

function SitesTab({ sites }) {
  const imagesDone = useSiteImages(sites);
  const n = sites.length;
  const loop = n > 1;
  // 무한 루프 배너: 스크롤이 아니라 transform 으로 직접 움직임.
  // [마지막 복제, 1..n, 첫번째 복제] 에서 복제에 도착하면 애니메이션이 끝나는 즉시(또는 다음 터치 순간) 진짜 위치로 바꿔치기 → 끝이 없음
  const slides = loop ? [sites[n - 1], ...sites, sites[0]] : sites;
  const [idx, setIdx] = useState(loop ? 1 : 0);
  const [animate, setAnimate] = useState(false);
  const [dragX, setDragX] = useState(0);
  const idxRef = useRef(idx);
  const drag = useRef(null); // { x, y, dx, horizontal }
  const moved = useRef(false);
  const paused = useRef(false);
  idxRef.current = idx;

  const active = loop ? (idx - 1 + n) % n : idx;

  // 복제 위치면 같은 슬라이드의 진짜 위치로 (애니메이션 없이)
  const normalize = () => {
    const i = idxRef.current;
    if (!loop) return i;
    const fixed = i <= 0 ? n : i >= n + 1 ? 1 : i;
    if (fixed !== i) { setAnimate(false); setIdx(fixed); idxRef.current = fixed; }
    return fixed;
  };
  const settleTimer = useRef(null);
  const moveTo = (i) => {
    setAnimate(true); setIdx(i); idxRef.current = i;
    // 애니메이션 끝 신호를 놓쳐도(탭 전환 등) 정리되도록 예비 타이머
    clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(normalize, 450);
  };

  const onDown = (e) => {
    if (!loop || (e.pointerType === "mouse" && e.button !== 0)) return;
    normalize();
    setAnimate(false);
    drag.current = { x: e.clientX, y: e.clientY, dx: 0, horizontal: null, id: e.pointerId };
    moved.current = false;
    paused.current = true;
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (d.horizontal === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      d.horizontal = Math.abs(dx) > Math.abs(dy);
      if (d.horizontal) e.currentTarget.setPointerCapture?.(d.id);
    }
    if (d.horizontal) { d.dx = dx; moved.current = true; setDragX(dx); }
  };
  const onUp = (e) => {
    const d = drag.current;
    drag.current = null;
    paused.current = false;
    if (!d || !d.horizontal) { setDragX(0); return; }
    const w = e.currentTarget.clientWidth;
    const step = Math.abs(d.dx) > Math.min(60, w * 0.18) ? (d.dx < 0 ? 1 : -1) : 0;
    setDragX(0);
    moveTo(idxRef.current + step);
  };
  // 애니메이션 끝: 복제 위치면 바꿔치기
  const onTransitionEnd = (e) => { if (e.target === e.currentTarget) normalize(); };
  // 넘긴 직후 손을 떼면서 생기는 클릭(링크 이동)은 막기
  const onClickCapture = (e) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } };

  const goTo = (i) => { normalize(); requestAnimationFrame(() => moveTo(i + (loop ? 1 : 0))); };

  // 자동 넘김 (만지는 중 / 마우스 올림 / '동작 줄이기' 설정이면 멈춤)
  useEffect(() => {
    if (!loop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (paused.current || document.hidden) return;
      const i = normalize();
      requestAnimationFrame(() => moveTo(i + 1));
    }, 4500);
    return () => { clearInterval(t); clearTimeout(settleTimer.current); };
  }, [loop]);

  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };

  return (
    <>
    {!imagesDone && <div className="pageSpinner" role="status" aria-label="불러오는 중"><span /></div>}
    <section className={"sheet panel" + (imagesDone ? " revealed" : " waiting")}>
      <div className="banner" onMouseEnter={pause} onMouseLeave={resume}>
        <div className="bannerTrack"
          style={{
            transform: "translateX(calc(" + (-idx * 100) + "% + " + dragX + "px))",
            transition: animate ? "transform .38s cubic-bezier(.22, .8, .3, 1)" : "none",
          }}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          onTransitionEnd={onTransitionEnd} onClickCapture={onClickCapture}>
          {slides.map((s, i) => {
            const Icon = SITE_ICONS[s.icon] || Globe;
            const clone = loop && (i === 0 || i === slides.length - 1);
            return (
              <a key={i + s.url} className={"slide " + (s.icon || "")} href={s.url} target="_blank" rel="noreferrer"
                draggable={false} aria-hidden={clone ? "true" : undefined} tabIndex={clone ? -1 : undefined}>
                <span className="slideArt" aria-hidden="true"><Icon size={46} strokeWidth={1.6} /></span>
                {s.image && <SlideImage src={s.image} />}
                <span className="slideTop"><SiteBadge site={s} light /></span>
                <strong className="slideName">{s.name}</strong>
                {s.desc && <span className="slideDesc">{s.desc}</span>}
                <span className="slideGo">{s.cta || "바로가기"} <ArrowRight size={16} strokeWidth={2} /></span>
              </a>
            );
          })}
        </div>
        {sites.length > 1 && (
          <div className="dots">
            {sites.map((s, i) => (
              <button key={s.url} type="button" className={i === active ? "on" : ""}
                aria-label={s.name + " 보기"} onClick={() => goTo(i)} />
            ))}
          </div>
        )}
      </div>

    </section>
    </>
  );
}

export default function CardPage(props) {
  const [tab, setTab] = useState("card");
  const { card, url } = props;
  if (!card) return <NotFound />;
  const desc = [card.company, card.title].filter(Boolean).join(" · ");

  return (
    <>
      <Head>
        <title>{card.name + " " + (card.title || "") + " | " + (card.company || "명함")}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#fcfbf7" />
        <meta name="robots" content="noindex, nofollow" />
        {/* 홈 화면에 설치(PWA) */}
        <link rel="manifest" href={"/api/manifest?u=" + encodeURIComponent(card.slug)} />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content={card.name} />
        <meta property="og:title" content={card.name + " " + (card.title || "") + " 명함"} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="profile" />
        {/* 공유 미리보기 이미지 (카톡·문자 등): 1200×630, public/namecard-kakao.jpg */}
        <meta property="og:image" content={url + "namecard-kakao.jpg"} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>

      <main className={"wrap" + (tab === "card" ? " center" : "")}>
        {tab === "card" && <CardTab {...props} />}
        {tab === "products" && <ProductsTab products={props.products || []} />}
        {tab === "sites" && <SitesTab sites={props.sites || []} />}
      </main>

      <nav className="tabbar" aria-label="메뉴">
        {TABS.map(({ id, label, Icon }) => (
          <button key={id} type="button" className={tab === id ? "on" : ""}
            aria-current={tab === id ? "page" : undefined}
            onClick={() => { setTab(id); window.scrollTo(0, 0); }}>
            <Icon size={20} strokeWidth={tab === id ? 1.75 : 1.4} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
