import { chromium } from "playwright";
import { preview } from "vite";
import { routes } from "../src/data/routes.js";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  for (const [width, height] of [
    [5160, 2376],
    [1440, 900],
    [981, 768],
    [1920, 1080],
    [2560, 1440],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: Math.min(1, 990 / width),
      reducedMotion: "reduce",
    });
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForSelector("html[data-hydrated]", { state: "attached" });
    await page.evaluate(() => document.fonts.ready);
    const check = async () =>
      await page.evaluate(() => {
        const header = document.querySelector("header");
        const boxes = [...header.children]
          .filter((el) => el.offsetWidth)
          .map((x) => x.getBoundingClientRect());
        return [
          document.documentElement.scrollWidth,
          Math.round(header.offsetWidth),
          getComputedStyle(document.querySelector("nav")).fontSize,
          boxes.every((x, i) => !i || x.left >= boxes[i - 1].right - 1) &&
            boxes.at(-1).right <= header.getBoundingClientRect().right + 1,
        ];
      });
    const top = await check();
    await page.screenshot({ path: "reports/w" + width + ".jpg", quality: 85 });
    await page.locator("#treatments").evaluate((x) => x.scrollIntoView());
    await page.waitForTimeout(140);
    const compact = await check();
    console.log(width, top, compact);
    if (width === 5160)
      await page.screenshot({ path: "reports/wfinder.jpg", quality: 85 });
    for (const [w, , , fits] of [top, compact]) {
      assert.equal(w, width);
      assert(fits);
    }
    if (width === 5160) {
      for (const route of Object.keys(routes)) {
        await page.goto(server.resolvedUrls.local[0] + route.slice(1));
        await page.waitForSelector("html[data-hydrated]", {
          state: "attached",
        });
        await page.evaluate(() => document.fonts.ready);
        const [w, , , fits] = await check();
        assert.equal(w, width, route);
        assert(fits, route);
        if (route === "/treatments/implants/")
          await page.screenshot({ path: "reports/wdetail.jpg", quality: 85 });
      }
      console.log("30 routes passed at 5160px");
    }
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
