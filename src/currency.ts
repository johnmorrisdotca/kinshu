import { CURRENCY_ROWS } from "./data/currencies.data";
import { expandCurrency } from "./rows";
import type { Currency } from "./types";

export { type CurrencyTag, type CurrencyTagId, TAGS } from "./tags";

const LIST: readonly Currency[] = CURRENCY_ROWS.map(expandCurrency);
const BY_CODE = new Map(LIST.map((item) => [item.code, item]));

/**
 * Every currency a country uses now, in code order.
 *
 * @returns The currencies, in code order.
 * @example
 * ```ts
 * import { currencies } from "@johnmorrisdotca/kinshu";
 *
 * console.log(currencies().length);
 * ```
 */
export function currencies(): readonly Currency[] {
  return LIST;
}

/**
 * One currency, or null when the code is not a current tender currency.
 *
 * @param code - An ISO 4217 code, in either case.
 * @returns The currency, or null for a code no place uses now.
 * @example
 * ```ts
 * import { currency } from "@johnmorrisdotca/kinshu";
 *
 * console.log(currency("CAD")?.name.ja);
 * ```
 */
export function currency(code: string): Currency | null {
  return BY_CODE.get(code.toUpperCase()) ?? null;
}

/**
 * Whether a code is a current tender currency.
 *
 * @param code - An ISO 4217 code, in either case.
 * @returns True when a place uses that currency now.
 * @example
 * ```ts
 * import { isCurrencyCode } from "@johnmorrisdotca/kinshu";
 *
 * console.log(isCurrencyCode("JPY"), isCurrencyCode("FRF"));
 * ```
 */
export function isCurrencyCode(code: string): boolean {
  return BY_CODE.has(code.toUpperCase());
}
