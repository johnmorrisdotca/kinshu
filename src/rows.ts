import type { Currency, CurrencyRow } from "./types";

export type { CurrencyRow };

export function expandCurrency(row: CurrencyRow): Currency {
  const [code, en, ja, fr, symbol, exponent, cashStep, tender, tags] = row;
  return { code, name: { en, ja, fr }, symbol, exponent, cashStep, tender, tags };
}
