import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import process from "node:process";

const [flag, port, ...extra] = process.argv.slice(2);
if (flag !== undefined && (flag !== "--port" || (port !== "7895" && port !== "7896") || extra.length > 0)) {
  throw new Error("Usage: pnpm site [--port 7895|7896]");
}

rmSync("site", { recursive: true, force: true });
mkdirSync("site", { recursive: true });
copyFileSync("demo/main.js", "site/main.js");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Kinshu</title>
  <script type="importmap">
  {
    "imports": {
      "@johnmorrisdotca/kinshu": "../dist/index.js",
      "@johnmorrisdotca/hata/element/define": "../node_modules/@johnmorrisdotca/hata/dist/element-define.js",
      "@johnmorrisdotca/chizu/element/define": "../node_modules/@johnmorrisdotca/chizu/dist/element-define.js",
      "@johnmorrisdotca/kuni": "../node_modules/@johnmorrisdotca/kuni/dist/index.js"
    }
  }
  </script>
  <style>
    body { margin: 0; font: 16px/1.45 "Iowan Old Style", Palatino, Georgia, serif; color: #1c1915; background: #f6f1e7; }
    main { max-width: 880px; margin: 0 auto; padding: 32px 20px 64px; }
    h1 { font-weight: 600; font-size: 32px; margin: 0 0 8px; }
    .lead { margin: 0 0 20px; }
    label { display: block; margin: 10px 0; }
    [hidden] { display: none !important; }
    select, input, button { font: inherit; }
    select, input { padding: 6px 8px; }
    .mode { display: flex; gap: 8px; margin-bottom: 12px; }
    button[aria-pressed="true"] { background: #214337; color: #f6f1e7; }
    .choices { display: flex; flex-wrap: wrap; gap: 8px; margin: 8px 0 12px; }
    .choices button { padding: 8px 12px; }
    .choices button[data-mark="right"] { background: #214337; color: #f6f1e7; }
    .choices button[data-mark="wrong"] { background: #8a3b3b; color: #f6f1e7; }
    .timeline { list-style: none; padding: 0; margin: 8px 0 12px; }
    .timeline li { padding: 4px 0; border-top: 1px solid #e4dccb; }
    .mast { display: flex; align-items: center; flex-wrap: wrap; gap: 12px 16px; margin: 4px 0 12px; }
    .mast h2 { margin: 0; font-size: 32px; font-weight: 600; line-height: 1.1; }
    .names { flex: 1 1 160px; min-width: 0; }
    .mast p { margin: 4px 0 0; color: #5c564c; }
    .controls { margin-left: auto; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px 16px; max-width: 100%; }
    .controls label { display: flex; align-items: center; gap: 8px; margin: 0; min-width: 0; max-width: 100%; }
    .controls select, .controls input { max-width: 100%; }
    .controls input[type="number"] { width: 6rem; }
    .record h3 { margin: 18px 0 0; font-size: 13px; font-weight: 600; color: #5c564c; }
    .pieces { list-style: none; padding: 0; margin: 0; }
    .pieces li { display: flex; justify-content: space-between; gap: 16px; padding: 7px 0; border-top: 1px solid #e4dccb; }
    .pieces .when { color: #5c564c; text-align: right; }
    .story { margin: 12px 0 0; }
    chizu-map { display: block; width: 100%; margin: 0 0 16px; background: #fff; border: 1px solid #e4dccb; }
    .note { color: #5c564c; }
    @media (max-width: 640px) {
      .mast h2 { font-size: 26px; }
      .controls { margin-left: 0; width: 100%; justify-content: flex-start; }
      .controls label { width: 100%; }
    }
    /* A control's words are a label, not text to select. Fields stay selectable. */
    :where(button, summary, select, label, [role="button"], [role="tab"], [role="switch"], [role="checkbox"], [role="radio"], [role="menuitem"], [role="option"], input[type="range"], input[type="checkbox"], input[type="radio"]) { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
    label :is(textarea, input:not([type="range"], [type="checkbox"], [type="radio"]), [contenteditable]) { -webkit-user-select: text; user-select: text; }
  </style>
</head>
<body>
  <main>
    <h1>Kinshu</h1>
    <p class="lead">Where a currency is legal tender, and the notes and coins that make an amount.</p>
    <div id="app"></div>
  </main>
  <script type="module" src="./main.js?v=16"></script>
</body>
</html>
`;

writeFileSync("site/index.html", html);
console.log("wrote site/");

if (port !== undefined) {
  const host = "127.0.0.1";
  const vendorModule = /^\/node_modules\/@johnmorrisdotca\/(chizu|hata|kuni)\/dist\/(?:[\w-]+\/)*[\w-][\w.-]*\.js$/;
  createServer(async (request, response) => {
    const pathname = request.url?.split("?", 1)[0] ?? "";
    const path = pathname === "/site/" ? "/site/index.html" : pathname;
    const isHtml = path === "/site/index.html";
    const isModule = path === "/site/main.js" || path === "/dist/index.js" || vendorModule.test(path);
    if ((!isHtml && !isModule) || (request.method !== "GET" && request.method !== "HEAD")) {
      response.writeHead(404).end();
      return;
    }

    try {
      const body = await readFile(new URL(`..${path}`, import.meta.url));
      response.writeHead(200, { "Content-Type": isHtml ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8" });
      response.end(body);
    } catch (error) {
      response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
    }
  }).listen(Number(port), host, () => console.log(`http://${host}:${port}/site/`));
}
