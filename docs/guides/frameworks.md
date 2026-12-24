---
title: React, Vue, Svelte and Angular
section: how-to
order: 15
description: Call Kinshu's functions from a component and show the answer.
---

Kinshu has functions and no component. Each example splits an amount and shows the answer.

## React

`Money.tsx`

```tsx
import { cashBreakdown, currency, fromMinor } from "@johnmorrisdotca/kinshu";

export function Money() {
  const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
  const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
  return <p style={{ maxWidth: 480 }}>{text}</p>;
}
```

Mount it as usual:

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

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
</script>

<template>
  <p style="max-width: 480px">{{ text }}</p>
</template>
```

Mount it:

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

  const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
  const { exponent } = currency("JPY")!;
  const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
  const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
  const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;
</script>

<p style="max-width: 480px">{text}</p>
```

Mount it:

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

const money = new Intl.NumberFormat("en", { style: "currency", currency: "JPY" });
const { exponent } = currency("JPY")!;
const { cashMinor, pieces } = cashBreakdown(12345, "JPY")!;
const list = pieces.map((piece) => `${piece.count} × ${money.format(fromMinor(piece.minor, exponent))}`).join(", ");
const text = `Cash amount ${money.format(fromMinor(cashMinor, exponent))}: ${list}`;

@Component({
  selector: "app-money",
  standalone: true,
  template: `<p style="max-width: 480px">{{ text }}</p>`,
})
export class MoneyComponent {
  text = text;
}
```

Start the application with it:

```ts no-check
import "@angular/compiler";
import { provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { MoneyComponent } from "./money.component";

bootstrapApplication(MoneyComponent, { providers: [provideZonelessChangeDetection()] });
```
