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
      await page.locator(sel).evaluate(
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
    assert.equal(stats[3], width);
    assert.equal(stats[0], height <= 600 ? "journey" : "journey staged");
    if (width < 600) {
      await page.waitForSelector(".iceArt.rendered");
      await view(".iceHero", 1, "heroScroll");
      const facts = page.locator(".heroFacts");
      assert(await facts.isVisible());
      assert.equal(await facts.evaluate(el => getComputedStyle(el).opacity), "1");
    }
    await view(".directorWrap", 0, "intro");
    await view(".journey", 0.5, "stop");
    if (height <= 600) {
      // Short phones keep all three actions in normal reading order.
      assert.equal(
        await page.locator(".tourTrack article:not([inert])").count(),
        3,
      );
      for (const step of [2, 0]) {
        await page.locator(".tourNav button").nth(step).tap();
        await page.waitForFunction((index) => {
          const action = document.querySelector("#moment-" + index + " a");
          const rect = action.getBoundingClientRect();
          return (
            document.activeElement === action &&
            rect.top >=
              document.querySelector("header").getBoundingClientRect().bottom &&
            rect.bottom <= innerHeight
          );
        }, step);
        await page.screenshot({
          path: "reports/" + (step ? "last" : "start") + width + ".jpg",
        });
      }
    } else if (width === 390) {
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
