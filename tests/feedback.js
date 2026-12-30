import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ deviceScaleFactor: 0.85 });
page.setDefaultTimeout(6000);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
try {
  await page.goto(process.env.PREVIEW_URL || "http://127.0.0.1:4183/");
  await page.waitForSelector(".clinicStack");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [319, 541],
    [390, 844],
    [760, 950],
    [1440, 900],
    [1885, 885],
  ]) {
    await page.setViewportSize({ width, height });
    for (const [name, selector] of [
      ["intro", ".iceIntro"],
      ["directions", "#directions"],
      ["estimate", "#estimate .price"],
    ]) {
      await page
        .locator(selector)
        .evaluate(
          (el, top) =>
            scrollTo({
              top: top
                ? 0
                : scrollY +
                  el.getBoundingClientRect().top -
                  document.querySelector("header").offsetHeight -
                  12,
              behavior: "instant",
            }),
          name === "intro",
        );
      await page.waitForTimeout(name === "intro" ? 1500 : 650);
      await page.screenshot({
        path: "reports/update-" + width + name + ".jpg",
        quality: 90,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      if (name === "intro") {
        const space = await page.evaluate(
          () =>
            document.querySelector(".iceIntro p").getBoundingClientRect().top -
            document.querySelector(".smileStroke path").getBoundingClientRect()
              .bottom,
        );
        console.log(width, "hero text gap", space);
        assert.ok(space > 0);
      }
    }
    const icons = await page.locator("#estimate .est svg").evaluateAll((els) =>
      els.map((el) => {
        const rect = el.getBoundingClientRect(),
          card = el.parentElement.getBoundingClientRect();
        return Math.abs(rect.y + rect.height / 2 - card.y - card.height / 2);
      }),
    );
    assert.ok(
      icons.every((diff) => diff < 1),
      JSON.stringify(icons),
    );
    for (const i of [1, 2, 0]) {
      await page.locator(".clinicRow button[aria-expanded]").nth(i).click();
      assert.equal(
        await page
          .locator(".sampleMap button")
          .nth(i)
          .getAttribute("aria-pressed"),
        "true",
      );
      assert.equal(await page.locator(".directionsInfo:visible").count(), 1);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(500);
  assert.equal(
    await page
      .locator(".iceIntro")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
