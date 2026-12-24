---
title: Getting started
section: tutorial
order: 1
description: Install Kinshu, look up a currency and split an amount into notes and coins.
---

Install the package:

```sh
npm install @johnmorrisdotca/kinshu
```

It has no dependencies. Look up a currency by its ISO 4217 code, see where it is legal tender, and split an amount into notes and coins:

```ts
import { cashBreakdown, currency, tender } from "@johnmorrisdotca/kinshu";

console.log(currency("CAD")?.name.en);
console.log(tender("CAD"));
console.log(cashBreakdown(185.07, "CAD")?.cashMinor);
```

Money is counted in minor units, the smallest unit of the currency: 18505 is 185.05 Canadian dollars. `currency` returns null for a code that no place uses now, and `cashBreakdown` returns null until the currency has a checked cash file.
