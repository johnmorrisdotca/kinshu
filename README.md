<p align="center"><a href="https://johnmorrisdotca.github.io/kinshu/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/kinshu/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/kinshu/main/docs/images/thumbnail.png" alt="Kinshu: a world map with Japan coloured, beside 18,886 yen laid out as notes and coins." width="1200"></picture></a></p>

# Kinshu 金種

[Demo / デモ](https://johnmorrisdotca.github.io/kinshu/) · [Docs / ドキュメント](https://johnmorrisdotca.github.io/kinshu/docs/)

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
`fetcher`（サイズを制限したい場合は `read` も）を渡すので、タイムアウトとキャッシュは利用する側で決められます。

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
`completeDays` は、すべてのコードがそろっている日だけを残します。カナダ銀行は、出典として明記することを求めています
（https://www.bankofcanada.ca/terms/）。

Bitcoin is `kinshu/bitcoin`. A country is listed only when a primary source has been read.
El Salvador's 2025 decree is the first row. The rest are not guessed.

ビットコインの法律は `kinshu/bitcoin` で調べられます。一次資料を確認できた国だけを載せています。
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

「共通の通貨」は、今の通貨のうち、一覧の二つ以上の地域で法定通貨になっているものです。
「領土や特別な地域の通貨」は、一覧の地域のうち少なくとも一つが、Kuni で領土か特別な地域に分類されているものです。
現金払いの端数処理と補助単位のタグは、CLDR の現金の刻み幅と小数の桁数を使います。使えなくなったお金のデータには、
法定通貨でなくなった日が記録されています。

## Put it in your page / 自分のページに入れる

The [demo](https://johnmorrisdotca.github.io/kinshu/) writes the code for your choice of currency, for a script tag, a module,
React, Vue, Angular, Svelte, Node and an iframe. [The guides](https://johnmorrisdotca.github.io/kinshu/docs/) cover each one, and
`examples/` holds the files that `pnpm test:usage` runs.

[デモ](https://johnmorrisdotca.github.io/kinshu/)では、選んだ通貨を表示するコードを、script タグ、モジュール、React、Vue、Angular、
Svelte、Node、iframe の形式でコピーできます。それぞれの使い方は[ガイド](https://johnmorrisdotca.github.io/kinshu/docs/ja/)にあります。
`examples/` には、`pnpm test:usage` で実行するファイルがあります。

```sh
npm install @johnmorrisdotca/kinshu
```

<a name="the-name"></a>

## The name / 名前について

*Kinshu* (金種) is the Japanese word for the kinds of notes and coins: the denominations money comes in.
金 (*kin*) is money and 種 (*shu*) is kind.

「金種（きんしゅ）」は、紙幣や硬貨の種類のことです。「金」はお金、「種」は種類を表します。

## Development / 開発

Use Node.js 24 and pnpm 10.34.10. `pnpm check` runs `pnpm lint` (Biome), `pnpm typecheck`
(strict TypeScript), `pnpm build`, and `pnpm test --coverage` (Vitest with V8 coverage floors).
Public CI also runs the demo's Playwright tests, axe scans, and `pnpm test:usage`.

Node.js 24 と pnpm 10.34.10 を使います。`pnpm check` は `pnpm lint`（Biome）、`pnpm typecheck`
（TypeScript の厳密な型チェック）、`pnpm build`、`pnpm test --coverage`（V8 カバレッジの下限を設定した
Vitest）を実行します。公開 CI では、デモに対する
Playwright のテスト、axe のアクセシビリティ検査、`pnpm test:usage` も実行します。

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm test:usage
KINSHU_TEST_PORT=7876 pnpm test:demo
```

For a manual preview, run `pnpm site --port 7875` and open `http://127.0.0.1:7875/`.

手動で確認するには `pnpm site --port 7875` を実行し、`http://127.0.0.1:7875/` を開きます。

## The family / 仲間のパッケージ

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Kinshu is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Kinshu は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Kinshu.** All the demos share one header and footer and link to each other.

**このパッケージは Kinshu です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->
