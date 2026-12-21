import { chromium } from "playwright";
import { preview } from "vite";
import fs from "node:fs";
import { routes } from "../src/data/routes.js";
const baseline = process.argv.includes("--baseline");
const output = baseline ? "../migration-backups/baseline" : "reports";
fs.mkdirSync(output, { recursive: true });
const server = await preview({
  configFile: false,
  build: {
    outDir: baseline ? "../migration-backups/original-production" : "dist",
  },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({ channel: "msedge", headless: true });
const origin = server.resolvedUrls.local[0].slice(0, -1);
const errors = [],
  results = {};
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 240));
  });
  for (const path of Object.keys(routes)) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(origin + path);
    await page.waitForSelector(baseline ? ".catalog" : "html[data-hydrated]", {
      state: "attached",
      timeout: 5000,
    });
    await page.evaluate(() => document.fonts.ready);
    const key = path.replaceAll("/", "_");
    await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
    const issues = await page.evaluate(async () =>
      (
        await axe.run(document, {
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
        })
      ).violations.map((v) => v.id),
    );
    results[path] = {
      issues,
      bytes: await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .reduce((n, r) => n + r.transferSize, 0),
      ),
      layout: {},
    };
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      results[path].layout[width] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.body.offsetHeight,
        document.querySelector("h1").offsetHeight,
      ]);
      if ([390, 1440].includes(width))
        await page.screenshot({
          path: output + "/" + key + width + ".jpg",
          fullPage: true,
          quality: 76,
          animations: "disabled",
        });
    }
    fs.writeFileSync(
      output + "/audit.json",
      JSON.stringify({ results, errors }, null, 2),
    );
  }
  console.log(Object.keys(results).length, errors.slice(0, 4));
} finally {
  await browser.close();
  await server.close();
}
