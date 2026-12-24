---
title: Exchange rates
section: how-to
order: 12
description: Read daily rates from the Bank of Canada and the European Central Bank, and check one against the other.
---

`kinshu/rates` does no network work of its own: you pass the `fetcher`, so timeouts, size limits and caching stay yours.

```ts no-run
import { fetchRates, reconcileRates } from "@johnmorrisdotca/kinshu/rates";

const pair = { base: "USD", quotes: ["CAD", "JPY", "GBP"] };
const fetched = await fetchRates({ from: "2026-12-01", to: "2026-12-13" }, pair, {
  fetcher: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) }),
});
const { snapshots, checks } = reconcileRates(fetched);
console.log(snapshots.length, checks.length);
```

## What you get

- A snapshot's `rateScaled` is units of the quote currency for one unit of the base, times 100,000,000.
- When the two sources differ by more than 2%, the check says `differ` and there is no snapshot.
- The European Central Bank's rate stands in on weekdays after the Bank of Canada's last day for a currency, and on a day the Bank printed without that currency. The check says `primary_missing`.
- A source that fails, or answers with no days, is null.

## Limits and credit

These are daily reference rates, not the rate a bank or a card will charge you. The package stores no rates. The Bank of Canada [asks to be named as the source](https://www.bankofcanada.ca/terms/): name it wherever you show its rates.
