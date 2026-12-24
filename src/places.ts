import { currencies, currency } from "./currency";
import type { AcceptedPlace } from "./types";

// Hand-checked places where a currency is commonly taken and is not legal tender.
// Each row needs a page that states it. An empty list is the honest state until then.
const ACCEPTED: Readonly<Record<string, readonly AcceptedPlace[]>> = {};

const BY_COUNTRY = new Map<string, string[]>();
let indexed = false;

function indexCountries(): void {
  if (indexed) return;
  indexed = true;
  for (const item of currencies()) {
    for (const place of item.tender) {
      const found = BY_COUNTRY.get(place);
      if (found) found.push(item.code);
      else BY_COUNTRY.set(place, [item.code]);
    }
  }
  for (const codes of BY_COUNTRY.values()) codes.sort();
}

/**
 * Alpha-2 codes where this currency is legal tender now.
 *
 * @param code - An ISO 4217 code.
 * @returns Alpha-2 codes; empty for an unknown code.
 * @example
 * ```ts
 * import { tender } from "@johnmorrisdotca/kinshu";
 *
 * console.log(tender("CHF"));
 * ```
 */
export function tender(code: string): readonly string[] {
  return currency(code)?.tender ?? [];
}

/**
 * Currency codes that are legal tender in this country now, in code order.
 *
 * @param country - An alpha-2 code.
 * @returns Currency codes; empty for an unknown place.
 * @example
 * ```ts
 * import { currenciesOf } from "@johnmorrisdotca/kinshu";
 *
 * console.log(currenciesOf("PA"));
 * ```
 */
export function currenciesOf(country: string): readonly string[] {
  indexCountries();
  return BY_COUNTRY.get(country.toUpperCase()) ?? [];
}

/**
 * Places that commonly take it without making it legal tender.
 *
 * @param code - An ISO 4217 code.
 * @returns The recorded places; empty while none has been checked.
 * @example
 * ```ts
 * import { accepted } from "@johnmorrisdotca/kinshu";
 *
 * console.log(accepted("USD"));
 * ```
 */
export function accepted(code: string): readonly AcceptedPlace[] {
  return ACCEPTED[code.toUpperCase()] ?? [];
}
