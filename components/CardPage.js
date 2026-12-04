import Head from "next/head";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowRight, Calculator, Check, CirclePlay, Crown, Globe, IdCard, Lightbulb, Link2, Mail, MapPin, Package,
  Phone, Printer, QrCode, Share2, ShoppingBag, Smartphone, Star, Store, ThumbsUp, UserPlus, Zap,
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

// 카카오톡(알림톡)으로 명함 받기: 휴대폰 번호 + 개인정보 동의 → /api/kakao
function KakaoSheet({ card, onClose, onDone }) {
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
      const r = await fetch("/api/kakao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ u: card.slug, phone: digits }),
      });
      const data = await r.json().catch(() => ({}));
      if (r.ok) return onDone("카카오톡으로 명함을 보냈어요");
      if (data.error === "not_configured") return onDone("카카오톡 받기는 준비 중이에요");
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
        <h2>카카오톡으로 명함 받기</h2>
        <p className="kSub">휴대폰 번호를 넣으면 {card.name} {card.title}님의 명함을 카카오톡으로 보내드려요.</p>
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
            이용 목적: 요청하신 명함을 카카오톡(알림톡)으로 발송<br />
            보유 기간: 발송 후 즉시 파기<br />
            동의하지 않으셔도 되며, 이 경우 카카오톡으로 받기를 이용할 수 없어요.
          </div>
        )}
        {error && <p className="kError" role="alert">{error}</p>}
        <div className="kBtns">
          <button type="button" className="kCancel" onClick={onClose}>닫기</button>
          <button type="submit" className="kSend" disabled={sending}>{sending ? "보내는 중…" : "받기"}</button>
        </div>
      </form>
    </div>
  );
}

function CardTab({ card, url, qrSvg }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState("");
  const [kakaoOpen, setKakaoOpen] = useState(false);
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
      <div className="bizCard">
        <div className="topbar">
          <img className="topLogo" src="/polarbear-logofull.webp" alt="(주) 폴라베어" width="921" height="300" />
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
          {rows.length > 0 && <p className="copyHint">번호 · 이메일 · 주소를 누르면 복사돼요</p>}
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
          <button type="button" className="act kakao" onClick={() => setKakaoOpen(true)}>
            <KakaoSymbol />
            <span>카카오톡으로 받기</span>
          </button>
        </nav>
      </div>

      {kakaoOpen && (
        <KakaoSheet card={card} onClose={() => setKakaoOpen(false)}
          onDone={(msg) => { setKakaoOpen(false); showToast(msg, 2500); }} />
      )}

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
      <img ref={ref} className={"slideImg" + (ok ? " ok" : "")} src={src} alt="" onLoad={() => setOk(true)} />
      {ok && <span className="slideShade" aria-hidden="true" />}
    </>
  );
}

