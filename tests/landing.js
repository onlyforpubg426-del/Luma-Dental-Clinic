import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(7500);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector(".iceArt.rendered");
  const scroll = (n) =>
    page.evaluate((n) => {
      const travel =
        document.querySelector(".iceHero").offsetHeight -
        document.querySelector("header").offsetHeight -
        12;
      window.scrollTo({ top: travel * n, behavior: "instant" });
    }, n);
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height });
    await scroll(0.89);
    await page.waitForTimeout(600);
    const offset = await page.evaluate(() => {
      const a = document.querySelector(".iceArt").getBoundingClientRect();
      const b = document
        .querySelector(".serviceGrid:not([hidden]) .artSlot")
        .getBoundingClientRect();
      return Math.hypot(
        a.left + a.width / 2 - b.left - b.width / 2,
        a.top + a.height / 2 - b.top - b.height * 0.34,
      );
    });
    console.log(width, "landing offset", offset);
    assert(offset < 4);
    await scroll(1);
    await page.waitForSelector(".services.landed");
    await page.waitForFunction(() => {
      const cards = [
        ...document.querySelectorAll("#featured .onStage .glassArt"),
      ];
      return (
        cards.length >= 2 &&
        cards.every((el) => getComputedStyle(el).opacity === "1")
      );
    });
    await page.locator("#tab-care-1").click();
    await page.waitForSelector("#care-1 .onStage");
    await page.locator("#tab-featured").click();
    await scroll(0);
    await page.waitForFunction(() =>
      document.querySelector(".iceArt").style.scale.startsWith("1"),
    );
  }
  await page.locator(".sceneToggle").click();
  await scroll(1);
  await page.waitForSelector(".services:not(.choreographed)");
  await page.locator("#featured .serviceTile").first().click();
  assert.equal(await page.locator(".serviceDetails:visible").count(), 1);
} finally {
  await browser.close();
  await server.close();
}
