import "@johnmorrisdotca/chizu/element/define";
import "@johnmorrisdotca/hata/element/define";
import { country } from "@johnmorrisdotca/kuni";
import {
  bitcoinLaws,
  cashBreakdown,
  currencies,
  currenciesOf,
  fromMinor,
  issueStanding,
  issues,
  noteCensus,
  quote,
  redenominations,
  tender,
  tenures,
  withdrawn,
} from "@johnmorrisdotca/kinshu";
import { dressMap } from "./map.js";
import { money as amountText } from "./money.js";
import { SENTENCES, WORDS } from "./words.js";

const $ = (id) => document.getElementById(id);
const list = currencies();
const TOP = ["USD", "EUR", "JPY", "GBP", "CAD", "CNY", "AUD", "CHF"];
const byCode = new Map(list.map((item) => [item.code, item]));
const STANDINGS = ["issued", "tender", "honoured", "unknown", "before", "ended"];
const PLACES = [...new Set(tenures().map((row) => row.country))].filter((code) => country(code));

const currencySelect = $("currency");
const amount = $("amount");
const yearInput = $("year");
const countrySelect = $("country");
const flag = $("flag");
const title = $("record-title");
const deck = $("deck");
const result = $("result");
const money = $("money");
const map = $("map");
const note = $("note");
const lawNote = $("law-note");
const choicesBox = $("choices");
const historyBody = $("history");
map.options = { fit: false };
const chosenPlace = () => {
  if (mode === "quiz") return question?.country;
  if (mode === "history") return historyCountry;
  return mode === "law" ? lawCountry : pointed;
};
const ring = dressMap(map, () => paintCodes, chosenPlace);

let mode = "cash";
let part = "money";
let pointed = null;
let pressed = null;
let paintCodes = [];
let asked = 0;
let correctCount = 0;
let question = null;
let historyCountry = "CA";
let lawCountry = null;

const language = window.familyLanguage({ id: "kinshu", words: WORDS, onChange: () => relabel() });
const say = () => SENTENCES[language.lang];
const currencyName = (code) => byCode.get(code)?.name[language.lang] ?? code;
const placeName = (code) => country(code)?.name[language.lang] ?? code;
const exponentOf = (code) => quote(code)?.exponent ?? 2;

