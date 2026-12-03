import Head from "next/head";
import { useState } from "react";

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  sms: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  save: "M12 4v11m0 0-4-4m4 4 4-4M5 20h14",
  share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M12 3v13M7 8l5-5 5 5",
  map: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  web: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z",
  chat: "M12 4c4.9 0 9 3.1 9 7s-4.1 7-9 7c-.8 0-1.6-.1-2.4-.3L5 20l1.2-3.6C4.2 15.1 3 13.2 3 11c0-3.9 4.1-7 9-7z",
};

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

export default function CardPage({ card, url, display, qrSvg }) {
  const [showQr, setShowQr] = useState(false);
  const [copied, setCopied] = useState(false);
  if (!card) return <NotFound />;

  const tel = card.phone ? card.phone.replace(/[^0-9+]/g, "") : "";
  const desc = [card.company, card.title].filter(Boolean).join(" · ");

  async function share() {
    const data = { title: card.name + " 명함", text: desc, url };
    try {
      if (navigator.share) return await navigator.share(data);
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) { /* 공유 취소 */ }
  }

  const actions = [
    tel && { href: "tel:" + tel, label: "전화", icon: "phone" },
    tel && { href: "sms:" + tel, label: "문자", icon: "sms" },
    card.email && { href: "mailto:" + card.email, label: "메일", icon: "mail" },
    { href: "/api/vcard?u=" + encodeURIComponent(card.slug), label: "연락처 저장", icon: "save", primary: true },
  ].filter(Boolean);

  const rows = [
    card.phone && { icon: "phone", text: card.phone, href: "tel:" + tel },
    card.email && { icon: "mail", text: card.email, href: "mailto:" + card.email },
    card.address && { icon: "map", text: card.address, href: "https://map.naver.com/p/search/" + encodeURIComponent(card.address) },
    card.website && { icon: "web", text: card.website.replace(/^https?:\/\//, "").replace(/\/$/, ""), href: card.website },
    card.kakao && { icon: "chat", text: "카카오톡", href: card.kakao },
  ].filter(Boolean);

  return (
    <main className="wrap">
      <Head>
        <title>{card.name + " | " + (card.company || "명함")}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="robots" content="noindex, nofollow" />
        <meta property="og:title" content={card.name + " 명함"} />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
      </Head>

      <article className="card">
        <header className="top">
          <div className="brand">POLARBEAR</div>
          {card.photo ? (
            <img className="avatar" src={card.photo} alt="" />
          ) : (
            <div className="avatar initial" aria-hidden="true">{card.name.slice(-2)}</div>
          )}
          <h1>{card.name}</h1>
          {card.nameEn && <div className="en">{card.nameEn}</div>}
          {desc && <div className="role">{desc}</div>}
          {card.intro && <p className="intro">{card.intro}</p>}
        </header>

        <nav className="actions">
          {actions.map((a) => (
            <a key={a.label} href={a.href} className={a.primary ? "act primary" : "act"}>
              <Icon d={ICONS[a.icon]} />
              <span>{a.label}</span>
            </a>
          ))}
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

        <footer className="foot">
          <button type="button" onClick={() => setShowQr(!showQr)}>{showQr ? "QR 닫기" : "QR 코드"}</button>
          <button type="button" onClick={share}>
            <Icon d={ICONS.share} />
            {copied ? "주소 복사됨" : "공유"}
          </button>
        </footer>

        {showQr && (
          <div className="qr">
            <div className="qrbox" dangerouslySetInnerHTML={{ __html: qrSvg }} />
            <div className="addr">{display}</div>
          </div>
        )}
      </article>
    </main>
  );
}
