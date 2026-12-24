import process from "node:process";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.KINSHU_TEST_PORT ?? "7876";
if (!/^78(7[5-9]|[89]\d)$/.test(port)) {
  throw new Error("KINSHU_TEST_PORT must be a port from 7875 to 7899.");
}

const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/browser",
  updateSnapshots: "none",
  workers: 1,
  expect: { toHaveScreenshot: { animations: "disabled", scale: "css" } },
  use: { baseURL: origin, locale: "en-US", colorScheme: "light", reducedMotion: "reduce" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1120, height: 900 } } }],
  webServer: {
    command: `pnpm site --port ${port}`,
    url: `${origin}/`,
    reuseExistingServer: false,
  },
});
