import type { CashSet } from "../types";

const checked = "2026-11-20";

/**
 * The JPY notes and coins, in minor units, with the page they were checked against.
 *
 * @example
 * ```ts
 * import { jpy } from "@johnmorrisdotca/kinshu/cash/jpy";
 *
 * console.log(jpy.notes, jpy.coins);
 * ```
 */
export const jpy: CashSet = {
  code: "JPY",
  notes: [10000, 5000, 1000],
  coins: [500, 100, 50, 10, 5, 1],
  everyday: 10000,
  increment: 1,
  source: "https://www.boj.or.jp/en/note_tfjgs/note/valid/index.htm",
  checked,
};
