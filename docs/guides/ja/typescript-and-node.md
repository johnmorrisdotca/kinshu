---
title: TypeScript と Node
section: how-to
order: 17
description: パッケージの型と、サーバーでの使い方です。
---

型定義はパッケージに含まれています。ES モジュールと `require` の両方に対応しています。

```ts
import { type CashBreakdown, cashBreakdown, type Currency, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const item: Currency | null = currency("CAD");
const broken: CashBreakdown | null = cashBreakdown(185.07, "CAD");
if (item === null || broken === null) throw new Error("no cash file");
console.log(broken.exactMinor, broken.cashMinor);
console.log(fromMinor(broken.cashMinor, item.exponent), item.name.ja);
```

Node 24 以上では、サーバーで結果をページに書けます。

```js
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const { exponent } = currency("JPY");
const { cashMinor, pieces } = cashBreakdown(12345, "JPY");
const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;
console.log(`<p style="max-width: 480px">${text}</p>`);
```
