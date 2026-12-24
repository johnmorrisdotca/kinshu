// The demo's "Put it in your page": kazoku-ui's embed panel, filled with this package's choices and code.
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import { CASH, cashBreakdown, currencies, currency, fromMinor, tender } from "@johnmorrisdotca/kinshu";
import { embedAddress, LEAD, snippet, USUAL } from "./snippets.js";

const panel = document.getElementById("embed-panel");
const view = document.getElementById("embed-view");
const amount = document.getElementById("embed-amount");
const lang = () => (document.documentElement.lang === "ja" ? "ja" : "en");
const choices = { ...USUAL };
const now = () => ({ ...choices, lang: lang() });
const GROUPS = { en: ["With notes and coins", "Others"], ja: ["内訳がある通貨", "そのほか"] };

/** The picture the code makes: the text it writes into the page. */
function preview() {
  const at = now();
  let text;
  if (at.view === "map") {
    const regions = new Intl.DisplayNames([at.lang], { type: "region" });
    text = tender(at.currency).map((code) => regions.of(code)).join(at.lang === "ja" ? "、" : ", ");
  } else {
    const { exponent } = currency(at.currency);
    const { cashMinor, pieces } = cashBreakdown(at.amount, at.currency);
    const money = new Intl.NumberFormat("en", { style: "currency", currency: at.currency });
    const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
    text = `${LEAD[at.lang]} ${money.format(fromMinor(cashMinor, exponent))}${at.lang === "ja" ? "：" : ": "}${list}`;
  }
  // The panel draws the picture inside its own shadow, where the page's stylesheet does not reach.
  const box = document.createElement("p");
  box.style.cssText = "margin: 0; padding: 16px; font-size: 26px; line-height: 1.4; overflow-wrap: anywhere";
  box.textContent = text;
  return box;
}

function items() {
  const [withCash, others] = GROUPS[lang()];
  return currencies()
    .filter((item) => choices.view === "map" || item.code in CASH)
    .map((item) => ({
      id: item.code,
      label: `${item.code} ${item.name[lang()]}`,
      group: choices.view === "map" ? (item.code in CASH ? withCash : others) : undefined,
      words: `${item.name.en} ${item.name.ja}`,
    }));
}

function refresh() {
  panel.setAttribute("lang", lang());
  for (const button of view.children) button.setAttribute("aria-pressed", String(button.dataset.value === choices.view));
  amount.disabled = choices.view === "map";
  panel.items = items();
  panel.value = choices.currency;
  panel.openHref = embedAddress(now(), "");
  panel.update();
}

for (const button of view.children)
  button.addEventListener("click", () => {
    choices.view = button.dataset.value;
    if (choices.view === "cash" && !(choices.currency in CASH)) choices.currency = USUAL.currency;
    refresh();
  });
amount.addEventListener("input", () => {
  const value = amount.valueAsNumber;
  if (!Number.isFinite(value) || value < 0 || value > 1e12) return;
  choices.amount = value;
  refresh();
});
panel.addEventListener("kazoku-embedchange", ({ detail }) => {
  if (detail.reason !== "pick" || detail.value === choices.currency) return;
  choices.currency = detail.value;
  refresh();
});

panel.generate = ({ kind, size, preview: picture }) => snippet(kind, { ...now(), size }, picture ? "" : undefined);
panel.preview = ({ kind }) => (kind === "iframe" ? undefined : preview());
panel.labels = { node: "Node" };
panel.credits = () =>
  lang() === "ja"
    ? "通貨のデータ：Unicode CLDR（Unicode-3.0）。Kinshu は MIT ライセンスです。"
    : "Currency data: Unicode CLDR (Unicode-3.0). Kinshu is MIT licensed.";
new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ["lang"] });
refresh();
