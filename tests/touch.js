import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  for (const gpu of [false, true]) {
    const browser = await chromium.launch({
      channel: "msedge",
      headless: true,
      args: [gpu ? "--enable-unsafe-swiftshader" : "--disable-webgl"],
    });
    try {
      const page = await browser.newPage({
        viewport: { width: 365, height: 541 },
        hasTouch: true,
        isMobile: true,
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(5500);
      const errors = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.goto(server.resolvedUrls.local[0]);
      await page.waitForSelector("html[data-hydrated]", { state: "attached" });
      for (const [width, height] of [
        [390, 844],
        [365, 541],
        [320, 568],
        [430, 932],
        [768, 1024],
        [365, 541],
      ]) {
        await page.setViewportSize({ width, height });
        await page.waitForTimeout(120);
        await page.screenshot({ path: "reports/m" + width + ".jpg" });
      }
      const model = page.locator(".model");
      await model.evaluate((el) => el.scrollIntoView({ block: "center" }));
      const canvas = page.locator(".viewport canvas");
      await canvas.waitFor({ state: "visible" });
      assert.equal(
        await canvas.getAttribute("data-mode"),
        gpu ? "webgl" : "software",
      );
      await page.waitForTimeout(550);
      assert.equal(await page.locator(".backTop").isVisible(), false);
      await page.screenshot({
        path: "reports/teeth" + gpu + ".jpg",
        quality: 94,
      });
      const b = await canvas.boundingBox();
      await page.touchscreen.tap(b.x + b.width * 0.56, b.y + b.height * 0.4);
      await page.waitForSelector(".picked button:nth-child(2)");
      await page.locator('[data-turn="Open"]').tap();
      await page.locator('[data-turn="Left"]').tap();
      await page.locator('[data-turn="Front"]').tap();
      await page.locator(".view").tap();
      await page.locator('[data-n="12"]').tap();
      assert.equal(await page.locator(".count").innerText(), "3 selected");
      await page.locator(".view").tap();
      await canvas.waitFor({ state: "visible" });
      await page.locator(".all").tap();
      assert.equal(await page.locator(".count").innerText(), "32 selected");
      assert.match(
        await page.locator(".runningTotal").innerText(),
        /3,520,000/,
      );
      await page.locator(".extra input").check();
      assert.match(
        await page.locator(".price strong").innerText(),
        /3,522,500/,
      );
      await page.locator('[data-goal="0"]').tap();
      const flat = await page.locator(".price strong").innerText();
      await page.locator(".clear").tap();
      assert.equal(await page.locator(".price strong").innerText(), flat);
      await page.locator(".reset").tap();
      assert.equal(await page.locator(".count").innerText(), "1 selected");
      assert.deepEqual(errors, []);
      console.log(gpu ? "webgl" : "software", "touch OK");
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
