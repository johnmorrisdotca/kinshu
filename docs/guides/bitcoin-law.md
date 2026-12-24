---
title: Bitcoin law
section: explanation
order: 21
description: Which places have a checked bitcoin law, and why the list is short.
---

A place is listed only when a primary source has been read. El Salvador's 2025 decree is the only row. A place that is not listed has not been checked: the list does not say bitcoin is legal or banned there.

```ts
import { bitcoinLaw, bitcoinLaws } from "@johnmorrisdotca/kinshu";

console.log(bitcoinLaws().map((law) => law.country));
console.log(bitcoinLaw("SV")?.status);
console.log(bitcoinLaw("JP"));
```

A status is `tender`, `permitted`, `restricted` or `banned`. Each row has its source and the day it was checked. Laws change after that day, and this is not legal advice.
