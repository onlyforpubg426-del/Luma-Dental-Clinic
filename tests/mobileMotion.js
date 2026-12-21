import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  for (const [width, height] of [
    [365, 541],
    [390, 844],
    [320, 568],
    [768, 1024],
    [1440, 900],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: width < 900,
      deviceScaleFactor: width >= 768 ? 0.64 : 1,
    });
    page.setDefaultTimeout(5500);
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForSelector(".directorWrap.staged", { state: "attached" });
    const view = async (sel, p, name) => {
      await page
        .locator(sel)
        .evaluate(
          (el, n) =>
            window.scrollTo({
              top:
                scrollY +
                el.getBoundingClientRect().top +
                n * (el.offsetHeight - innerHeight),
              behavior: "instant",
            }),
          p,
        );
      await page.waitForTimeout(680);
      await page.screenshot({
        path: "reports/" + name + width + ".jpg",
        quality: 89,
      });
    };
    const stats = await page.evaluate(() => [
      document.querySelector(".journey").className,
      document.querySelector(".tour").scrollHeight,
      document.querySelector(".tourWindow").clientHeight,
      document.documentElement.scrollWidth,
    ]);
    console.log(width, stats);
    if (stats[0] !== "journey staged") errors.push("no tour " + width);
    await view(".directorWrap", 0, "intro");
    await view(".journey", 0.5, "stop");
    if (width === 365 || width === 390) {
      if (stats[0] === "journey staged") {
        await page.locator(".tourNav button").last().tap();
        await page.waitForTimeout(1250);
        await page.screenshot({ path: "reports/last" + width + ".jpg" });
        assert.equal(
          await page
            .locator(".tourNav button")
            .last()
            .getAttribute("aria-current"),
          "step",
        );
        await view(".journey", 0.01, "start");
        assert.equal(
          await page
            .locator(".tourNav button")
            .first()
            .getAttribute("aria-current"),
          "step",
        );
      }
    }
    await view(".planner", 0, "plan");
    await page
      .locator(".planner")
      .screenshot({ path: "reports/fullPlan" + width + ".jpg", quality: 87 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector(".staged", { state: "detached" });
    assert.equal(await page.locator(".tourTrack article:visible").count(), 3);
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
