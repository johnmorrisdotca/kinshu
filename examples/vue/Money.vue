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
