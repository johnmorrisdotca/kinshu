import type { CashSet } from "../types";

const checked = "2026-12-24";

/**
 * The CNY notes and coins, in minor units, with the page they were checked against.
 *
 * @example
 * ```ts
 * import { cny } from "@johnmorrisdotca/kinshu/cash/cny";
 *
 * console.log(cny.notes, cny.coins);
 * ```
 */
export const cny: CashSet = {
  code: "CNY",
  notes: [10000, 5000, 2000, 1000, 500, 100],
  coins: [50, 10],
  everyday: 10000,
  increment: 10,
  source: "http://www.pbc.gov.cn/rmyh/2019rmb/index.html",
  checked,
};
