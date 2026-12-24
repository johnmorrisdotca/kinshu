import { currencies, currency } from "./currency";
import { tenures } from "./history";
import { REDENOMINATIONS, WITHDRAWN } from "./historyFacts";
import { issues } from "./issues";
import { type CurrencyTagId, TAGS } from "./tags";
import type { Currency, Issue, Redenomination, Tenure, WithdrawnCash } from "./types";

/**
 * One record found, and what kind it is.
 *
 * @example
 * ```ts
 * import { findCurrencyRecords, type CurrencyRecordMatch } from "@johnmorrisdotca/kinshu";
 *
 * const match: CurrencyRecordMatch | undefined = findCurrencyRecords("yen")[0];
 * console.log(match?.kind);
 * ```
 */
export type CurrencyRecordMatch =
  | { readonly kind: "currency"; readonly record: Currency }
  | { readonly kind: "tenure"; readonly record: Tenure }
  | { readonly kind: "issue"; readonly record: Issue }
  | { readonly kind: "withdrawal"; readonly record: WithdrawnCash }
  | { readonly kind: "redenomination"; readonly record: Redenomination };

/**
 * What to narrow a search by.
 *
 * @example
 * ```ts
 * import { findCurrencyRecords, type CurrencySearchOptions } from "@johnmorrisdotca/kinshu";
 *
 * const options: CurrencySearchOptions = { kind: "issue", code: "JPY" };
 * console.log(findCurrencyRecords("", options).length);
 * ```
 */
export interface CurrencySearchOptions {
  readonly kind?: CurrencyRecordMatch["kind"];
  /** Match either currency code on a redenomination. */
  readonly code?: string;
  /** Match a recorded place code. Issues carry a currency code only. */
  readonly country?: string;
  /** Match any of these tags, including inherited tags. */
  readonly tag?: CurrencyTagId | readonly CurrencyTagId[];
}

interface SearchEntry {
  match: CurrencyRecordMatch;
  codes: readonly string[];
  countries: readonly string[];
  exact: readonly string[];
  words: readonly string[];
  tagWords: readonly string[];
}

function normalize(text: string): string {
  return text.normalize("NFKC").toLowerCase().normalize("NFD")
    .replace(/(\p{Script=Latin})\p{Mark}+/gu, "$1").normalize("NFC")
    .replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/(\d),(?=\d{3}(?:\D|$))/g, "$1")
    .replace(/[\p{P}\s]+/gu, " ").trim();
}

function wordsOf(fields: readonly string[]): string[] {
  return fields.flatMap((field) => normalize(field).split(" ")).filter(Boolean);
}

function makeIndex(): SearchEntry[] {
  const tagWords = Object.fromEntries<readonly string[]>(TAGS.map(({ id, en, ja, fr, reading, search }) => [
    id, wordsOf([id, en, ja, fr, reading, ...search.en, ...search.ja, ...search.fr]),
  ]));
  const displayNames = ["en", "ja", "fr"].map((locale) => new Intl.DisplayNames(locale, { type: "currency" }));
  const names = new Map<string, readonly string[]>();
  const namesOf = (code: string): readonly string[] => {
    const cached = names.get(code);
    if (cached !== undefined) return cached;
    const current = currency(code);
    const labels = current === null
      ? displayNames.map((display) => display.of(code)).filter((name) => name !== undefined)
      : Object.values(current.name);
    names.set(code, labels);
    return labels;
  };
  const entry = (
    match: CurrencyRecordMatch,
    codes: readonly string[],
    countries: readonly string[],
    labels: readonly string[],
    fields: readonly (string | null)[],
  ): SearchEntry => ({
    match, codes, countries,
    exact: [...codes, ...labels].map(normalize),
    words: wordsOf([...codes, ...countries, ...labels, ...fields.filter((field) => field !== null)]),
    tagWords: match.record.tags.flatMap((id) => tagWords[id]),
  });
  return [
    ...currencies().map((record) => entry({ kind: "currency", record }, [record.code], record.tender, namesOf(record.code), [record.symbol])),
    ...tenures().map((record) => entry({ kind: "tenure", record }, [record.code], [record.country], namesOf(record.code), [record.from, record.to])),
    ...issues().map((record) => entry({ kind: "issue", record }, [record.code], [], [record.name], [
      ...namesOf(record.code), record.from, record.issuedTo, record.tenderTo, record.asOf,
    ])),
    ...WITHDRAWN.map((record) => entry({ kind: "withdrawal", record }, [record.currency], [record.country], [record.name], [
      ...namesOf(record.currency), record.on,
    ])),
    ...REDENOMINATIONS.map((record) => entry({ kind: "redenomination", record }, [record.from, record.to], [record.country], [
      ...namesOf(record.from), ...namesOf(record.to),
    ], [record.on])),
  ];
}

