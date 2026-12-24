import type { CashSet } from "../types";

const checked = "2026-11-20";

/**
 * The THB notes and coins, in minor units, with the page they were checked against.
 *
 * @example
 * ```ts
 * import { thb } from "@johnmorrisdotca/kinshu/cash/thb";
 *
 * console.log(thb.notes, thb.coins);
 * ```
 */
export const thb: CashSet = {
  code: "THB",
  notes: [100000, 50000, 10000, 5000, 2000],
  coins: [1000, 500, 200, 100],
  everyday: 100000,
  increment: 100,
  source: "https://www.bot.or.th/en/our-roles/banknotes.html",
  checked,
};
