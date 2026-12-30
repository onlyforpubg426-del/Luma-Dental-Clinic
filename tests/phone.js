import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const before = process.argv.includes("--baseline");
const dir = "reports/phone/" + (before ? "before" : "after");
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  page.setDefaultTimeout(9000);
  const shot = (name) =>
    page.screenshot({
      path: dir + "/" + name + ".jpg",
      scale: "css",
      quality: 92,
    });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector(".iceArt.rendered");
  await page.waitForTimeout(1600);
  await shot("hero");
  const profile = await page.evaluate(async () => {
    const hero = document.querySelector(".iceHero");
    const art = document.querySelector(".iceArt");
    const bar = document.querySelector("header").offsetHeight;
    const travel = hero.offsetHeight - bar - 12;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    let last = await frame();
    const intervals = [];
    for (let i = 1; i <= 36; i++) {
      scrollTo({ top: (travel * i) / 36, behavior: "instant" });
      const now = await frame();
      intervals.push(now - last);
      last = now;
    }
    const arrived = performance.now();
    while (+art.style.opacity > 0.05 && performance.now() - arrived < 1800)
      await frame();
    return {
      bar,
      buffer: art.querySelector("canvas").width,
      settleMs: Math.round(performance.now() - arrived),
      medianMs: Math.round(intervals.sort((a, b) => a - b)[18]),
    };
  });
  console.log(profile);
  await page.waitForSelector(".modelStage.rendered");
  await page.waitForTimeout(500);
  await shot("finder");
  for (const p of [0.85, 0.65, 0.45, 0.25]) {
    await page.evaluate(
      (n) =>
        scrollTo({
          top:
            n *
            (document.querySelector(".iceHero").offsetHeight -
              document.querySelector("header").offsetHeight -
              12),
          behavior: "instant",
        }),
      p,
    );
    await page.waitForTimeout(280);
    await shot("tooth-" + Math.round(p * 100));
  }
  const align = async (selector, top) => {
    await page
      .locator(selector)
      .first()
      .evaluate(
        (el, y) =>
          window.scrollTo({
            top: scrollY + el.getBoundingClientRect().top - y,
            behavior: "instant",
          }),
        top,
      );
    await page.waitForTimeout(420);
  };
  const check = async () => {
    await align("#featured .serviceTile", 116);
    const overlap = await page.evaluate(
      () =>
        document.querySelector(".modelStage").getBoundingClientRect().bottom -
        document.querySelector("#featured .serviceTile").getBoundingClientRect()
          .top,
    );
    if (page.viewportSize().width === 390) await shot("cards");
    if (!before) assert(overlap <= 0);
    await checkGallery();
  };
  const checkGallery = async () => {
    const y = page.viewportSize().height - 100;
    await align(".viewOptions .side", y);
    const result = await page.evaluate(() => {
      const btn = document.querySelector(".viewOptions .side"),
        rect = btn.getBoundingClientRect();
      const floating = document.querySelector(".floatVisit");
      return {
        float: getComputedStyle(floating).position,
        top: Math.round(floating.getBoundingClientRect().top),
        hits: [rect.left + 12, rect.x + rect.width / 2, rect.right - 13].every(
          (x) =>
            btn.contains(
              document.elementFromPoint(x, rect.y + rect.height / 2),
            ),
        ),
      };
    });
    console.log(page.viewportSize().width, result);
    if (page.viewportSize().width === 390)
      await shot(
        page.url().includes("smile-gallery") ? "gallery-page" : "gallery",
      );
    if (!before) {
      assert(result.hits);
      assert.notEqual(result.float, "fixed");
      await page.locator(".viewOptions .side").tap();
      await page.getByRole("button", { name: "Use slider" }).tap();
    }
  };
  await check();
  if (!before) {
    assert(profile.bar <= 60);
    for (const [width, height] of [
      [320, 568],
      [430, 932],
      [768, 1024],
    ]) {
      await page.setViewportSize({ width, height });
      await check();
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(server.resolvedUrls.local[0] + "smile-gallery/");
    await page.waitForSelector("html[data-hydrated]", { state: "attached" });
    await checkGallery();
    await page.locator(".menu").tap();
    await page.waitForTimeout(400);
    await shot("menu");
    assert.deepEqual(errors, []);
  }
} finally {
  await browser.close();
  await server.close();
}
