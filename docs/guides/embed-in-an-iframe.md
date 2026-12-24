---
title: An iframe
section: how-to
order: 16
description: Show a cash breakdown or a currency's map on a page that cannot run your script.
---

An iframe of the embed page needs no code of your own.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinshu in an iframe</title>
  </head>
  <body>
<iframe
  src="https://johnmorrisdotca.github.io/kinshu/embed.html?view=cash&amp;currency=JPY&amp;amount=12345&amp;lang=en"
  title="Currency: Kinshu"
  width="480"
  height="420"
  loading="lazy"
  style="border: 0; max-width: 100%"
></iframe>
  </body>
</html>
```

## The address

| Key | Values | Without it |
| --- | --- | --- |
| `view` | `cash`, `map` | `cash` |
| `currency` | a current currency code, in capitals | `JPY` |
| `amount` | a number of 0 or more, with up to 6 decimals | `12345` |
| `lang` | `en`, `ja` | `en` |
| `theme` | `light`, `dark` | the reader's device |

A value that is not one of these is treated as missing. A currency with no cash file says so in the cash view.

## Notes

- Give the frame a `title` and a size.
- The frame stores nothing. It loads its scripts and the map from the Kinshu site.
