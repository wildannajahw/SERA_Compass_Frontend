import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Every file in docs/previews is one component card. Its first line holds
// the card size, e.g. <!-- @dsCard group="Actions" height=150 width=1280 -->
const dir = join(dirname(fileURLToPath(import.meta.url)), "../../docs/previews");
const previews = readdirSync(dir)
  .filter((f) => f.endsWith(".html"))
  .map((f) => {
    const first = readFileSync(join(dir, f), "utf8").split("\n", 1)[0];
    const num = (key: string, fallback: number) => Number(first.match(new RegExp(`${key}=(\\d+)`))?.[1] ?? fallback);
    // `external` marks a card another company's script draws, so what it shows depends on reaching
    // that company rather than on our code. Screenshotting it would compare the network, not the UI.
    return { name: f.replace(/\.html$/, ""), width: num("width", 720), height: num("height", 300), external: /\bexternal\b/.test(first) };
  })
  .filter((p) => !p.external);

for (const { name, width, height } of previews) {
  for (const theme of ["light", "dark"] as const) {
    test(`${name} · ${theme}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
      // Missing local files fail the test; outside images (sample flags) may be offline in CI.
      page.on("response", (r) => r.url().startsWith("http://localhost") && r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));

      await page.setViewportSize({ width, height });
      await page.goto(`/preview/${name}?theme=${theme}`);
      // Overlays (modal, toast, command palette) render into a portal, so wait for any visible text.
      await page.waitForFunction(
        () => (document.getElementById("root")?.childElementCount ?? 0) > 0 || document.body.innerText.trim().length > 0,
      );
      await page.waitForTimeout(300); // let enter animations settle
      await page.evaluate(() => document.fonts.ready);

      expect(errors, "console errors while rendering").toEqual([]);
      await expect(page).toHaveScreenshot(`${name}-${theme}.png`, { fullPage: true });
    });
  }
}
