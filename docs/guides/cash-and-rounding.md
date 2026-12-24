---
title: Cash and rounding
section: how-to
order: 10
description: Split an amount into notes and coins, with the currency's cash rounding.
---

## A whole breakdown

`cashBreakdown` gives the exact amount and the cash amount in minor units, and the notes and coins, largest first. Canada has no one-cent coin in cash payments, so its amounts round to the nearest five cents.

```ts
import { cashBreakdown } from "@johnmorrisdotca/kinshu";

const broken = cashBreakdown(185.07, "CAD");
console.log(broken?.exactMinor, broken?.cashMinor, broken?.pieces.length);
```

Checked cash files exist for CAD, USD, JPY, GBP, EUR, THB, KRW and CNY. Every other currency gets null.

## Your own drawer

`breakdown` takes a minor-unit amount and the pieces you give it, so a till can use its own drawer. A remainder smaller than the smallest piece is left out.

```ts
import { breakdown, cashRound, fromMinor, toMinor } from "@johnmorrisdotca/kinshu";

const cents = cashRound(toMinor(1.02, 2), 5);
console.log(fromMinor(cents, 2));
console.log(breakdown(cents, [{ minor: 100, kind: "coin" }, { minor: 25, kind: "coin" }]));
```
