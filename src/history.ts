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

/** Every spell CLDR records for a country, oldest first. Omit the country for all spells. */
export function tenures(country?: string): readonly Tenure[] {
  return country === undefined ? LIST : (BY_COUNTRY.get(country.toUpperCase()) ?? []);
}

/** Tender spells that have an end date. */
export function former(country: string): readonly Tenure[] {
  return tenures(country).filter((row) => row.tender && row.to !== null);
}

/** Cited replacements of one currency by another. An empty list means none has been checked. */
export function redenominations(country: string): readonly Redenomination[] {
  const code = country.toUpperCase();
  return REDENOMINATIONS.filter((row) => row.country === code);
}

/** Notes or coins a central bank says are no longer legal tender. */
export function withdrawn(country: string): readonly WithdrawnCash[] {
  const code = country.toUpperCase();
  return WITHDRAWN.filter((row) => row.country === code);
}

/** The issuer's own count of note kinds, when a page states one. */
export function noteCensus(country: string): NoteCensus | null {
  return NOTE_CENSUSES.find((row) => row.country === country.toUpperCase()) ?? null;
}
