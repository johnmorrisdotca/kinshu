// The family's card, dark card and icon in docs/images, taken from the built site (`pnpm pictures`). No server: the
// browser reads site/ through a made-up host.
import { existsSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import { chromium } from "@playwright/test";
import { captureDrawing, composeThumbnails } from "./family-thumbnail.mjs";

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const COIN = `<svg id="coin" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="400" height="400">
  <circle cx="50" cy="50" r="48" fill="#2f5d4a"/><circle cx="50" cy="50" r="35" fill="none" stroke="#e0b43b" stroke-width="7"/>
  <circle cx="50" cy="50" r="13" fill="#e0b43b"/></svg>`;

const browser = await chromium.launch();
const open = async (colorScheme) => {
  const context = await browser.newContext({ viewport: { width: 1140, height: 900 }, reducedMotion: "reduce", colorScheme });
  const page = await context.newPage();
  await page.route("http://kinshu.test/**", (route) => {
    const { pathname } = new URL(route.request().url());
    const file = `site${pathname.endsWith("/") ? `${pathname}index.html` : pathname}`;
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? "application/octet-stream" });
  });
  await page.goto("http://kinshu.test/?lang=en");
  await page.locator("#map svg.chizu").waitFor();
  await page.locator("#amount").fill("18886");
  await page.locator("#flag img").waitFor();
  await page.addStyleTag({ content: "#note { display: none }" });
  await page.locator("#map .czm-controls, #map .czm-zoom").evaluateAll((all) => {
    for (const one of all) one.style.display = "none";
  });
  return page;
};

const light = await open("light");
const dark = await open("dark");
const lightDrawing = await captureDrawing(light, ".stage");
const darkDrawing = await captureDrawing(dark, ".stage");
const page = await browser.newPage();
await page.setContent(COIN);
const icon = await captureDrawing(page, "#coin");
for (const one of await composeThumbnails({ page, light: lightDrawing, dark: darkDrawing, icon, label: "Kinshu 金種", grow: 2 })) {
  console.log(`docs/images/${one.file}: ${Math.round(one.bytes / 1024)} KB`);
}
await browser.close();
