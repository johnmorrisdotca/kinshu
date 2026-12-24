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
