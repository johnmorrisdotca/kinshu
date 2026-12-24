---
title: TypeScript and Node
section: how-to
order: 17
description: The package's types, and Kinshu on a server.
---

The package ships its own types, for ES modules and for `require`.

```ts
import { type CashBreakdown, cashBreakdown, type Currency, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const item: Currency | null = currency("CAD");
const broken: CashBreakdown | null = cashBreakdown(185.07, "CAD");
if (item === null || broken === null) throw new Error("no cash file");
console.log(broken.exactMinor, broken.cashMinor);
console.log(fromMinor(broken.cashMinor, item.exponent), item.name.ja);
```

In Node 24 or newer, write the answer into the page on the server:

```js
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY");
const { cashMinor, pieces } = cashBreakdown(12345, "JPY");
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
console.log(`<p style="max-width: 480px">${text}</p>`);
```
