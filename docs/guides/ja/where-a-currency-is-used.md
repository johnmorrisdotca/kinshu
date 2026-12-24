---
title: 通貨が使える地域
section: how-to
order: 11
description: ある通貨が法定通貨の地域と、ある地域の通貨を調べます。
---

`tender` は、その通貨が今、法定通貨である地域の 2 文字コードを返します。`currenciesOf` はその逆です。通貨が二つある地域もあります。

```ts
import { currenciesOf, tender } from "@johnmorrisdotca/kinshu";

console.log(tender("JPY"));
console.log(currenciesOf("PA"));

const names = new Intl.DisplayNames(["ja"], { type: "region" });
console.log(tender("CHF").map((code) => names.of(code)).join("、"));
```

この一覧は、Unicode CLDR のデータ（Kuni を通して使います）にコソボを足したものです。法定通貨の地域を示すもので、店で受け取ってもらえる場所を示すものではありません。`accepted` は、法定通貨ではないものの、よく使われている地域を返すためのものですが、まだデータはありません。
