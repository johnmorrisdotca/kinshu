---
title: React、Vue、Svelte、Angular
section: how-to
order: 15
description: コンポーネントから Kinshu の関数を呼び出して、結果を表示します。
---

Kinshu には関数だけがあり、コンポーネントはありません。どの例も、金額を紙幣と硬貨に分けて、結果を表示します。

## React

`Money.tsx`

```tsx
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

export function Money() {
  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
  const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;
  return <p style={{ maxWidth: 480 }}>{text}</p>;
}
```

いつもどおりに載せます。

```tsx
import { createRoot } from "react-dom/client";
import { Money } from "./Money";

createRoot(document.getElementById("root")!).render(<Money />);
```

## Vue

`Money.vue`

```vue
<script setup lang="ts">
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;
</script>

<template>
  <p style="max-width: 480px">{{ text }}</p>
</template>
```

次のように載せます。

```ts no-check
import { createApp } from "vue";
import Money from "./Money.vue";

createApp(Money).mount("#app");
```

## Svelte

`Money.svelte`

```svelte
<script lang="ts">
  import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
  const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;
</script>

<p style="max-width: 480px">{text}</p>
```

次のように載せます。

```ts no-check
import { mount } from "svelte";
import Money from "./Money.svelte";

mount(Money, { target: document.getElementById("app")! });
```

## Angular

`money.component.ts`

```ts no-run
import { Component } from "@angular/core";
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${fromMinor(piece.minor, exponent)}`).join(", ");
const text = `Cash amount ${fromMinor(cashMinor, exponent)} JPY: ${list}`;

@Component({
  selector: "app-money",
  standalone: true,
  template: `<p style="max-width: 480px">{{ text }}</p>`,
})
export class MoneyComponent {
  text = text;
}
```

このコンポーネントでアプリを起動します。

```ts no-check
import "@angular/compiler";
import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { MoneyComponent } from "./money.component";

bootstrapApplication(MoneyComponent, { providers: [provideZonelessChangeDetection()] });
```
