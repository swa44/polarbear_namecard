import Head from "next/head";
import { useState } from "react";

function Icon({ d, size = 22 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  save: "M12 4v11m0 0-4-4m4 4 4-4M5 20h14",
  share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5",
  map: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  card: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM7 10h4M7 14h7M15.5 10.5h1.5",
  box: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  web: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  arrow: "M9 6l6 6-6 6",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2v2h-2zM18 14h2v2h-2z",
};

const TABS = [
  { id: "card", label: "명함", icon: "card" },
  { id: "products", label: "제품보기", icon: "box" },
  { id: "sites", label: "사이트", icon: "web" },
];

function NotFound() {
  return (
    <main className="wrap">
      <Head>
        <title>폴라베어 명함</title>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <div className="card empty">
        <div className="brand">POLARBEAR</div>
        <p>명함을 찾을 수 없어요.<br />주소를 다시 확인해 주세요.</p>
      </div>
    </main>
  );
}

function CardTab({ card, url, display, qrSvg }) {
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  const tel = card.phone ? card.phone.replace(/[^0-9+]/g, "") : "";
  const desc = [card.company, card.title].filter(Boolean).join(" · ");

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title: card.name + " " + (card.title || "") + " 명함", text: desc, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) { /* 공유 취소 */ }
  }

  const rows = [
    card.phone && { icon: "phone", text: card.phone, href: "tel:" + tel },
    card.email && { icon: "mail", text: card.email, href: "mailto:" + card.email },
    card.address && { icon: "map", text: card.address, href: "https://map.naver.com/p/search/" + encodeURIComponent(card.address) },
  ].filter(Boolean);

  return (
    <article className="card">
      <header className="top">
        <div className="brand">POLARBEAR</div>
        {card.photo ? (
          <img className="avatar" src={card.photo} alt="" />
        ) : (
          <div className="avatar initial" aria-hidden="true">{card.name.slice(-2)}</div>
        )}
        <h1>
          {card.name}
          {card.title && <span className="title"> {card.title}</span>}
        </h1>
        {card.company && <div className="role">{card.company}</div>}
        {card.intro && <p className="intro">{card.intro}</p>}
      </header>

      <nav className="actions">
        {tel && (
          <a href={"tel:" + tel} className="act">
            <Icon d={ICONS.phone} />
            <span>전화걸기</span>
          </a>
        )}
        <a href={"/api/vcard?u=" + encodeURIComponent(card.slug)} className="act primary">
          <Icon d={ICONS.save} />
          <span>연락처 저장</span>
        </a>
        <button type="button" className="act" onClick={share}>
          <Icon d={ICONS.share} />
          <span>{copied ? "주소 복사됨" : "명함 공유"}</span>
        </button>
      </nav>

      {rows.length > 0 && (
        <ul className="rows">
          {rows.map((r) => (
            <li key={r.text}>
              <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                <Icon d={ICONS[r.icon]} />
                <span>{r.text}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="qrwrap">
        <button type="button" className="qrtoggle" onClick={() => setShowQr(!showQr)}>
          <Icon d={ICONS.qr} size={16} />
          {showQr ? "QR 닫기" : "QR 코드 보기"}
        </button>
        {showQr && (
          <div className="qr">
            <div className="qrbox" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <div className="addr">{display}</div>
          </div>
        )}
      </div>
    </article>
  );
}

function ProductsTab({ products }) {
  return (
    <section className="panel">
      <h2>제품보기</h2>
      {products.length === 0 ? (
        <p className="soon">판매 상품을 준비하고 있어요.</p>
      ) : (
        <ul className="products">
          {products.map((p) => {
            const body = (
              <>
                {p.image ? <img src={p.image} alt="" /> : <div className="noimg"><Icon d={ICONS.box} size={32} /></div>}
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
    <section className="panel">
      <h2>사이트</h2>
      <ul className="sites">
        {sites.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer">
              <span className="sicon"><Icon d={ICONS.web} /></span>
              <span className="stext">
                <strong>{s.name}</strong>
                <span>{s.desc ? s.desc + " · " : ""}{s.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
              </span>
              <Icon d={ICONS.arrow} size={18} />
            </a>
          </li>
        ))}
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
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={card.name + " " + (card.title || "") + " 명함"} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
      </Head>

      <main className="wrap">
        {tab === "card" && <CardTab {...props} />}
        {tab === "products" && <ProductsTab products={props.products || []} />}
        {tab === "sites" && <SitesTab sites={props.sites || []} />}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? "on" : ""}
            onClick={() => { setTab(t.id); window.scrollTo(0, 0); }}>
            <Icon d={ICONS[t.icon]} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
