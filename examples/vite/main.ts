import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
const box = document.querySelector<HTMLElement>("#money")!;
box.style.maxWidth = "480px";
box.textContent = text;
