# Kinshu development / Kinshu の開発

## English

- Use Node.js 24 and pnpm 10.34.10. Install with `pnpm install --frozen-lockfile`.
- Run `pnpm check` for Biome (`pnpm lint`), strict TypeScript (`pnpm typecheck`), the package build, and Vitest with V8 coverage. `pnpm test --coverage` runs the coverage check alone. The line, branch, function, and statement floors in `vitest.config.ts` may only rise.
- Ports are 7875 to 7899 only: 7875 the demo (`pnpm site --port 7875`), 7876 the tests, 7877 pictures, 7878 and up anything else.
- Demo tests use Playwright with Chromium and axe accessibility scans. Check that the port is free with `lsof -iTCP:7876 -sTCP:LISTEN`, then run `KINSHU_TEST_PORT=7876 pnpm test:demo`. Public CI runs the demo suite.
- `pnpm test:usage` builds and runs every file in `examples/` against the package as npm packs it. The guides hold the same text, and `demo/snippets.js` writes it.
- Regenerate `src/data/*.data.ts` with `pnpm data` from the CLDR and Kuni sources named in the generator scripts.

## 日本語

- Node.js 24 と pnpm 10.34.10 を使い、`pnpm install --frozen-lockfile` で依存関係をインストールします。
- `pnpm check` は Biome（`pnpm lint`）、TypeScript の厳密な型チェック（`pnpm typecheck`）、ビルド、V8 カバレッジ付きの Vitest を実行します。`pnpm test --coverage` はカバレッジ検査のみを実行します。`vitest.config.ts` の行・分岐・関数・文のカバレッジ下限は引き下げません。
- ポートは 7875 から 7899 だけを使います。7875 はデモ（`pnpm site --port 7875`）、7876 はテスト、7877 は画像、7878 以降はそのほかの用途です。
- デモは Playwright と Chromium でテストし、axe でアクセシビリティを検査します。`lsof -iTCP:7876 -sTCP:LISTEN` で空きを確認してから `KINSHU_TEST_PORT=7876 pnpm test:demo` を実行します。公開 CI でも実行されます。
- `pnpm test:usage` は、npm が作るパッケージを使って `examples/` のすべてのファイルを実行します。ガイドには同じコードがあり、`demo/snippets.js` が同じコードを書きます。
- `src/data/*.data.ts` は、生成スクリプトが指定する CLDR と Kuni のデータから `pnpm data` で再生成します。
