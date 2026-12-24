import { fromMinor } from "@johnmorrisdotca/kinshu";

// An amount with the currency's own sign and separators, the same in either language. The baht's own sign is the narrow one.
export const money = (value, code, options) =>
  new Intl.NumberFormat("en", {
    style: "currency",
    currency: code,
    currencyDisplay: code === "THB" ? "narrowSymbol" : "symbol",
    ...options,
  }).format(value);

// A note's or coin's value as each language names it: the sign in English, the unit's name in Japanese.
export const pieceValue = (lang, value, code) =>
  lang === "ja"
    ? new Intl.NumberFormat("ja", { style: "currency", currency: code, currencyDisplay: "name", minimumFractionDigits: 0 }).format(value)
    : money(value, code, { trailingZeroDisplay: "stripIfInteger" });

// The sentence for an amount paid in cash, and a row for each note and coin of its breakdown.
export function cashAnswer(say, amount, { code, exponent }, { cashMinor, pieces }) {
  const digits = { minimumFractionDigits: exponent, maximumFractionDigits: exponent };
  const paid = fromMinor(cashMinor, exponent);
  const cash = money(paid, code, digits);
  const sentence = amount === paid ? say.cash(cash) : say.rounded(money(amount, code, { ...digits, maximumFractionDigits: 6 }), cash);
  const rows = pieces.map((piece) => {
    const row = document.createElement("li");
    const name = document.createElement("span");
    name.textContent = say.piece(say[piece.kind], fromMinor(piece.minor, exponent), code);
    const count = document.createElement("strong");
    count.textContent = `× ${piece.count}`;
    row.append(name, count);
    return row;
  });
  return { sentence, rows };
}
