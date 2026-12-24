---
title: Plain HTML and a CDN
section: how-to
order: 13
description: Use Kinshu from a script tag, with nothing to build.
---

From jsDelivr:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinshu from jsDelivr</title>
  </head>
  <body>
<p id="money" style="max-width: 480px"></p>
<script type="module">
  import { cashBreakdown, currency, fromMinor } from "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kinshu@0.4/dist/index.js";

  const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
  const { exponent } = currency("JPY");
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY");
  const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
  const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
  document.querySelector("#money").textContent = text;
</script>
  </body>
</html>
```

From unpkg:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinshu from unpkg</title>
  </head>
  <body>
<p id="money" style="max-width: 480px"></p>
<script type="module">
  import { cashBreakdown, currency, fromMinor } from "https://unpkg.com/@johnmorrisdotca/kinshu@0.4/dist/index.js";

  const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
  const { exponent } = currency("JPY");
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY");
  const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
  const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
  document.querySelector("#money").textContent = text;
</script>
  </body>
</html>
```

The address names version 0.4, so a later breaking version does not reach your page by itself.
