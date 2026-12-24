---
title: Where a currency is used
section: how-to
order: 11
description: List the places where a currency is legal tender, and the currencies of a place.
---

`tender` gives the two-letter codes of the places where a currency is legal tender now. `currenciesOf` goes the other way. A place may have two.

```ts
import { currenciesOf, tender } from "@johnmorrisdotca/kinshu";

console.log(tender("JPY"));
console.log(currenciesOf("PA"));

const names = new Intl.DisplayNames(["en"], { type: "region" });
console.log(tender("CHF").map((code) => names.of(code)).join(", "));
```

The lists come from Unicode CLDR by way of Kuni, plus Kosovo. They say where a currency is legal tender, not where a shop may accept it. `accepted` is for places that commonly take a currency without making it legal tender; it has no rows yet.
