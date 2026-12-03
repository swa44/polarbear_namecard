import Head from "next/head";
import { useRef, useState } from "react";
import {
  Calculator, Check, ChevronRight, CirclePlay, Globe, Link2, IdCard, Mail, Package,
  Phone, Printer, QrCode, Share2, ShoppingBag, Smartphone, Store, UserPlus,
} from "lucide-react";

const STROKE = 1.5;

const TABS = [
  { id: "card", label: "명함", Icon: IdCard },
  { id: "products", label: "제품보기", Icon: Package },
  { id: "sites", label: "사이트", Icon: Globe },
];

const SITE_ICONS = { mall: ShoppingBag, store: Store, youtube: CirclePlay, calc: Calculator };

function Brand() {
  return (
    <div className="brand">
      <img src="/polarbear-logo.png" alt="" />
      <span>POLARBEAR</span>
    </div>
  );
}

function SectionTitle({ children }) {
  return <h2 className="sec">{children}</h2>;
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

function CardTab({ card, url, qrSvg }) {
  const [shareOpen, setShareOpen] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState("");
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
  async function copyAndToast(text) {
    if (await copyText(text)) {
      setToast("복사되었습니다.");
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(""), 1800);
    }
  }

  const vcardPath = "/api/vcard?u=" + encodeURIComponent(card.slug);

  // 안드로이드(갤럭시): 파일 다운로드 없이 연락처 앱의 "새 연락처" 화면을 정보가 채워진 채로 바로 엶
  //   (ContactsContract.Intents.Insert. 크롬·삼성인터넷·카톡 인앱 모두 intent: 주소 지원)
  //   연락처 앱을 못 열면 browser_fallback_url 로 .vcf 를 받음
  function androidContactIntent() {
    const extras = [
      ["name", card.name],
      ["phone", tel],
      ["company", card.company],
      ["job_title", card.title],
      ["email", card.email],
      ["postal", card.address],
    ].filter(([, v]) => v).map(([k, v]) => "S." + k + "=" + encodeURIComponent(v));
    extras.push("i.phone_type=2"); // 휴대폰
    extras.push("S.browser_fallback_url=" + encodeURIComponent(location.origin + vcardPath));
    return "intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.dir/raw_contact;" +
      extras.join(";") + ";end";
  }

  // 아이폰: .vcf 를 inline 으로 열면 "새로운 연락처" 화면이 바로 뜸 (다운로드 아님)
  //   카톡 인앱 브라우저는 .vcf 를 못 열어서 사파리로 넘김
  function saveContact(e) {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) {
      e.preventDefault();
      location.href = androidContactIntent();
    } else if (/KAKAOTALK/i.test(ua)) {
      e.preventDefault();
      location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(location.origin + vcardPath);
    }
  }

  const rows = [
    card.phone && { Icon: Smartphone, label: "휴대폰", text: card.phone, onClick: () => copyAndToast(card.phone) },
    card.email && { Icon: Mail, label: "이메일", text: card.email, onClick: () => copyAndToast(card.email) },
  ].filter(Boolean);
  // 구분선 아래 회사 정보 (팩스는 data/cards.json 의 fax 를 채우면 나옴)
  const coRows = [
    card.address && { label: "주소", cls: "noIcon", text: card.address, onClick: () => copyAndToast(card.address) },
    card.fax && { Icon: Printer, label: "팩스", cls: "tightIcon", text: card.fax, onClick: () => copyAndToast(card.fax) },
  ].filter(Boolean);
  const renderRows = (list) => list.map(({ Icon, label, text, onClick, cls }) => (
    <li key={label}>
      <button type="button" className={"infoBtn" + (cls ? " " + cls : "")} onClick={onClick}>
        {Icon && <Icon size={18} strokeWidth={STROKE} />}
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
          {(rows.length > 0 || card.address) && <p className="copyHint">번호 · 이메일 · 주소를 누르면 복사돼요</p>}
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
        </nav>
      </div>

      {(card.company || coRows.length > 0) && (
        <div className="coInfo">
          <div className="coLine">
            {card.company && <div className="coName">{card.company}</div>}
            {card.address && (
              <button type="button" className="coAddr" onClick={() => copyAndToast(card.address)}>{card.address}</button>
            )}
          </div>
          {coRows.filter((r) => r.label !== "주소").length > 0 && (
            <ul className="info">{renderRows(coRows.filter((r) => r.label !== "주소"))}</ul>
          )}
        </div>
      )}

      {toast && <div className="toast" role="status">{toast}</div>}
    </article>
  );
}

function ProductsTab({ products }) {
  return (
    <section className="sheet panel">
      <SectionTitle>제품보기</SectionTitle>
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

function SitesTab({ sites }) {
  return (
    <section className="sheet panel">
      <SectionTitle>사이트</SectionTitle>
      <ul className="sites">
        {sites.map((s) => {
          const Icon = SITE_ICONS[s.icon] || Globe;
          return (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">
                <span className={"sicon " + (s.icon || "")}><Icon size={22} strokeWidth={STROKE} /></span>
                <span className="stext">
                  <span className="sname">{s.name}</span>
                </span>
                <span className="sgo"><ChevronRight size={16} strokeWidth={1.75} /></span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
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

      <main className="wrap">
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
