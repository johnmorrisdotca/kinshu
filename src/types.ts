import type { CurrencyTagId } from "./tags";

// A generated currency is a short row, the same way Kuni stores a country, so the file stays data.

export type CurrencyRow = readonly [
  code: string,
  en: string,
  ja: string,
  fr: string,
  symbol: string,
  exponent: number,
  cashStep: number,
  tender: readonly string[],
  tags: readonly CurrencyTagId[],
];

/**
 * A currency's name in each language.
 *
 * @example
 * ```ts
 * import { currency, type CurrencyName } from "@johnmorrisdotca/kinshu";
 *
 * const name: CurrencyName | undefined = currency("JPY")?.name;
 * console.log(name?.en, name?.ja);
 * ```
 */
export interface CurrencyName {
  en: string;
  ja: string;
  fr: string;
}

/**
 * A currency's code, names, sign, digits and places.
 *
 * @example
 * ```ts
 * import { currency, type Currency } from "@johnmorrisdotca/kinshu";
 *
 * const yen: Currency | null = currency("JPY");
 * console.log(yen?.exponent);
 * ```
 */
export interface Currency {
  code: string;
  name: CurrencyName;
  symbol: string;
  /** Minor-unit digits. Yen is 0, the dollar is 2, the Bahraini dinar is 3. */
  exponent: number;
  /**
   * Cash rounding step in minor units, from CLDR. Canada's is 5. A currency whose
   * checked cash file names its own step uses that file for a breakdown.
   */
  cashStep: number;
  /** Alpha-2 codes of the places where this is legal tender now. */
  tender: readonly string[];
  readonly tags: readonly CurrencyTagId[];
}

/**
 * Note or coin.
 *
 * @example
 * ```ts
 * import { type PieceKind } from "@johnmorrisdotca/kinshu";
 *
 * const kind: PieceKind = "note";
 * console.log(kind);
 * ```
 */
export type PieceKind = "note" | "coin";

/**
 * A note or coin in minor units.
 *
 * @example
 * ```ts
 * import { type Piece } from "@johnmorrisdotca/kinshu";
 *
 * const piece: Piece = { minor: 500, kind: "coin" };
 * console.log(piece.minor);
 * ```
 */
export interface Piece {
  minor: number;
  kind: PieceKind;
}

/**
 * A note or coin and how many of it.
 *
 * @example
 * ```ts
 * import { breakdown, type CountedPiece } from "@johnmorrisdotca/kinshu";
 *
 * const counted: CountedPiece[] = breakdown(200, [{ minor: 100, kind: "coin" }]);
 * console.log(counted[0]?.count);
 * ```
 */
export interface CountedPiece extends Piece {
  count: number;
}

/**
 * Circulating notes and coins, in minor units, largest first.
 *
 * @example
 * ```ts
 * import { CASH, type CashSet } from "@johnmorrisdotca/kinshu";
 *
 * const set: CashSet | undefined = CASH.JPY;
 * console.log(set?.increment);
 * ```
 */
export interface CashSet {
  code: string;
  notes: readonly number[];
  coins: readonly number[];
  /** The round amount a person quotes, in minor units. Yen's is 10000. */
  everyday: number;
  /** Cash rounding step in minor units. */
  increment: number;
  source: string;
  checked: string;
}

/**
 * An amount split into sign, whole and fraction.
 *
 * @example
 * ```ts
 * import { parts, type MoneyParts } from "@johnmorrisdotca/kinshu";
 *
 * const split: MoneyParts = parts(1.5, { symbol: "$", exponent: 2 });
 * console.log(split.whole, split.fraction);
 * ```
 */
export interface MoneyParts {
  /** The currency sign. It is not unique: Canada and the US both use $. */
  sign: string;
  /** The digits in front of the minor units, with a leading minus when the amount is negative. */
  whole: string;
  /** The minor digits, padded. Absent when the exponent is 0. */
  fraction: string | null;
}

/**
 * The exact and cash amounts, and the notes and coins.
 *
 * @example
 * ```ts
 * import { cashBreakdown, type CashBreakdown } from "@johnmorrisdotca/kinshu";
 *
 * const result: CashBreakdown | null = cashBreakdown(100.02, "CAD");
 * console.log(result?.exactMinor, result?.cashMinor);
 * ```
 */
export interface CashBreakdown {
  exactMinor: number;
  cashMinor: number;
  parts: MoneyParts;
  pieces: readonly CountedPiece[];
}

/**
 * A place that commonly takes a currency that is not its legal tender.
 *
 * @example
 * ```ts
 * import { accepted, type AcceptedPlace } from "@johnmorrisdotca/kinshu";
 *
 * const places: readonly AcceptedPlace[] = accepted("USD");
 * console.log(places.length);
 * ```
 */
export interface AcceptedPlace {
  country: string;
  source: string;
  checked: string;
}

/**
 * tender is still the law. permitted is legal to hold and use. restricted limits who may. banned forbids it.
 *
 * @example
 * ```ts
 * import { type BitcoinStatus } from "@johnmorrisdotca/kinshu";
 *
 * const status: BitcoinStatus = "permitted";
 * console.log(status);
 * ```
 */
