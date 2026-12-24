import { TENURE_ROWS } from "./data/tenures.data";
import { NOTE_CENSUSES, REDENOMINATIONS, WITHDRAWN } from "./historyFacts";
import type { NoteCensus, Redenomination, Tenure, WithdrawnCash } from "./types";

const LIST: readonly Tenure[] = TENURE_ROWS.map(([country, code, from, to, tender, tags]) => ({
  country, code, from, to, tender, tags,
}));
const BY_COUNTRY = new Map<string, Tenure[]>();
for (const tenure of LIST) {
  const list = BY_COUNTRY.get(tenure.country) ?? [];
  list.push(tenure);
  BY_COUNTRY.set(tenure.country, list);
}

/**
 * Every spell CLDR records for a country, oldest first. Omit the country for all spells.
 *
 * @param country - An alpha-2 code. Leave it out for every place.
 * @returns The spells; empty for an unknown place.
 * @example
 * ```ts
 * import { tenures } from "@johnmorrisdotca/kinshu";
 *
 * console.log(tenures("FR").map((row) => row.code));
 * ```
 */
export function tenures(country?: string): readonly Tenure[] {
  return country === undefined ? LIST : (BY_COUNTRY.get(country.toUpperCase()) ?? []);
}

/**
 * Tender spells that have an end date.
 *
 * @param country - An alpha-2 code.
 * @returns The ended spells.
 * @example
 * ```ts
 * import { former } from "@johnmorrisdotca/kinshu";
 *
 * console.log(former("FR").map((row) => row.code));
 * ```
 */
export function former(country: string): readonly Tenure[] {
  return tenures(country).filter((row) => row.tender && row.to !== null);
}

/**
 * Cited replacements of one currency by another. An empty list means none has been checked.
 *
 * @param country - An alpha-2 code.
 * @returns The checked replacements.
 * @example
 * ```ts
 * import { redenominations } from "@johnmorrisdotca/kinshu";
 *
 * console.log(redenominations("FR")[0]?.ratio);
 * ```
 */
export function redenominations(country: string): readonly Redenomination[] {
  const code = country.toUpperCase();
  return REDENOMINATIONS.filter((row) => row.country === code);
}

/**
 * Notes or coins a central bank says are no longer legal tender.
 *
 * @param country - An alpha-2 code.
 * @returns The withdrawn notes and coins recorded for it.
 * @example
 * ```ts
 * import { withdrawn } from "@johnmorrisdotca/kinshu";
 *
 * console.log(withdrawn("MX").map((row) => row.name));
 * ```
 */
export function withdrawn(country: string): readonly WithdrawnCash[] {
  const code = country.toUpperCase();
  return WITHDRAWN.filter((row) => row.country === code);
}

/**
 * The issuer's own count of note kinds, when a page states one.
 *
 * @param country - An alpha-2 code.
 * @returns The count, or null when no page states one.
 * @example
 * ```ts
 * import { noteCensus } from "@johnmorrisdotca/kinshu";
 *
 * console.log(noteCensus("JP")?.valid);
 * ```
 */
export function noteCensus(country: string): NoteCensus | null {
  return NOTE_CENSUSES.find((row) => row.country === country.toUpperCase()) ?? null;
}
