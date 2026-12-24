---
title: iframe
section: how-to
order: 16
description: スクリプトを動かせないページに、金種の内訳や通貨の地図を表示します。
---

埋め込みページを iframe で表示すれば、自分でコードを書く必要はありません。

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

## アドレス

| 項目 | 値 | 指定しないとき |
| --- | --- | --- |
| `view` | `cash`（内訳）、`map`（地図） | `cash` |
| `currency` | 今使われている通貨のコード（大文字） | `JPY` |
| `amount` | 0 以上の数（小数は6桁まで） | `12345` |
| `lang` | `en`、`ja` | `en` |
| `theme` | `light`、`dark` | 端末の設定 |

この表にない値は、指定していないものとして扱います。紙幣と硬貨のデータがない通貨では、内訳の画面にその旨が表示されます。

## 注意

- フレームには `title` と大きさを指定してください。
- フレームは何も保存しません。スクリプトと地図は Kinshu のサイトから読み込みます。
