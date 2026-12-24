---
title: 歴史と使えなくなったお金
section: explanation
order: 20
description: 歴史のデータに何があり、何がないかを説明します。
---

`tenures` は、ある地域で通貨が使われた期間を返します（Unicode CLDR のデータです）。`redenominations`、`withdrawn`、`noteCensus` のデータは、資料のページをもとに書いたもので、それぞれに資料の URLと確認した日があります。

```ts
import { issuesAt, redenominations, tenures } from "@johnmorrisdotca/kinshu";

console.log(tenures("FR").map((row) => row.code));
console.log(redenominations("RO")[0]?.ratio);
console.log(issuesAt("CAD", "1980").map((issue) => issue.name));
```

## 資料がない年

過去の年の紙幣や硬貨に含めるのは、資料で日付がわかるものだけです。発行元の今の一覧だけがもとになっているデータには `asOf` の日付があり、それより前の年には `issueStanding` は `unlisted` を返します。一覧が空なのは、まだ確認していないという意味で、何もなかったという意味ではありません。

`issueStanding` は、`before`、`issued`、`tender`、`honoured`、`ended`、`unknown`、`unlisted` のどれかを返します。データの説明文は英語です。
