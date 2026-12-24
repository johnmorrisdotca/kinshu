---
title: はじめに
section: tutorial
order: 1
description: Kinshu をインストールして、通貨を調べ、金額を紙幣と硬貨に分けます。
---

パッケージをインストールします。

```sh
npm install @johnmorrisdotca/kinshu
```

依存するパッケージはありません。ISO 4217 の通貨コードで通貨を調べ、法定通貨として使える地域を確認し、金額を紙幣と硬貨に分けます。

```ts
import { cashBreakdown, currency, tender } from "@johnmorrisdotca/kinshu";

console.log(currency("CAD")?.name.ja);
console.log(tender("CAD"));
console.log(cashBreakdown(185.07, "CAD")?.cashMinor);
```

金額は、通貨のいちばん小さい単位（補助単位）の整数で数えます。18505 は 185.05 カナダドルです。今どの国・地域の法定通貨でもないコードには、`currency` は null を返します。確認済みの紙幣と硬貨のデータがない通貨には、`cashBreakdown` は null を返します。