function moneyName(code) {
  try {
    return new Intl.DisplayNames([language.lang], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function button(text, attributes = {}) {
  const el = element("button", text);
  el.type = "button";
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return el;
}

function fillSelect() {
  const value = currencySelect.value || "JPY";
  const group = (label, items) => {
    const box = document.createElement("optgroup");
    box.label = label;
    for (const item of items) {
      const mark = quote(item.code)?.cash === null ? "" : say().cashMark;
      box.append(new Option(`${item.code} ${item.name[language.lang]}${mark}`, item.code));
    }
    return box;
  };
  currencySelect.replaceChildren(group(say().common, TOP.map((code) => byCode.get(code))), group(say().all, list));
  currencySelect.value = value;
}

function fillCountries() {
  const sorted = [...PLACES].sort((a, b) => placeName(a).localeCompare(placeName(b), language.lang));
  countrySelect.replaceChildren(...sorted.map((code) => new Option(placeName(code), code)));
  countrySelect.value = historyCountry;
}

function pressCurrency() {
  for (const one of $("common").children) one.setAttribute("aria-pressed", String(one.value === currencySelect.value));
}

const primary = (codes) => codes.slice().sort((a, b) => tender(a).length - tender(b).length || a.localeCompare(b))[0];
const ordered = (codes) => [primary(codes), ...codes.filter((code) => code !== primary(codes))];

function setHeading(text, under, countryCode) {
  flag.hidden = !countryCode;
  if (countryCode) flag.setAttribute("code", countryCode);
  else flag.removeAttribute("code");
  title.textContent = text;
  deck.textContent = under;
}

function paint(codes) {
  const next = codes.join(" ");
  paintCodes = codes;
  if (map.getAttribute("highlight") !== next) map.setAttribute("highlight", next);
}

function applyPaint(codes) {
  const want = new Set(codes);
  const svg = map.shadowRoot?.querySelector("svg");
  if (!svg) return;
  for (const node of svg.querySelectorAll(".cz-region")) {
    const on = want.has(node.dataset.code);
    node.classList.toggle("cz-tone-selected", on);
    if (on) node.dataset.tone = "selected";
    else node.removeAttribute("data-tone");
  }
  ring();
}

function renderCash(code) {
  const places = [...tender(code)];
  const focus = pointed && places.includes(pointed) ? pointed : places.length === 1 ? places[0] : null;
  if (focus) setHeading(placeName(focus), currencyName(code), focus);
  else setHeading(currencyName(code), say().legalIn(places.length), null);
  const value = Number(amount.value);
  const broken = Number.isFinite(value) ? cashBreakdown(value, code) : null;
  money.replaceChildren();
  if (broken === null) {
    result.textContent = say().noCash(code, places.length);
  } else {
    const exponent = exponentOf(code);
    const digits = { minimumFractionDigits: exponent, maximumFractionDigits: exponent };
    const paid = fromMinor(broken.cashMinor, exponent);
    const cash = amountText(paid, code, digits);
    result.textContent = value === paid ? say().cash(cash) : say().rounded(amountText(value, code, { ...digits, maximumFractionDigits: 6 }), cash);
    for (const piece of broken.pieces) {
      const row = element("li");
      row.append(element("span", say().piece(say()[piece.kind], fromMinor(piece.minor, exponent), code)), element("strong", `× ${piece.count}`));
      money.append(row);
    }
  }
  note.textContent = say().cashHint;
}

function drawCash() {
  pointed = null;
  pressCurrency();
  paint([...tender(currencySelect.value)]);
  renderCash(currencySelect.value);
}

function showCountry(countryCode) {
  if (mode !== "cash") return;
  const codes = currenciesOf(countryCode);
  if (codes.length === 0) return;
  const code = primary(codes);
  if (countryCode === pointed && currencySelect.value === code) return;
  pointed = countryCode;
  currencySelect.value = code;
  pressCurrency();
  paintCodes = [...tender(code)];
  applyPaint(paintCodes);
  renderCash(code);
  if (codes.length > 1) deck.textContent = say().also(currencyName(code), codes.filter((item) => item !== code).map(currencyName));
}

function countryAt(x, y) {
  const hit = map.shadowRoot?.elementFromPoint(x, y);
  const node = hit?.closest?.(".cz-region");
  if (!node || node.classList.contains("cz-inset")) return null;
  return node.dataset.code ?? null;
}

const ratioText = (ratio) => new Intl.NumberFormat("en", { maximumFractionDigits: 10 }).format(ratio);
const historyYear = () => (/^\d{4}$/.test(yearInput.value) ? yearInput.value : "1980");

function tenureCovers(row, year) {
  if (!row.tender) return false;
  if (row.from && row.from > `${year}-12-31`) return false;
  return !(row.to && row.to < `${year}-01-01`);
}

function spanText(issue) {
  if (issue.asOf) return say().listed(issue.asOf.slice(0, 4));
  const end = issue.issuedTo ?? issue.tenderTo ?? say().now;
  return issue.from ? `${issue.from} – ${end}` : end;
}

function issueName(issue) {
  if (language.lang === "en" && !/^[\d.,]+( dollar)? (note|coin)$/.test(issue.name)) return issue.name;
  return say().piece(say()[issue.kind], fromMinor(issue.minor, exponentOf(issue.code)), issue.code);
}

function addGroup(heading, entries) {
  if (entries.length === 0) return;
  const items = element("ul", undefined, "rows");
  for (const entry of entries) {
    const row = element("li");
    if (entry.detail) row.title = entry.detail;
    row.append(element("span", entry.name), element("span", entry.when, "when"));
    items.append(row);
  }
  historyBody.append(element("h3", heading), items);
}

function drawHistory(countryCode) {
  result.textContent = "";
  const same = countryCode === historyCountry && paintCodes.join() === countryCode;
  historyCountry = countryCode;
  countrySelect.value = countryCode;
  const year = historyYear();
  const rows = [...tenures(countryCode)].reverse();
  if (!same) paint([countryCode]);
  const active = rows.filter((row) => tenureCovers(row, year));
  setHeading(placeName(countryCode), active.length === 0 ? say().noTender(year) : active.map((row) => say().inYear(moneyName(row.code), year)).join(" · "), countryCode);
  historyBody.replaceChildren();
  if (part === "currencies") {
    addGroup(WORDS[language.lang].partCurrencies, rows.map((row) => ({
      name: `${moneyName(row.code)} (${row.code})`,
      when: `${row.from ?? "…"} – ${row.to ?? say().now}${row.tender ? "" : say().notTender}`,
    })));
  } else if (part === "money") {
    for (const standing of STANDINGS) {
      const entries = [];
      for (const row of active) {
        for (const issue of issues(row.code)) {
          if (issueStanding(issue, year) !== standing) continue;
          entries.push({ name: active.length > 1 ? `${row.code} ${issueName(issue)}` : issueName(issue), when: spanText(issue), detail: issue.note });
        }
      }
      addGroup(say().standings[standing], entries);
    }
    if (active.some((row) => issues(row.code).some((issue) => issue.asOf && issueStanding(issue, year) === "unlisted"))) {
      historyBody.append(element("p", say().unlisted));
    }
  } else {
    const stories = [];
    for (const row of redenominations(countryCode)) {
      stories.push([say().redenomination(moneyName(row.to), ratioText(row.ratio), moneyName(row.from), row.on), row.note]);
    }
    for (const row of withdrawn(countryCode)) stories.push([say().withdrawn(row.name, row.on), row.note]);
    const census = noteCensus(countryCode);
    if (census) stories.push(["", census.note]);
    for (const [lead, source] of stories) {
      const line = element("p", lead ? `${lead} ` : "");
      const words = element("span", source);
      words.lang = "en";
      line.append(words);
      historyBody.append(line);
    }
    if (stories.length > 0 && language.lang === "ja") historyBody.append(element("p", WORDS.ja.englishOnly, "english"));
  }
  if (historyBody.childElementCount === 0) historyBody.append(element("p", rows.length === 0 ? say().noSpell : say().nothing));
  $("list-note").hidden = part !== "money" || active.length === 0;
  note.textContent = say().historyHint;
}

function drawLaw(countryCode) {
  const laws = bitcoinLaws();
  const focus = laws.find((law) => law.country === countryCode) ?? laws[0] ?? null;
  lawCountry = focus?.country ?? null;
  paint(laws.map((law) => law.country));
  $("laws").replaceChildren(...laws.map((law) => {
    const one = button(placeName(law.country), { "aria-pressed": String(law.country === lawCountry) });
    one.addEventListener("click", () => drawLaw(law.country));
    return one;
  }));
  if (focus) setHeading(placeName(focus.country), say().status[focus.status] ?? focus.status, focus.country);
  else setHeading(WORDS[language.lang].tabLaw, say().noLaw, null);
  lawNote.textContent = focus?.note ?? "";
  result.textContent = "";
  note.textContent = say().lawHint;
}

function focusLaw(countryCode) {
  if (countryCode !== lawCountry && bitcoinLaws().some((law) => law.country === countryCode)) drawLaw(countryCode);
}

const quizPool = () => [...new Set(list.flatMap((item) => item.tender))].filter((code) => currenciesOf(code).length > 0);

function shuffle(items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function choiceCodes(correctCodes) {
  const banned = new Set(correctCodes);
  const common = TOP.filter((code) => !banned.has(code));
  const rest = list.map((item) => item.code).filter((code) => !banned.has(code) && !TOP.includes(code));
  return shuffle([primary(correctCodes), ...[...shuffle(common), ...shuffle(rest)].slice(0, 3)]);
}

function ask() {
  const pool = quizPool();
  let countryCode = pool[Math.floor(Math.random() * pool.length)];
  while (pool.length > 1 && countryCode === question?.country) countryCode = pool[Math.floor(Math.random() * pool.length)];
  question = { country: countryCode, choices: choiceCodes(currenciesOf(countryCode)), picked: null };
  drawQuiz();
}

function drawQuiz() {
  const { country: countryCode, choices, picked } = question;
  const codes = currenciesOf(countryCode);
  const right = codes.includes(picked);
  if (picked === null) {
    setHeading(placeName(countryCode), say().which, countryCode);
    result.textContent = asked === 0 ? "" : say().score(correctCount, asked);
    paint([countryCode]);
  } else {
    const sentence = say().uses(placeName(countryCode), ordered(codes).map(currencyName));
    setHeading(placeName(countryCode), right ? say().correct(sentence) : sentence, countryCode);
    result.textContent = say().score(correctCount, asked);
    paint([...tender(primary(codes))]);
  }
  note.textContent = say().quizHint;
  choicesBox.replaceChildren(...choices.map((code) => {
    const mark = picked === null ? null : codes.includes(code) ? "right" : code === picked ? "wrong" : null;
    const choice = button(`${code} ${currencyName(code)}${mark === "right" ? " ✓" : mark === "wrong" ? " ✗" : ""}`, { "data-code": code });
    choice.className = "fam-button";
    if (mark) choice.dataset.mark = mark;
    choice.disabled = picked !== null;
    choice.addEventListener("click", () => grade(code));
    return choice;
  }));
}

function grade(picked) {
  if (question.picked !== null || mode !== "quiz") return;
  question.picked = picked;
  asked += 1;
  if (currenciesOf(question.country).includes(picked)) correctCount += 1;
  drawQuiz();
  $("next").focus();
}

function draw() {
  if (mode === "law") drawLaw(lawCountry);
  else if (mode === "quiz") drawQuiz();
  else if (mode === "history") drawHistory(historyCountry);
  else drawCash();
}

function show(next) {
  mode = next;
  for (const tab of document.querySelectorAll("[data-view]")) {
    const on = tab.dataset.view === next;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
  }
  $("view").setAttribute("aria-labelledby", `tab-${next}`);
  for (const el of document.querySelectorAll("[data-for]")) el.hidden = el.dataset.for !== next;
  $("law-english").hidden = next !== "law" || language.lang !== "ja";
  if (next === "quiz") ask();
  else draw();
}

function relabel() {
  fillSelect();
  fillCountries();
  for (const one of $("common").children) one.title = currencyName(one.value);
  map.setAttribute("lang", language.lang);
  const docs = document.querySelector('[data-say="pageDocs"]');
  docs?.setAttribute("href", language.lang === "ja" ? "docs/ja/index.html" : "docs/index.html");
  $("law-english").hidden = mode !== "law" || language.lang !== "ja";
  draw();
}

$("common").append(...TOP.map((code) => {
  const one = button(code, { value: code });
  one.addEventListener("click", () => {
    currencySelect.value = code;
    drawCash();
  });
  return one;
}));

const tabs = [...document.querySelectorAll("[data-view]")];
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => show(tab.dataset.view));
  tab.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const to = tabs[(index + step + tabs.length) % tabs.length];
    to.focus();
    show(to.dataset.view);
  });
}
for (const one of $("parts").children) {
  one.addEventListener("click", () => {
    part = one.dataset.part;
    for (const other of $("parts").children) other.setAttribute("aria-pressed", String(other === one));
    historyBody.scrollTop = 0;
    drawHistory(historyCountry);
  });
}
yearInput.addEventListener("input", () => drawHistory(historyCountry));
countrySelect.addEventListener("change", () => drawHistory(countrySelect.value));
$("next").addEventListener("click", ask);
currencySelect.addEventListener("change", drawCash);
amount.addEventListener("input", () => renderCash(currencySelect.value));

