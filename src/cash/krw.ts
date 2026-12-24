import type { CashSet } from "../types";

const checked = "2026-12-24";

/**
 * The KRW notes and coins, in minor units, with the page they were checked against.
 *
 * @example
 * ```ts
 * import { krw } from "@johnmorrisdotca/kinshu/cash/krw";
 *
 * console.log(krw.notes, krw.coins);
 * ```
 */
export const krw: CashSet = {
  code: "KRW",
  notes: [50000, 10000, 5000, 1000],
  coins: [500, 100, 50, 10, 5, 1],
  everyday: 100000,
  increment: 1,
  source: "https://www.bok.or.kr/eng/main/contents.do?menuNo=400112",
  checked,
};
