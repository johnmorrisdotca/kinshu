import { breakdown } from "./breakdown";
import { CASH } from "./cash/registry";
import { currency } from "./currency";
import { cashRound, fromMinor, toMinor } from "./minor";
import { parts } from "./parts";
import type { CashBreakdown, CashSet, Currency, Piece } from "./types";

export { bitcoinLaw, bitcoinLaws } from "./bitcoin";
export { breakdown } from "./breakdown";
export { CASH } from "./cash/registry";
export { currencies, currency, isCurrencyCode } from "./currency";
export { former, noteCensus, redenominations, tenures, withdrawn } from "./history";
export { issueStanding, issues, issuesAt } from "./issues";
export { cashRound, fromMinor, toMinor } from "./minor";
export { parts } from "./parts";
export { accepted, currenciesOf, tender } from "./places";
export { currencyFacets, type CurrencyRecordMatch, type CurrencySearchOptions, findCurrencyRecords } from "./search";
export { type CurrencyTag, type CurrencyTagId, TAGS } from "./tags";
export type {
  AcceptedPlace,
  BitcoinLaw,
  BitcoinStatus,
  CashBreakdown,
  CashSet,
  CountedPiece,
  Currency,
  CurrencyName,
  Issue,
  IssueStanding,
  MoneyParts,
  NoteCensus,
  Piece,
  PieceKind,
  Redenomination,
  Tenure,
  TenureRow,
  WithdrawnCash,
} from "./types";

/**
 * The package's version.
 *
 * @example
 * ```ts
 * import { VERSION } from "@johnmorrisdotca/kinshu";
 *
 * console.log(VERSION);
 * ```
 */
export const VERSION = "0.4.0";

function piecesOf(cash: CashSet): Piece[] {
  return [
    ...cash.notes.map((minor) => ({ minor, kind: "note" as const })),
    ...cash.coins.map((minor) => ({ minor, kind: "coin" as const })),
  ];
}

/**
 * The exact amount, the cash-rounded amount, and the notes and coins.
 * Null when that currency has no checked cash file yet.
 *
 * @param amount - The amount in major units.
 * @param code - An ISO 4217 code.
 * @returns The breakdown, or null when the currency has no checked cash file.
 * @example
 * ```ts
 * import { cashBreakdown } from "@johnmorrisdotca/kinshu";
 *
 * console.log(cashBreakdown(100.02, "CAD")?.cashMinor);
 * ```
 */
export function cashBreakdown(amount: number, code: string): CashBreakdown | null {
  const item = currency(code);
  const cash = CASH[code.toUpperCase()];
  if (item === null || cash === undefined) return null;
  const exactMinor = toMinor(amount, item.exponent);
  const cashMinor = cashRound(exactMinor, cash.increment);
  return {
    exactMinor,
    cashMinor,
    parts: parts(fromMinor(exactMinor, item.exponent), item),
    pieces: breakdown(cashMinor, piecesOf(cash)),
  };
}

/**
 * Identity, tender places, and the cash file when one has been checked.
 *
 * @param code - An ISO 4217 code.
 * @returns The currency and its cash file (null when unchecked), or null for an unknown code.
 * @example
 * ```ts
 * import { quote } from "@johnmorrisdotca/kinshu";
 *
 * console.log(quote("JPY")?.cash?.everyday);
 * ```
 */
export function quote(code: string): (Currency & { cash: CashSet | null }) | null {
  const item = currency(code);
  if (item === null) return null;
  return { ...item, cash: CASH[item.code] ?? null };
}
