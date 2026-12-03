import Head from "next/head";
import { useState } from "react";
import {
  ArrowUpRight, Globe, IdCard, Mail, MapPin, Package,
  Phone, QrCode, Share2, ShoppingBag, Smartphone, Store, UserPlus,
} from "lucide-react";

const STROKE = 1.5;

const TABS = [
  { id: "card", label: "명함", Icon: IdCard },
  { id: "products", label: "제품보기", Icon: Package },
  { id: "sites", label: "사이트", Icon: Globe },
];

const SITE_ICONS = { mall: ShoppingBag, store: Store };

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
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const tel = card.phone ? card.phone.replace(/[^0-9+]/g, "") : "";

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ url }); // 링크만 공유 (미리보기는 og 태그로)
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) { /* 공유 취소 */ }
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
    card.phone && { Icon: Smartphone, label: "휴대폰", text: card.phone, href: "tel:" + tel },
    card.email && { Icon: Mail, label: "이메일", text: card.email, href: "mailto:" + card.email },
    card.address && {
      Icon: MapPin, label: "주소", text: card.address,
      href: "https://map.naver.com/p/search/" + encodeURIComponent(card.address),
    },
  ].filter(Boolean);

  return (
    <article className="sheet">
      <header className="hero">
        <svg className="waves" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 150 C 110 90, 230 200, 400 110" />
          <path d="M0 175 C 130 120, 250 215, 400 140" />
          <path d="M120 0 C 200 60, 300 40, 400 70" />
        </svg>
        {card.company && (
          <div className="heroTop">
            <span className="heroCo">{card.company}</span>
          </div>
        )}

        <div className="who">
          {card.photo ? (
            <img className="avatar" src={card.photo} alt="" />
          ) : (
            <div className="avatar initial" aria-hidden="true">
              <img src="/polarbear-logo.png" alt="" />
            </div>
          )}
          <div className="whoText">
            <h1>
              {card.name}
              {card.title && <span className="titleTag">{card.title}</span>}
            </h1>
          </div>
        </div>
        {card.intro && <p className="intro">{card.intro}</p>}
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
        <button type="button" className="act" onClick={share}>
          <Share2 size={20} strokeWidth={STROKE} />
          <span>{copied ? "링크 복사됨" : "명함 공유"}</span>
        </button>
      </nav>

      {rows.length > 0 && (
        <ul className="info">
          {rows.map(({ Icon, label, text, href }) => {
            const inner = (
              <>
                <Icon size={18} strokeWidth={STROKE} />
                <span className="lbl">{label}</span>
                <span className="val">{text}</span>
              </>
            );
            return (
              <li key={label}>
                {href ? (
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{inner}</a>
                ) : (
                  <div>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="qrwrap">
        <button type="button" className="qrtoggle" onClick={() => setShowQr(!showQr)}>
          <QrCode size={15} strokeWidth={STROKE} />
          {showQr ? "QR 닫기" : "QR 코드 보기"}
        </button>
        {showQr && (
          <div className="qr">
            <div className="qrbox" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </div>
        )}
      </div>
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
                <span className="sicon"><Icon size={22} strokeWidth={STROKE} /></span>
                <span className="stext">
                  <span className="sname">
                    {s.name}
                    {s.desc && <em>{s.desc}</em>}
                  </span>
                  <span className="surl">{s.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
                </span>
                <ArrowUpRight className="sgo" size={18} strokeWidth={STROKE} />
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
        <meta name="theme-color" content="#f3f6f9" />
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
