import process from "node:process";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.KINSHU_TEST_PORT;
if (port !== "7895" && port !== "7896") {
  throw new Error("Set KINSHU_TEST_PORT to 7895 or 7896 before running the demo tests.");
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
    url: `${origin}/site/`,
    reuseExistingServer: false,
  },
});
