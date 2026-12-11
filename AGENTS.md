# Kinshu development / Kinshu の開発

## English

- Use Node.js 24 and pnpm 10.34.10. Install with `pnpm install --frozen-lockfile`.
- Run `pnpm check` for Biome (`pnpm lint`), strict TypeScript (`pnpm typecheck`), the package build, and Vitest with V8 coverage. `pnpm test --coverage` runs the coverage check alone. The line, branch, function, and statement floors in `vitest.config.ts` may only rise.
- Demo tests use Playwright with Chromium screenshots and axe accessibility scans. Check that the assigned port is free with `lsof -iTCP:7895 -sTCP:LISTEN`, then run `KINSHU_TEST_PORT=7895 pnpm test:demo`. Use 7896 explicitly in both commands if needed. Public CI runs the demo suite.
- Generate and compare screenshot baselines in the pinned Linux Chromium image from `.github/workflows/ci.yml`. To refresh a baseline after an intended visual change, add `--update-snapshots=changed` to the demo test command and review the changed PNGs before committing them.
- Regenerate `src/data/*.data.ts` with `pnpm data` from the CLDR and Kuni sources named in the generator scripts.

## 日本語

- Node.js 24 と pnpm 10.34.10 を使い、`pnpm install --frozen-lockfile` で依存関係をインストールします。
- `pnpm check` は Biome（`pnpm lint`）、TypeScript の厳密な型チェック（`pnpm typecheck`）、ビルド、V8 カバレッジ付きの Vitest を実行します。`pnpm test --coverage` はカバレッジ検査のみを実行します。`vitest.config.ts` の行・分岐・関数・文のカバレッジ下限は引き下げません。
- デモは Playwright で Chromium のスクリーンショット比較と axe のアクセシビリティ検査を行います。`lsof -iTCP:7895 -sTCP:LISTEN` で空きを確認してから `KINSHU_TEST_PORT=7895 pnpm test:demo` を実行します。必要に応じて両方のコマンドで 7896 を指定します。公開 CI でも実行されます。
- 基準画像の作成と比較には `.github/workflows/ci.yml` に固定された Linux 版 Chromium イメージを使います。意図した表示変更を反映する場合は、デモのテストコマンドに `--update-snapshots=changed` を追加し、変更された PNG をコミット前に確認します。
- `src/data/*.data.ts` は、生成スクリプトが指定する CLDR と Kuni のデータから `pnpm data` で再生成します。
