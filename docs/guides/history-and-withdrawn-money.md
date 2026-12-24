---
title: History and withdrawn money
section: explanation
order: 20
description: What the history records hold, and what they leave out.
---

`tenures` gives each spell a currency was in use in a place, from Unicode CLDR. `redenominations`, `withdrawn` and `noteCensus` hold rows written from a named page, and each row carries that page and the day it was checked.

```ts
import { issuesAt, redenominations, tenures } from "@johnmorrisdotca/kinshu";

console.log(tenures("FR").map((row) => row.code));
console.log(redenominations("RO")[0]?.ratio);
console.log(issuesAt("CAD", "1980").map((issue) => issue.name));
```

## Years without a page

A note or coin counts in a past year only when a page gives its dates. A row that is only the issuer's current list has an `asOf` date, and `issueStanding` answers `unlisted` for a year before it. An empty list means nothing has been checked, not that nothing happened.

`issueStanding` answers `before`, `issued`, `tender`, `honoured`, `ended`, `unknown` or `unlisted`. The text of the notes is in English.
