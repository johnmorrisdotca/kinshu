// The embed page: the cash breakdown or the map of the one currency its address names.
import "@johnmorrisdotca/chizu/element/define";
import { cashBreakdown, currency, fromMinor, isCurrencyCode, tender } from "@johnmorrisdotca/kinshu";
import { SENTENCES, WORDS } from "./words.js";

const asked = new URLSearchParams(location.search);
const lang = asked.get("lang") === "ja" ? "ja" : "en";
const say = SENTENCES[lang];
document.documentElement.lang = lang;
const theme = asked.get("theme");
if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;

const given = asked.get("currency") ?? "";
const code = /^[A-Z]{3}$/.test(given) && isCurrencyCode(given) ? given : "JPY";
const item = currency(code);
const view = asked.get("view") === "map" ? "map" : "cash";
const written = asked.get("amount") ?? "";
const amount = /^\d{1,12}(\.\d{1,6})?$/.test(written) ? Number(written) : 12345;

const title = `${code} ${item.name[lang]}`;
document.title = title;
document.getElementById("title").textContent = title;
const result = document.getElementById("result");

if (view === "map") {
  const places = [...tender(code)];
  result.textContent = say.legalIn(places.length);
  const map = document.getElementById("map");
  map.options = { fit: false };
  map.setAttribute("lang", lang);
  if (theme === "light" || theme === "dark") map.setAttribute("theme", theme);
  map.setAttribute("highlight", places.join(" "));
  map.setAttribute("label", `${title}: ${WORDS[lang].embedMap}`);
  const hideSays = () => {
    const says = map.shadowRoot?.querySelector(".czm-says");
    if (says) says.hidden = true;
  };
  map.addEventListener("chizu-load", hideSays);
  map.addEventListener("chizu-view", hideSays);
  map.hidden = false;
} else {
  const broken = cashBreakdown(amount, code);
  if (broken === null) result.textContent = say.noCash(code, tender(code).length);
  else {
    const { exponent } = item;
    result.textContent = say.cash(fromMinor(broken.exactMinor, exponent), fromMinor(broken.cashMinor, exponent));
    for (const piece of broken.pieces) {
      const row = document.createElement("li");
      const name = document.createElement("span");
      name.textContent = say.piece(say[piece.kind], fromMinor(piece.minor, exponent));
      const count = document.createElement("strong");
      count.textContent = `× ${piece.count}`;
      row.append(name, count);
      document.getElementById("money").append(row);
    }
  }
}
document.documentElement.dataset.ready = "true";