// 사이트 탭 배경 이미지를 모두 불러올 때까지 기다림 (실패해도 넘어가고, 최대 6초)
let sitesImagesReady = false; // 한 번 불러오면 탭을 다시 열 때는 바로 보여줌
function useSiteImages(sites) {
  const srcs = [...new Set(sites.flatMap((s) => [s.image, s.cardImage]).filter(Boolean))];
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

// 사이트 탭 전체 배경: 연한 보랏빛 그라데이션 + 부드러운 물결 곡선
function WaveBackground() {
  return (
    <div className="waveBg" aria-hidden="true">
      <svg viewBox="0 0 400 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wv1" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#e9e4fb" />
            <stop offset="1" stopColor="#e3ecfa" />
          </linearGradient>
          <linearGradient id="wv2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#f1edfc" />
            <stop offset="1" stopColor="#eef3fc" />
          </linearGradient>
        </defs>
        <path d="M0 0H400V150C330 190 270 120 190 150C110 180 60 230 0 200Z" fill="url(#wv2)" />
        <path d="M0 0H400V95C340 130 280 70 200 100C120 130 60 160 0 135Z" fill="url(#wv1)" opacity=".7" />
        <path d="M0 230C70 260 120 200 200 215C290 232 330 290 400 250" fill="none" stroke="#d9d1f5" strokeWidth="1.2" />
        <path d="M0 255C80 280 130 225 210 240C300 257 340 310 400 275" fill="none" stroke="#e4dff8" strokeWidth="1" />
        <path d="M0 640C90 600 150 680 240 650C320 625 360 600 400 615V800H0Z" fill="url(#wv2)" opacity=".8" />
        <path d="M0 610C80 575 150 650 240 620C320 595 360 575 400 590" fill="none" stroke="#e1dbf7" strokeWidth="1" />
      </svg>
    </div>
  );
}

function SitesTab({ sites }) {
  const imagesDone = useSiteImages(sites);
  const n = sites.length;
  const loop = n > 1;
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false); // 화면에 뜬 뒤에 앞뒤 복제 슬라이드를 붙임
  const track = useRef(null);
  const paused = useRef(false);
  const settle = useRef(null);

  // 무한 넘김: [마지막 복제, 1, 2, 3, 4, 첫번째 복제] — 복제에 닿으면 진짜 슬라이드로 순간 이동
  const slides = loop && ready ? [sites[n - 1], ...sites, sites[0]] : sites;
  const offset = loop && ready ? 1 : 0;

  useEffect(() => { if (loop) setReady(true); }, [loop]);
  useLayoutEffect(() => {
    const el = track.current;
    if (el && ready) el.scrollLeft = el.clientWidth; // 첫 슬라이드(진짜) 위치에서 시작
  }, [ready]);

  const scrollToPos = (pos) => {
    const el = track.current;
    if (el) el.scrollTo({ left: pos * el.clientWidth, behavior: "smooth" });
  };
  const goTo = (i) => scrollToPos(i + offset);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const pos = Math.round(el.scrollLeft / el.clientWidth);
    setActive(((pos - offset) % n + n) % n);
    if (!offset) return;
    // 넘김이 멈추면 복제 위치인지 확인
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const p = Math.round(el.scrollLeft / el.clientWidth);
      if (p === 0) el.scrollLeft = n * el.clientWidth;
      else if (p === n + 1) el.scrollLeft = el.clientWidth;
    }, 120);
  };

  // 배너 자동 넘김 (손대는 중이거나 '동작 줄이기' 설정이면 멈춤)
  useEffect(() => {
    if (!loop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => {
      if (paused.current || !track.current) return;
      const el = track.current;
      scrollToPos(Math.round(el.scrollLeft / el.clientWidth) + 1);
    }, 4500);
    return () => { clearInterval(t); clearTimeout(settle.current); };
  }, [loop]);

  const pause = () => { paused.current = true; };
  const resume = () => { paused.current = false; };

  return (
    <>
    <WaveBackground />
    {!imagesDone && <div className="pageSpinner" role="status" aria-label="불러오는 중"><span /></div>}
    <section className={"sheet panel" + (imagesDone ? " revealed" : " waiting")}>
      <div className="banner">
        <div className="bannerTrack" ref={track} onScroll={onScroll}
          onTouchStart={pause} onTouchEnd={resume} onMouseEnter={pause} onMouseLeave={resume}>
          {slides.map((s, i) => {
            const Icon = SITE_ICONS[s.icon] || Globe;
            const clone = offset && (i === 0 || i === slides.length - 1);
            return (
              <a key={i + s.url} className={"slide " + (s.icon || "")} href={s.url} target="_blank" rel="noreferrer"
                aria-hidden={clone ? "true" : undefined} tabIndex={clone ? -1 : undefined}>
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

      <h2 className="sec svcTitle">전체 서비스</h2>
      {/* 큰 카드(첫번째) + 왼쪽 세로 카드(두번째) + 오른쪽 가로 카드 2개 — 카드 배경은 통째 이미지 */}
      <ul className="svcGrid">
        {sites.map((s, i) => {
          const Icon = SITE_ICONS[s.icon] || Globe;
          const pos = ["main", "tall", "wide", "wide"][i] || "wide";
          return (
            <li key={s.url} className={pos}>
              <a className={"svc " + pos + " " + (s.icon || "")} href={s.url} target="_blank" rel="noreferrer"
                style={s.cardImage ? { backgroundImage: "url(" + s.cardImage + ")" } : undefined}>
                {pos === "main" && <SiteBadge site={s} />}
                <span className="svcHead">
                  <span className="svcIcon"><Icon size={pos === "main" ? 20 : 17} strokeWidth={1.7} /></span>
                  <strong className="svcName">{s.name}</strong>
                </span>
                {s.desc && <span className="svcDesc">{s.desc}</span>}
                <span className="svcGo">{s.cta || "바로가기"} <ArrowRight size={14} strokeWidth={2.2} /></span>
              </a>
            </li>
          );
        })}
      </ul>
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
        <meta property="og:title" content={card.name + " " + (card.title || "") + " 명함"} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="profile" />
        <meta property="og:image" content={url + "polarbear-logo.png"} />
        <meta name="twitter:card" content="summary" />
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
