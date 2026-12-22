# Kinshu 金種

Currency identity, minor units, a cash breakdown, and the places each currency is legal tender.
Zero dependencies. Currency names are in English, Japanese and French. The demo draws the map
with [Chizu](https://github.com/johnmorrisdotca/chizu) and the flags with
[Hata](https://github.com/johnmorrisdotca/hata). Country names come from [Kuni](https://github.com/johnmorrisdotca/kuni).

通貨の基本情報、補助単位、金種の内訳、それぞれの通貨が法定通貨として使える地域を調べられます。
依存するパッケージはありません。通貨名は英語、日本語、フランス語に対応しています。デモの地図は
[Chizu](https://github.com/johnmorrisdotca/chizu)、旗は [Hata](https://github.com/johnmorrisdotca/hata) で描いています。
国名は [Kuni](https://github.com/johnmorrisdotca/kuni) から取っています。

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

`kinshu/minor`、`kinshu/parts`、`kinshu/breakdown` はデータを含みません。
`kinshu/cash/cad` には、一つの通貨の紙幣と硬貨だけが入っています。
8つの通貨には、確認済みの現金データがあります。そのほかの今使われている通貨には、名前、
記号、小数の桁数、法定通貨として使える地域があり、現金データを確認するまで `cashBreakdown` は null を返します。

Exchange rates are `kinshu/rates`. It reads the Bank of Canada's daily averages and the European
Central Bank's euro rates, checks one against the other, and does the cross-rate maths. It has no
dependencies and does no network work of its own: you pass the `fetcher` (and, if you want a size
limit, a `read`), so timeouts and caching stay yours.

為替レートは `kinshu/rates` です。カナダ銀行の日次平均と欧州中央銀行のユーロ参照レートを読み、
二つを突き合わせて、クロスレートを計算します。依存するパッケージはなく、自分では通信しません。
`fetcher`（大きさを制限したい場合は `read` も）を渡すので、タイムアウトとキャッシュは利用する側で決められます。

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

`bankOfCanadaCadPer` は、指定した通貨コードそれぞれについて、1 単位あたりのカナダドルを、カナダ銀行が公表する値のまま返します。
`completeDays` は、すべてのコードがそろっている日だけを残します。カナダ銀行は、出典として名前を示すことを求めています
（https://www.bankofcanada.ca/terms/）。

Bitcoin is `kinshu/bitcoin`. A country is listed only when a primary source has been read.
El Salvador's 2025 decree is the first row. The rest are not guessed.

ビットコインは `kinshu/bitcoin` です。一次資料を確認できた国だけを載せています。
最初の行は、エルサルバドルの 2025 年の法令です。そのほかの国は、推測では載せません。

## Find currencies and cash by kind / 通貨とお金を種類で探す

`TAGS` lists the tag IDs, names and search words in English, Japanese and French. Currency,
tenure, issue, withdrawal and redenomination records carry their tag IDs, including broader tags.
`findCurrencyRecords` accepts those IDs, names and search words alongside currency codes, names
and denominations. Each result has a `kind` and the matching `record`.

`TAGS` には、タグ ID と、英語、日本語、フランス語の名前と検索語があります。通貨、
使われた期間、現金の発行、使えなくなったお金、通貨単位の切り替えの各データには、
上位のタグを含むタグ ID が付いています。
`findCurrencyRecords` は、通貨コード、通貨名、額面のほかに、このタグ ID、名前、検索語も
受け付けます。それぞれの結果には、種類を表す `kind` と、一致したデータの `record` が入っています。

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

検索語を空にすると、絞り込みに合うすべてのデータを返します。タグを複数指定すると、どれか一つに一致するものを返します。
国の絞り込みには、記録されている法定通貨の地域と、履歴データの国を使います。発行のデータには
通貨コードがあります。ある日に使える紙幣と硬貨を調べるには、`issuesAt` を使ってください。

Shared tender means the current currency is legal tender in more than one listed place.
Territorial tender means at least one listed place is a territory or special region in Kuni.
Cash rounding and minor-unit tags use CLDR's cash step and exponent. A withdrawn issue has
a recorded end to its legal tender.

共通の通貨とは、今の通貨が、載っている二つ以上の地域で法定通貨であることです。
領土や特別な地域で使う通貨とは、載っている地域の少なくとも一つが、Kuni で領土か特別な地域になっていることです。
現金払いの端数処理と補助単位のタグは、CLDR の現金の刻み幅と小数の桁数を使います。使えなくなったお金のデータには、
法定通貨でなくなった日が記録されています。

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
