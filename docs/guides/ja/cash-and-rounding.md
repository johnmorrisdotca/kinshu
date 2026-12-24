---
title: 現金と端数の処理
section: how-to
order: 10
description: 通貨の端数処理をして、金額を紙幣と硬貨に分けます。
---

## 内訳をまとめて出す

`cashBreakdown` は、正確な金額と現金で払う金額（どちらも補助単位の整数）と、大きい順に並んだ紙幣と硬貨を返します。カナダの現金払いでは 1 セント硬貨を使わないため、金額は 5 セント単位に丸めます。

```ts
import { cashBreakdown } from "@johnmorrisdotca/kinshu";

const broken = cashBreakdown(185.07, "CAD");
console.log(broken?.exactMinor, broken?.cashMinor, broken?.pieces.length);
```

確認済みの現金データがあるのは、CAD、USD、JPY、GBP、EUR、THB、KRW、CNY です。ほかの通貨では null になります。

## 自分で紙幣と硬貨を指定する

`breakdown` には、補助単位の金額と、使う紙幣や硬貨を渡します。レジにあるものだけで分けられます。いちばん小さいものより少ない余りは、含まれません。

```ts
import { breakdown, cashRound, fromMinor, toMinor } from "@johnmorrisdotca/kinshu";

const cents = cashRound(toMinor(1.02, 2), 5);
console.log(fromMinor(cents, 2));
console.log(breakdown(cents, [{ minor: 100, kind: "coin" }, { minor: 25, kind: "coin" }]));
```