export type BitcoinStatus = "tender" | "permitted" | "restricted" | "banned";

/**
 * A spell as a short row: place, code, from, to, tender.
 *
 * @example
 * ```ts
 * import { type TenureRow } from "@johnmorrisdotca/kinshu";
 *
 * const row: TenureRow = ["FR", "EUR", "1999-01-01", null, true];
 * console.log(row[1]);
 * ```
 */
export type TenureRow = readonly [
  country: string,
  code: string,
  from: string | null,
  to: string | null,
  tender: boolean,
];

export type TaggedTenureRow = readonly [...TenureRow, tags: readonly CurrencyTagId[]];

/**
 * A spell in which a place used a currency.
 *
 * @example
 * ```ts
 * import { tenures, type Tenure } from "@johnmorrisdotca/kinshu";
 *
 * const spell: Tenure | undefined = tenures("FR")[0];
 * console.log(spell?.from, spell?.code);
 * ```
 */
export interface Tenure {
  country: string;
  code: string;
  /** ISO date CLDR gives, or null when CLDR gives none. */
  from: string | null;
  /** ISO date the spell ended, or null while CLDR still lists it. */
  to: string | null;
  tender: boolean;
  readonly tags: readonly CurrencyTagId[];
}

/**
 * A cited replacement of one currency by another.
 *
 * @example
 * ```ts
 * import { redenominations, type Redenomination } from "@johnmorrisdotca/kinshu";
 *
 * const change: Redenomination | undefined = redenominations("FR")[0];
 * console.log(change?.from, change?.to);
 * ```
 */
export interface Redenomination {
  country: string;
  from: string;
  to: string;
  /** Units of the old currency for one unit of the new one, as the source prints them. */
  ratio: string;
  on: string;
  source: string;
  checked: string;
  note: string;
  readonly tags: readonly CurrencyTagId[];
}

/**
 * A note or coin that is no longer legal tender.
 *
 * @example
 * ```ts
 * import { withdrawn, type WithdrawnCash } from "@johnmorrisdotca/kinshu";
 *
 * const gone: WithdrawnCash | undefined = withdrawn("MX")[0];
 * console.log(gone?.on);
 * ```
 */
export interface WithdrawnCash {
  country: string;
  currency: string;
  kind: "note" | "coin";
  name: string;
  /** The day it stopped being legal tender. */
  on: string;
  source: string;
  checked: string;
  note: string;
  readonly tags: readonly CurrencyTagId[];
}

/**
 * Where a note or coin stood on a date.
 *
 * @example
 * ```ts
 * import { type IssueStanding } from "@johnmorrisdotca/kinshu";
 *
 * const standing: IssueStanding = "honoured";
 * console.log(standing);
 * ```
 */
export type IssueStanding = "before" | "issued" | "tender" | "honoured" | "ended" | "unknown" | "unlisted";

/**
 * One note or coin, with the years it was issued and accepted.
 *
 * @example
 * ```ts
 * import { issues, type Issue } from "@johnmorrisdotca/kinshu";
 *
 * const first: Issue | undefined = issues("CAD")[0];
 * console.log(first?.name);
 * ```
 */
export interface Issue {
  code: string;
  minor: number;
  kind: PieceKind;
  /** First day this denomination was issued. Null when the source gives no start. */
  from: string | null;
  /** Last day it was printed or minted. Null while the source says it is still issued. */
  issuedTo: string | null;
  /** Last day of legal tender. Null when that day is not stated. */
  tenderTo: string | null;
  /** The source says it is still legal tender. */
  stillTender: boolean;
  /** The source says the issuer still redeems it after legal tender ended. */
  honoured: boolean;
  /**
   * Set when this row is only the issuer's list on that day, not a start date.
   * A year before that day does not count the piece.
   */
  asOf: string | null;
  name: string;
  source: string;
  checked: string;
  note: string;
  readonly tags: readonly CurrencyTagId[];
}

/**
 * The issuer's own count of kinds of notes.
 *
 * @example
 * ```ts
 * import { noteCensus, type NoteCensus } from "@johnmorrisdotca/kinshu";
 *
 * const census: NoteCensus | null = noteCensus("JP");
 * console.log(census?.issued);
 * ```
 */
export interface NoteCensus {
  country: string;
  currency: string;
  /** Kinds the issuer says it has issued. */
  issued: number;
  /** Kinds the issuer says are still valid, including ones no longer issued. */
  valid: number;
  /** Kinds the issuer says can no longer be used. */
  withdrawn: number;
  source: string;
  checked: string;
  note: string;
}

/**
 * One country's checked bitcoin law.
 *
 * @example
 * ```ts
 * import { bitcoinLaw, type BitcoinLaw } from "@johnmorrisdotca/kinshu";
 *
 * const law: BitcoinLaw | null = bitcoinLaw("SV");
 * console.log(law?.note);
 * ```
 */
export interface BitcoinLaw {
  country: string;
  status: BitcoinStatus;
  source: string;
  checked: string;
  /** What the source actually says, in English. */
  note: string;
}
