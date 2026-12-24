import type { CashSet } from "../types";

const checked = "2026-11-20";

/**
 * The EUR notes and coins, in minor units, with the page they were checked against.
 *
 * @example
 * ```ts
 * import { eur } from "@johnmorrisdotca/kinshu/cash/eur";
 *
 * console.log(eur.notes, eur.coins);
 * ```
 */
export const eur: CashSet = {
  code: "EUR",
  notes: [20000, 10000, 5000, 2000, 1000, 500],
  coins: [200, 100, 50, 20, 10, 5, 2, 1],
  everyday: 10000,
  increment: 1,
  source: "https://www.ecb.europa.eu/euro/banknotes/html/index.en.html",
  checked,
};
