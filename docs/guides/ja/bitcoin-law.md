---
title: ビットコインの法律
section: explanation
order: 21
description: ビットコインの法律を確認した地域と、一覧が短い理由です。
---

一次資料を読めた地域だけを載せています。今あるのは、エルサルバドルの 2025 年の法令だけです。載っていない地域は、確認していないだけです。その地域でビットコインが合法か禁止かは、この一覧ではわかりません。

```ts
import { bitcoinLaw, bitcoinLaws } from "@johnmorrisdotca/kinshu";

console.log(bitcoinLaws().map((law) => law.country));
console.log(bitcoinLaw("SV")?.status);
console.log(bitcoinLaw("JP"));
```

状態は `tender`（法定通貨）、`permitted`（使ってよい）、`restricted`（制限あり）、`banned`（禁止）のどれかです。それぞれに資料と確認した日があります。法律はその後で変わることがあります。これは法律の助言ではありません。