function choose(code) {
  if (mode === "history") {
    if (code !== historyCountry && PLACES.includes(code)) drawHistory(code);
  } else if (mode === "law") focusLaw(code);
  else showCountry(code);
}

map.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  pressed = { x: event.clientX, y: event.clientY };
});
map.addEventListener("pointermove", (event) => {
  if (event.buttons !== 0) return;
  const code = countryAt(event.clientX, event.clientY);
  if (code) choose(code);
});
function pickCountry(event) {
  if (event.button !== 0) return;
  const code = countryAt(event.clientX, event.clientY);
  if (code) choose(code);
}
map.addEventListener("pointerup", (event) => {
  if (pressed === null) return;
  const moved = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
  pressed = null;
  if (moved <= 5) pickCountry(event);
});
map.addEventListener("click", pickCountry);
map.addEventListener("chizu-select", (event) => {
  if (event.detail?.code) choose(event.detail.code);
});
map.addEventListener("chizu-view", () => {
  if (paintCodes.length > 0) applyPaint(paintCodes);
});

const followTheme = () => {
  const theme = document.documentElement.dataset.theme;
  for (const one of document.querySelectorAll("chizu-map")) {
    if (theme === "light" || theme === "dark") one.setAttribute("theme", theme);
    else one.removeAttribute("theme");
  }
};
new MutationObserver(followTheme).observe(document.documentElement, { attributeFilter: ["data-theme"] });
followTheme();

fillSelect();
currencySelect.value = "JPY";
relabel();
document.documentElement.dataset.ready = "true";