let index: readonly SearchEntry[] | undefined;

/**
 * Browse tagged currency records. Exact codes and names come first. An empty query browses all records.
 *
 * @param text - Words to look for; empty for everything.
 * @param options - Kind, currency, place and tags to narrow by.
 * @returns The matches.
 * @example
 * ```ts
 * import { findCurrencyRecords } from "@johnmorrisdotca/kinshu";
 *
 * console.log(findCurrencyRecords("yen", { kind: "currency" }).length);
 * ```
 */
export function findCurrencyRecords(text = "", options: CurrencySearchOptions = {}): CurrencyRecordMatch[] {
  const query = normalize(text);
  if (query === "" && text.trim() !== "") return [];
  const terms = query === "" ? [] : query.split(" ").map((word) => ({
    word, japanese: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word),
  }));
  const tags = typeof options.tag === "string" ? [options.tag] : options.tag;
  const code = options.code?.trim().toUpperCase();
  const country = options.country?.trim().toUpperCase();
  const exact: CurrencyRecordMatch[] = [];
  const textMatches: CurrencyRecordMatch[] = [];
  const tagMatches: CurrencyRecordMatch[] = [];
  const repeatedCodes: CurrencyRecordMatch[] = [];
  const represented = new Set<string>();
  const inWords = (fields: readonly string[], term: (typeof terms)[number]) => fields.some((field) =>
    term.japanese ? field.includes(term.word) : field.startsWith(term.word),
  );

  index ??= makeIndex();
  for (const entry of index) {
    const { match } = entry;
    if (options.kind !== undefined && match.kind !== options.kind) continue;
    if (code !== undefined && !entry.codes.includes(code)) continue;
    if (country !== undefined && !entry.countries.includes(country)) continue;
    if (tags !== undefined && !tags.some((tag) => match.record.tags.includes(tag))) continue;
    if (entry.exact.includes(query)) {
      exact.push(match);
      continue;
    }
    const missing = terms.filter((term) => !inWords(entry.words, term));
    if (missing.length === 0) textMatches.push(match);
    else if (missing.every((term) => inWords(entry.tagWords, term))) {
      const group = `${match.kind}:${entry.codes.join("/")}`;
      const bucket = represented.has(group) ? repeatedCodes : tagMatches;
      represented.add(group);
      bucket.push(match);
    }
  }
  return [...exact, ...textMatches, ...tagMatches, ...repeatedCodes];
}

/**
 * Count matching records once per tag, including parents and tags with zero matches.
 *
 * @param matches - Records to count. Default: all of them.
 * @returns A count for each tag.
 * @example
 * ```ts
 * import { currencyFacets, findCurrencyRecords } from "@johnmorrisdotca/kinshu";
 *
 * console.log(currencyFacets(findCurrencyRecords("yen")).tags.currency);
 * ```
 */
export function currencyFacets(matches: readonly CurrencyRecordMatch[] = findCurrencyRecords()): {
  readonly tags: Readonly<Record<CurrencyTagId, number>>;
} {
  const tags = Object.fromEntries(TAGS.map(({ id }) => [id, 0])) as Record<CurrencyTagId, number>;
  for (const { record } of matches) {
    for (const id of record.tags) tags[id] += 1;
  }
  return { tags };
}
