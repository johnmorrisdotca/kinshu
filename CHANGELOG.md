# Changelog

All notable changes to this project are written here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.4.2] - 2026-12-28

- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1. / デモとドキュメントサイトのヘッダー、タブ、ボタン、フッターを、Kazoku UI 2.1 の新しいものにしました。

## [0.4.1] - 2026-12-25

### Added

- A public demo and documentation site, with an embed page, code for script tags, modules, React, Vue, Svelte, Angular, Node and iframes, tested examples, and guides in English and Japanese.
- A site map for search engines on the documentation site. / ドキュメントサイトに検索エンジン向けのサイトマップを追加しました。

### Fixed

- `toMinor`, `parts` and `cashBreakdown` round a half away from zero, judged on the number as written: 1.005 dollars is 101 cents (it was 100), and -0.125 is -13 cents (it was -12). None of them answers minus zero.
- An amount of more than `Number.MAX_SAFE_INTEGER` minor units (about 90 trillion dollars), where a number can no longer hold every unit, is refused with a `RangeError` by `toMinor`, `cashRound`, `breakdown` and what calls them. Some of these gave a wrong answer or `Infinity`.
- `issueStanding` and `issuesAt` refuse a date they cannot read with a `RangeError`. They answered as if it were a date. A month or day without its zero (`2021-1-1`) is now read correctly.
- Chinese yuan cash is rounded to the jiao, the smallest coin in its list: 0.05 yuan was said to be payable with no coins. South Korean won has its 5 and 1 won coins: 12,345 won was broken into 12,340.
- `kinshu/rates` leaves out an infinite rate, and the examples in its API reference use the columns the European Central Bank sends, so they print rates.

`toMinor`、`parts`、`cashBreakdown` は、ちょうど半分の端数を 0 から遠いほうへ丸めます。半分かどうかは、数字の表記どおりに判断します。1.005 ドルは 101 セント（以前は 100）、-0.125 は -13 セント（以前は -12）です。結果がマイナス 0 になることもありません。

補助単位で `Number.MAX_SAFE_INTEGER`（ドルで約 90 兆）を超える金額は、1 単位まで正確に数えられないため、`toMinor`、`cashRound`、`breakdown` とそれらを使う関数は `RangeError` を投げます。以前は、誤った値や `Infinity` を返すことがありました。

`issueStanding` と `issuesAt` は、読み取れない日付を渡すと `RangeError` を投げます。以前は、そのまま日付とみなして結果を返していました。月や日の頭に 0 がない書き方（`2021-1-1`）も、正しく読み取るようになりました。

中国元の現金は、一覧でいちばん小さい硬貨に合わせて、1角（0.1 元）単位に丸めます。以前は 0.05 元を硬貨なしで払えることになっていました。韓国ウォンには 5 ウォンと 1 ウォンの硬貨を加えました。以前は 12,345 ウォンの内訳が 12,340 ウォン分になっていました。

`kinshu/rates` は、無限大のレートを除くようになりました。API リファレンスの例は、欧州中央銀行から届くデータと同じ列を使うように直したので、レートが表示されます。

## [0.4.0] - 2026-12-22

### Added

- English, Japanese and French tags and catalogue search for currencies, tender tenures, cash issues, withdrawals and redenominations.

### Documentation

- The README is in English and Japanese.

## [0.3.1] - 2026-12-15

### Fixed

- `kinshu/rates`: `reconcileRates` lets the European Central Bank stand in for each currency on its own: on weekdays after the Bank's last day for that currency, and on any day the Bank printed without that currency. Before, one missing currency at the Bank hid the backup for it.

## [0.3.0] - 2026-12-15

### Added

- `kinshu/rates`: the Bank of Canada's daily averages and the European Central Bank's euro rates, read for any base and quote currencies, with the two-source check (`reconcileRates`) and cross-rate maths. The caller passes the fetcher, so there are no dependencies and no network work of its own.

## [0.2.0] - 2026-12-15

### Added

- `Currency.name.fr`: the French name of every current tender currency, in Canadian French.

## [0.1.0] - 2026-12-11

### Added

- Currency identity: code, name, symbol and minor-unit exponent for every current tender currency.
- `tender` and `currenciesOf`: the places where each currency is legal tender, and the currencies of each place.
- `cashBreakdown`: an amount split into notes and coins, with cash rounding, for the eight currencies with checked cash files.
- History: `tenures`, `redenominations` and `issuesAt`, so a currency's notes and coins can be read for a given year.
- `kinshu/minor`, `kinshu/parts` and `kinshu/breakdown` with no dataset, `kinshu/cash/<code>` per currency, and `kinshu/bitcoin` for places with a primary-source decree.

[Unreleased]: https://github.com/johnmorrisdotca/kinshu/compare/v0.4.2...HEAD
[0.4.2]: https://github.com/johnmorrisdotca/kinshu/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/johnmorrisdotca/kinshu/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/johnmorrisdotca/kinshu/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/johnmorrisdotca/kinshu/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/johnmorrisdotca/kinshu/releases/tag/v0.1.0
