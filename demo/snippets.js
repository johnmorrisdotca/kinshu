// The code of "Put it in your page" for the choices made, one text for each way a page is made. No imports: the
// panel and a test read it, and the files in examples/ hold the same text at the usual choices.
const SITE = "https://johnmorrisdotca.github.io/kinshu/";
const CDN = "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/kinshu@0.4/dist/index.js";
const PACKAGE = "@johnmorrisdotca/kinshu";

export const USUAL = { view: "cash", currency: "JPY", amount: 12345, size: 480, lang: "en" };

export const LEAD = { en: "Cash amount", ja: "現金で払う金額" };
const TITLE = { en: "Currency: Kinshu", ja: "通貨：Kinshu" };

/** The embed page's address for these choices: `base` is "" for this site's own copy. */
export function embedAddress({ view, currency, amount, lang }, base = SITE) {
  const query = new URLSearchParams(view === "map" ? { view, currency, lang } : { view, currency, amount, lang });
  return `${base}embed.html?${query}`;
}

export const frameHeight = ({ view, size }) => (view === "map" ? Math.round(size / 2) + 170 : 420);

const names = ({ view }) => (view === "map" ? "tender" : "cashBreakdown, currency, fromMinor");

/** The lines that make `text`, the answer each example writes into its page. */
const answer = ({ view, currency, amount, lang }, bang, indent = "") =>
  (view === "map"
    ? [
        `const regions = new Intl.DisplayNames(["${lang}"], { type: "region" });`,
        `const text = tender("${currency}").map((code) => regions.of(code)).join("${lang === "ja" ? "、" : ", "}");`,
      ]
    : [
        `const money = new Intl.NumberFormat("en", { style: "currency", currency: "${currency}" });`,
        `const { exponent } = currency("${currency}")${bang};`,
        `const { cashMinor, pieces } = cashBreakdown(${amount}, "${currency}")${bang};`,
        `const list = pieces.map((piece) => \`\${piece.count} × \${money.format(fromMinor(piece.minor, exponent))}\`).join(", ");`,
        `const text = \`${LEAD[lang]} \${money.format(fromMinor(cashMinor, exponent))}${lang === "ja" ? "：" : ": "}\${list}\`;`,
      ]
  ).join(`\n${indent}`);

const html = (choices) => `<p id="money" style="max-width: ${choices.size}px"></p>
<script type="module">
  import { ${names(choices)} } from "${CDN}";

  ${answer(choices, "", "  ")}
  document.querySelector("#money").textContent = text;
</script>`;

const module = (choices) => `import { ${names(choices)} } from "${PACKAGE}";

${answer(choices, "!")}
const box = document.querySelector<HTMLElement>("#money")!;
box.style.maxWidth = "${choices.size}px";
box.textContent = text;`;

const react = (choices) => `import { ${names(choices)} } from "${PACKAGE}";

export function Money() {
  ${answer(choices, "!", "  ")}
  return <p style={{ maxWidth: ${choices.size} }}>{text}</p>;
}`;

const vue = (choices) => `<script setup lang="ts">
import { ${names(choices)} } from "${PACKAGE}";

${answer(choices, "!")}
</script>

<template>
  <p style="max-width: ${choices.size}px">{{ text }}</p>
</template>`;

const svelte = (choices) => `<script lang="ts">
  import { ${names(choices)} } from "${PACKAGE}";

  ${answer(choices, "!", "  ")}
</script>

<p style="max-width: ${choices.size}px">{text}</p>`;

const angular = (choices) => `import { Component } from "@angular/core";
import { ${names(choices)} } from "${PACKAGE}";

${answer(choices, "!")}

@Component({
  selector: "app-money",
  standalone: true,
  template: \`<p style="max-width: ${choices.size}px">{{ text }}</p>\`,
})
export class MoneyComponent {
  text = text;
}`;

const node = (choices) => `import { ${names(choices)} } from "${PACKAGE}";

${answer(choices, "")}
console.log(\`<p style="max-width: ${choices.size}px">\${text}</p>\`);`;

const iframe = (choices, base) => `<iframe
  src="${embedAddress(choices, base).replace(/&/g, "&amp;")}"
  title="${TITLE[choices.lang]}"
  width="${choices.size}"
  height="${frameHeight(choices)}"
  loading="lazy"
  style="border: 0; max-width: 100%"
></iframe>`;

const WRITERS = { html, module, react, vue, angular, svelte, node, iframe };

export const snippet = (kind, choices, base = SITE) => WRITERS[kind](choices, base);
