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
  const orbit = () =>
    page
      .locator(".ribbonLights")
      .evaluateAll((lights) =>
        lights.map((light) => light.getAttribute("transform")),
      );
  const [initialAngle] = await orbit();
  assert.ok(initialAngle);
  await page.waitForFunction(
    (angle) =>
      document.querySelector(".ribbonLights").getAttribute("transform") !==
      angle,
    initialAngle,
  );
  const [back, front] = await orbit();
  assert.equal(back, front, "The orbit stays aligned across the tooth");
  await page.waitForFunction(() =>
    [...document.querySelectorAll(".heroFacts a")].every((link) =>
      link
        .getAttribute("aria-label")
        .startsWith(link.querySelector("strong").textContent + " "),
    ),
  );
  for (const [width, height] of [
    [390, 844],
    [820, 680],
    [1024, 768],
    [1440, 900],
    [1890, 880],
  ]) {
    await page.setViewportSize({ width, height });
    const layout = await page.evaluate(() => {
      const rect = (selector) =>
        document.querySelector(selector).getBoundingClientRect();
      const scene = rect(".iceScene");
      const links = document.querySelectorAll(
        ".heroVisit a, .heroVisit button, .highlights button",
      );
      return {
        center: (scene.left + scene.width / 2) / innerWidth,
        mobileClear: rect(".heroVisit").bottom <= scene.top,
        controls: [...links]
          .filter((el) => el.offsetWidth)
          .every((el) => {
            const box = el.getBoundingClientRect();
            return box.left >= 0 && box.right <= innerWidth;
          }),
      };
    });
    assert(Math.abs(layout.center - 0.5) < 0.02, "Centered tooth at " + width);
    assert(layout.controls, "Hero links fit at " + width);
    if (width < 761) assert(layout.mobileClear, "Keep flight path clear");
  }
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
    // The glide reaches the model at 92% of travel, before the poster fades out.
    await scroll(0.92);
    await page.waitForFunction(() => {
      const opacity = parseFloat(
        document.querySelector(".iceArt").style.opacity,
      );
      return opacity > 0 && opacity < 0.13;
    });
    const offset = await page.evaluate(() => {
      const a = document.querySelector(".iceArt").getBoundingClientRect();
      const b = document.querySelector(".modelAnchor").getBoundingClientRect();
      return Math.hypot(
        a.left + a.width / 2 - b.left - b.width / 2,
        a.top + a.height / 2 - b.top - b.height * 0.34,
      );
    });
    console.log(width, "landing offset", offset);
    assert(offset < 4);
    assert.equal(
      await page
        .locator(".lightRibbon")
        .first()
        .evaluate((el) => getComputedStyle(el).opacity),
      "0",
    );
    await scroll(1);
    await page.waitForSelector(".services.landed");
    await page.waitForSelector(".modelStage.rendered canvas");
    await page.waitForFunction(() => {
      const cards = [
        ...document.querySelectorAll("#featured .serviceTile .glassArt"),
      ];
      return (
        cards.length >= 2 &&
        cards.every(
          (el) =>
            getComputedStyle(el).opacity === "1" &&
            getComputedStyle(el.closest(".serviceTile")).opacity === "1",
        )
      );
    });
    await page.locator("#tab-care-1").click();
    await page.waitForSelector("#care-1 .serviceTile:visible");
    await page.locator("#tab-featured").click();
    await scroll(0);
    await page.waitForFunction(() =>
      document.querySelector(".iceArt").style.scale.startsWith("1"),
    );
  }
  await page.locator(".sceneToggle").click();
  const pausedOrbit = await orbit();
  assert.equal(
    await page
      .locator(".pearlGlow")
      .evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await scroll(1);
  await page.waitForSelector(".services:not(.choreographed)");
  assert.deepEqual(await orbit(), pausedOrbit);
  await page.locator("#featured .serviceTile").first().click();
  assert.equal(await page.locator(".serviceDetails:visible").count(), 1);
} finally {
  await browser.close();
  await server.close();
}
