import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  reporter: process.env.CI ? [["html", { open: "never" }], ["list"]] : "list",
  expect: {
    // threshold: how different one pixel may be (0–1; the default 0.2 misses subtle shade changes).
    // maxDiffPixelRatio: how many pixels may differ (anti-aliasing noise between runs).
    toHaveScreenshot: { threshold: 0.02, maxDiffPixelRatio: 0.002, animations: "disabled", caret: "hide" },
  },
  use: {
    baseURL: "http://localhost:4173",
    browserName: "chromium",
    deviceScaleFactor: 1,
    // Use an installed Chrome instead of Playwright's download, e.g. CHROME_PATH=/usr/bin/google-chrome
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  webServer: {
    command: "node scripts/serve.mjs",
    url: "http://localhost:4173/preview/Button",
    reuseExistingServer: !process.env.CI,
  },
});
