// Builds the static demo for GitHub Pages from Kazoku UI's shared header, footer and stylesheet, plus Kinshu's page, styles and compiled library.
import { readFileSync, rmSync, mkdirSync, writeFileSync, cpSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname } from "node:path";
import process from "node:process";
import { buildFamilyParts, familyCssPath } from "@johnmorrisdotca/kazoku-ui/family-style";
import { FAMILY_SCRIPT, familyFooter, familyHead, familyHeader, familyUnreviewed } from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml, pageHeaderHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { build } from "esbuild";
import { publishThumbnails, thumbnailHead } from "./family-thumbnail.mjs";

const [flag, port, ...extra] = process.argv.slice(2);
if (flag !== undefined && (flag !== "--port" || !/^78(7[5-9]|[89]\d)$/.test(port ?? "") || extra.length > 0)) {
  throw new Error("Usage: pnpm site [--port 7875 to 7899]");
}

const id = "kinshu";
const DESCRIPTION = "Look up any currency: its notes and coins, where it is used, and its past.";
const ALT = "Kinshu: a world map with Japan coloured, beside 18,886 yen laid out as notes and coins.";
const icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='44' fill='%232f5d4a'/%3E%3Ccircle cx='50' cy='50' r='32' fill='none' stroke='%23e0b43b' stroke-width='6'/%3E%3Ctext x='50' y='65' font-size='42' text-anchor='middle' fill='%23f3efe4'%3E金%3C/text%3E%3C/svg%3E";
const HEADER = {
  en: { name: "Kinshu 金種", what: "Currencies, their cash and their history", description: DESCRIPTION },
  ja: { name: "金種 Kinshu", what: "通貨の現金と歴史", description: "どの通貨でも、紙幣と硬貨、使える国・地域、歴史を調べられます。" },
};
const credits = pageCreditsHtml(
  {
    en: ["Currency names, symbols and places: Unicode CLDR (Unicode-3.0). Notes, coins and history: official pages named on each record. Country names: Kuni. Map: Chizu with Natural Earth (public domain). Flags: Hata, from flag-icons (MIT). Exchange rates are not fetched here."],
    ja: ["通貨の名前・記号・使える国・地域：Unicode CLDR（Unicode-3.0）。紙幣・硬貨・歴史：各データに記載した公式ページ。国名：Kuni。地図：Chizu と Natural Earth（パブリックドメイン）。旗：Hata（flag-icons、MIT）。このページは為替レートを取得しません。"],
  },
  { href: "https://github.com/johnmorrisdotca/kinshu/blob/main/NOTICE.md" },
);
const embedCredits = pageCreditsHtml(
  {
    en: ["Kinshu (MIT). Data: Unicode CLDR. Map: Chizu with Natural Earth."],
    ja: ["Kinshu（MIT）。データ：Unicode CLDR。地図：Chizu と Natural Earth。"],
  },
  { href: "https://johnmorrisdotca.github.io/kinshu/", embed: true },
);

rmSync("site", { recursive: true, force: true });
mkdirSync("site", { recursive: true });
cpSync("demo/kinshu.css", "site/kinshu.css");
writeFileSync("site/family.css", readFileSync(familyCssPath(), "utf8"));

// Each <!-- family:key --> and <!--frame:key--> in demo/index.html and demo/embed.html is replaced by the text below.
const parts = {
  head: `${familyHead({ id, title: "Kinshu 金種 — Currencies, cash and history", description: DESCRIPTION })}
    ${thumbnailHead(JSON.parse(readFileSync("package.json", "utf8")), { alt: ALT })}`,
  icon,
  header: familyHeader({ id, links: [{ href: "docs/index.html", say: "pageDocs" }, { href: "api.html", say: "pageApi" }] }),
  unreviewed: familyUnreviewed({ id }),
  footer: familyFooter({ id }),
  script: `<script>${FAMILY_SCRIPT}</script>
    <script type="module" src="kazoku-parts.js"></script>
    <script type="module" src="embed-panel.js"></script>`,
};
const filled = (file, frame) =>
  readFileSync(`demo/${file}`, "utf8")
    .replace(/<!-- ?family:([A-Za-z]+) ?-->/g, (_match, key) => parts[key])
    .replace(/<!--frame:([a-z]+)-->/g, (_match, key) => frame[key]);
writeFileSync("site/index.html", filled("index.html", { header: pageHeaderHtml(HEADER), credits }));
writeFileSync("site/embed.html", filled("embed.html", { credits: embedCredits }));

// Chizu and Hata load their drawings when asked, so the scripts are split into chunks.
await build({
  entryPoints: { main: "demo/main.js", embed: "demo/embed.js", "embed-panel": "demo/embed-panel.js" },
  alias: { "@johnmorrisdotca/kinshu": "./dist/index.js" },
  outdir: "site",
  chunkNames: "chunks/[name]-[hash]",
  bundle: true,
  splitting: true,
  format: "esm",
  minify: true,
  charset: "utf8",
  logLevel: "warning",
});
await buildFamilyParts("site");
publishThumbnails(".", "site");
console.log("site/ is ready: serve it, or let the Pages workflow publish it.");

if (port !== undefined) {
  const host = "127.0.0.1";
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".wasm": "application/wasm" };
  createServer(async (request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(request.url?.split("?", 1)[0] ?? "");
    } catch {
      response.writeHead(400).end();
      return;
    }
    const path = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    if (path.split("/").includes("..") || (request.method !== "GET" && request.method !== "HEAD")) {
      response.writeHead(404).end();
      return;
    }
    try {
      const body = await readFile(`site${path}`);
      response.writeHead(200, { "Content-Type": `${types[extname(path)] ?? "application/octet-stream"}; charset=utf-8` });
      response.end(body);
    } catch {
      response.writeHead(404).end();
    }
  }).listen(Number(port), host, () => console.log(`http://${host}:${port}/`));
}
