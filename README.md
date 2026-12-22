# Kinshu 金種

Currency identity, minor units, a cash breakdown, and the places each currency is legal tender.
Zero dependencies. Currency names are in English, Japanese and French. The demo draws the map
with [Chizu](https://github.com/johnmorrisdotca/chizu) and the flags with
[Hata](https://github.com/johnmorrisdotca/hata). Country names come from [Kuni](https://github.com/johnmorrisdotca/kuni).

```ts
import { cashBreakdown, currenciesOf, issuesAt, redenominations, tender, tenures } from "@johnmorrisdotca/kinshu";

cashBreakdown(185.07, "CAD");
// exact 18507 cents, cash-rounded to 18505, notes 100, 50, 20, 10, 5 and one nickel

tender("JPY"); // ["JP"]
tender("USD"); // the places where the dollar is legal tender, not the whole world
currenciesOf("PA"); // ["PAB", "USD"]
tenures("FR"); // the euro, and the franc until 17 February 2002
redenominations("RO"); // 10,000 old lei became 1 leu. The leu did not become the euro.
issuesAt("CAD", "1980"); // includes the 1 and 2 dollar notes
issuesAt("CAD", "2026"); // those notes are no longer legal tender
```

`kinshu/minor`, `kinshu/parts` and `kinshu/breakdown` carry no dataset.
`kinshu/cash/cad` is one currency's notes and coins.
Eight currencies have checked cash files. Every other current tender currency has its name,
symbol, exponent and tender places, and `cashBreakdown` returns null until that cash file is checked.

Exchange rates are `kinshu/rates`. It reads the Bank of Canada's daily averages and the European
Central Bank's euro rates, checks one against the other, and does the cross-rate maths. It has no
dependencies and does no network work of its own: you pass the `fetcher` (and, if you want a size
limit, a `read`), so timeouts and caching stay yours.

```ts
import { fetchRates, reconcileRates } from "@johnmorrisdotca/kinshu/rates";

const pair = { base: "USD", quotes: ["CAD", "JPY", "GBP", "HKD"] };
const fetched = await fetchRates({ from: "2026-12-01", to: "2026-12-13" }, pair, {
  fetcher: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) }),
});
const { snapshots, checks } = reconcileRates(fetched);
// snapshots: the Bank's rate, as units per US dollar times 10^8, at its assumed release time,
//            unless the two sources differ by more than 2%
// checks: agree, differ, or primary_missing (the ECB's weekday rate stands in)
```

`bankOfCanadaCadPer` gives the Bank's raw Canadian dollars per unit for any list of codes, and
`completeDays` keeps the days that have every code. The Bank asks to be named as the source
(https://www.bankofcanada.ca/terms/).

Bitcoin is `kinshu/bitcoin`. A country is listed only when a primary source has been read.
El Salvador's 2025 decree is the first row. The rest are not guessed.

## Find currencies and cash by kind

`TAGS` lists the tag IDs, names and search words in English, Japanese and French. Currency,
tenure, issue, withdrawal and redenomination records carry their tag IDs, including broader tags.
`findCurrencyRecords` accepts those IDs, names and search words alongside currency codes, names
and denominations. Each result has a `kind` and the matching `record`.

```ts
import { currencyFacets, findCurrencyRecords } from "@johnmorrisdotca/kinshu";

findCurrencyRecords("shared currencies", { kind: "currency" }); // includes EUR and USD
findCurrencyRecords("cash rounding", { code: "CAD" }); // Canada's cash rounding
findCurrencyRecords("旧通貨", { country: "FR" }); // former tender, including the French franc

const canadianCash = findCurrencyRecords("", { kind: "issue", code: "CAD", tag: ["coin", "banknote"] });
currencyFacets(canadianCash).tags; // counts by tag, including broader tags
```

Blank text browses all records allowed by the filters. A tag list matches any listed ID.
The country filter uses recorded tender places and the country on history records. Issues carry
a currency code. For the notes and coins valid on a particular date, use `issuesAt`.

Shared tender means the current currency is legal tender in more than one listed place.
Territorial tender means at least one listed place is a territory or special region in Kuni.
Cash rounding and minor-unit tags use CLDR's cash step and exponent. A withdrawn issue has
a recorded end to its legal tender.

## Development / 開発

Use Node.js 24 and pnpm 10.34.10. `pnpm check` runs `pnpm lint` (Biome), `pnpm typecheck`
(strict TypeScript), `pnpm build`, and `pnpm test --coverage` (Vitest with V8 coverage floors).
Public CI also runs the demo's Playwright smoke tests, Chromium screenshots, and axe scans.

Node.js 24 と pnpm 10.34.10 を使います。`pnpm check` は `pnpm lint`（Biome）、`pnpm typecheck`
（TypeScript の厳密な型チェック）、`pnpm build`、`pnpm test --coverage`（V8 カバレッジの下限を設定した
Vitest）を実行します。公開 CI では、デモに対する
Playwright のスモークテスト、Chromium のスクリーンショット比較、axe のアクセシビリティ検査も実行します。

```sh
pnpm install --frozen-lockfile
pnpm check
KINSHU_TEST_PORT=7895 pnpm test:demo
```

Run screenshot comparisons in the Linux Chromium image used by CI. For manual preview, run
`pnpm site --port 7895` and open `http://127.0.0.1:7895/site/`. Use 7896 if 7895 is busy.

スクリーンショットの比較には、CI と同じ Linux 版 Chromium イメージを使います。手動で確認するには
`pnpm site --port 7895` を実行し、`http://127.0.0.1:7895/site/` を開きます。7895 が使用中の場合は 7896 を使います。
