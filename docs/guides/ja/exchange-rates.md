---
title: 為替レート
section: how-to
order: 12
description: カナダ銀行と欧州中央銀行の日次レートを読み、二つを突き合わせます。
---

`kinshu/rates` は、自分では通信しません。`fetcher` を渡すので、タイムアウト、大きさの制限、キャッシュは利用する側で決められます。

```ts no-run
import { fetchRates, reconcileRates } from "@johnmorrisdotca/kinshu/rates";

const pair = { base: "USD", quotes: ["CAD", "JPY", "GBP"] };
const fetched = await fetchRates({ from: "2026-12-01", to: "2026-12-13" }, pair, {
  fetcher: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) }),
});
const { snapshots, checks } = reconcileRates(fetched);
console.log(snapshots.length, checks.length);
```

## 返ってくるもの

- `rateScaled` は、基準の通貨 1 単位に対する相手の通貨の単位数を、100,000,000 倍した値です。
- 二つの資料の差が 2% を超えると、確認結果は `differ` になり、その日のレートは出ません。
- カナダ銀行のデータがある最後の日より後の平日と、その通貨がカナダ銀行のデータにない日は、欧州中央銀行のレートを使います。確認結果は `primary_missing` です。
- 読み込みに失敗した資料や、データが一日もない資料は null になります。

## 制限と出典

これは日ごとの参考レートで、銀行やカードで実際にかかるレートではありません。パッケージはレートを保存しません。カナダ銀行は、[出典として名前を示すこと](https://www.bankofcanada.ca/terms/)を求めています。カナダ銀行のレートを表示するときは、名前を書いてください。
