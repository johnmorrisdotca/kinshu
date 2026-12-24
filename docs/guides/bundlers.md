---
title: Bundlers
section: how-to
order: 14
description: Use Kinshu with Vite or webpack.
---

## Vite

`main.ts`

```ts no-run
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
const box = document.querySelector<HTMLElement>("#money")!;
box.style.maxWidth = "480px";
box.textContent = text;
```

`index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinshu with Vite</title>
  </head>
  <body>
    <div id="money"></div>
    <script type="module" src="./main.ts"></script>
  </body>
</html>
```

## webpack

`src/index.js`, for a page that has `<p id="money"></p>`:

```js no-check
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY");
const { cashMinor, pieces } = cashBreakdown(12345, "JPY");
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
const box = document.querySelector("#money");
box.style.maxWidth = "480px";
box.textContent = text;
```

`webpack.config.mjs`

```js no-check
export default { mode: "production", entry: "./src/index.js", output: { filename: "main.js" } };
```

The main entry carries the data for every currency. `kinshu/minor`, `kinshu/parts` and `kinshu/breakdown` carry none, and `kinshu/cash/jpy` and the like carry one currency's notes and coins.
