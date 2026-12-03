import QRCode from "qrcode";
import { cardUrl, cardUrlDisplay, getCard } from "./cards";
import products from "../data/products.json";
import sites from "../data/sites.json";

export async function cardProps(slug, res) {
  const card = getCard(slug);
  if (!card) {
    if (res) res.statusCode = 404;
    return { props: { card: null } };
  }
  const url = cardUrl(card.slug);
  const qrSvg = await QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M" });
  return {
    props: { card, url, display: cardUrlDisplay(card.slug), qrSvg, products, sites },
  };
}
