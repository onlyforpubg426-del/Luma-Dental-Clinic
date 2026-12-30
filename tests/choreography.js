import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const errors = [];
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [365, 541],
  ]) {
    const page = await browser.newPage({ viewport: { width, height } });
    page.setDefaultTimeout(8500);
    page.on("pageerror", (error) => errors.push(error.message));
    const home = server.resolvedUrls.local[0];
    const settle = () =>
      page.evaluate(async () => {
        await document.fonts.ready;
        for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
      });
    async function at(id) {
      await page.waitForFunction(
        (key) => document.activeElement.id === key,
        id,
      );
      await settle();
      const [top, bottom, header] = await page
        .locator("#" + id)
        .evaluate((node) => {
          const rect = (
            node.querySelector("h2") || node
          ).getBoundingClientRect();
          return [
            rect.top,
            rect.bottom,
            document.querySelector("header").getBoundingClientRect().bottom,
          ];
        });
      assert(
        top >= header - 2 && top < height && bottom > header,
        width + " " + id + " top " + top + " header " + header,
      );
    }
    await page.goto(home + "#directions");
    await page.waitForSelector("body.sectionMotion");
    await at("directions");
    for (const id of [
      "clinics",
      "faq",
      "appointments",
      "smiles",
      "specialists",
      "planner",
      "patient-care",
      "articles",
      "patient-voices",
      "treatments",
    ]) {
      await page.evaluate((key) => {
        location.hash = key;
      }, id);
      await at(id);
    }
    await page.evaluate(() => {
      location.hash = "care-1";
    });
    await at("tab-care-1");
    assert.equal(
      await page.locator("#tab-care-1").getAttribute("aria-selected"),
      "true",
    );
    await page.evaluate(() => {
      location.hash = "about";
    });
    await page.waitForFunction(() => document.activeElement.id === "about");
    await settle();
    await page.keyboard.press("Tab");
    assert(
      await page.evaluate(() =>
        document.activeElement.matches(".portraitBadge"),
      ),
    );
    if (width >= 981) {
      const director = page.locator(".directorWrap.staged:not(.flow)");
      for (const progress of [0.3, 0.98, 0]) {
        await director.evaluate((node, fraction) => {
          scrollTo({
            top: scrollY + node.getBoundingClientRect().top +
              fraction * (node.offsetHeight - innerHeight),
            behavior: "instant",
          });
        }, progress);
        await settle();
        const [top, draw, opacity] = await director.evaluate((node) => [
          node.querySelector("#about").getBoundingClientRect().top,
          Number(getComputedStyle(node.querySelector(".credentials")).getPropertyValue("--draw")),
          Number(getComputedStyle(node.querySelector(".directorDetails div:last-child")).opacity),
        ]);
        assert(Math.abs(top) < 2);
        assert(progress === 0.3 ? draw > 0.4 && draw < 0.6 : draw === Math.round(progress));
        assert.equal(opacity, progress > 0.9 ? 1 : 0);
      }
    }
    await page.evaluate(() => {
      location.hash = "clinics";
    });
    await at("clinics");
    const tracker = page.locator(".tourNav");
    async function checkTracker() {
      assert(await page.locator(".tourIndex").isVisible());
      assert.equal(await tracker.locator("button:visible").count(), 3);
      assert(await tracker.evaluate((nav) =>
        getComputedStyle(nav, "::before").display !== "none" &&
        getComputedStyle(nav.firstElementChild, "::before").content !== "none"
      ));
    }
    await checkTracker();
    if (height > 600) {
      for (const ratio of [0.99, 0, 0.5, 0.01, 0.96]) {
        await page.locator(".journey").evaluate((node, p) => {
          const top = scrollY + node.getBoundingClientRect().top;
          scrollTo({
            top:
              top +
              p *
                (node.offsetHeight - node.querySelector(".tour").offsetHeight),
            behavior: "instant",
          });
        }, ratio);
        await settle();
        const state = await page.evaluate(() => {
          const panel = document.querySelector(
            ".tourTrack article:not([inert])",
          );
          const frame = document.querySelector(".tourWindow").getBoundingClientRect();
          const card = panel.getBoundingClientRect();
          const index = Number(panel.id.split("-")[1]);
          return [
            panel.id,
            document
              .querySelector(".tourNav [aria-current=step]")
              .getAttribute("aria-controls"),
            card.width < frame.width,
            Math.abs(card.left - frame.left - (frame.width - card.width) * index / 2) < 2,
          ];
        });
        const id = "moment-" + Math.round(ratio * 2);
        assert.deepEqual(
          state,
          [id, id, true, true],
          width + " fast scroll at " + ratio + " " + state,
        );
      }
      await page.evaluate(() => {
        location.hash = "moment-1";
      });
      await page.waitForSelector("#moment-1:not([inert])");
      await settle();
      await page.locator("#moment-1 a").focus();
      await page.evaluate(() =>
        window.scrollBy({ top: innerHeight, behavior: "instant" }),
      );
      await settle();
      assert(
        await page.evaluate(() =>
          document.activeElement.matches(".tourNav [aria-current=step]"),
        ),
      );
    }
    await page.locator(".tourTop a").focus();
    await page.keyboard.press("Enter");
    await at("directions");
    await page.keyboard.press("Tab");
    assert(
      await page.evaluate(() =>
        document.activeElement.matches(".clinicRow button"),
      ),
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector(".staged", { state: "detached" });
    await page.evaluate(() => {
      location.hash = "clinics";
    });
    await at("clinics");
    assert.equal(
      await page.locator(".tourTrack article:not([inert])").count(),
      3,
    );
    assert.equal(
      await page
        .locator(".tourTrack")
        .evaluate((node) => getComputedStyle(node).transform),
      "none",
    );
    await checkTracker();
    for (const index of [1, 2, 0]) {
      const button = tracker.locator("button").nth(index);
      await button.press("Enter");
      await settle();
      assert.equal(await button.getAttribute("aria-current"), "step");
      assert.equal(await page.locator(".tourIndex").textContent(), "0" + (index + 1) + " / 03");
      assert.equal(await tracker.evaluate((nav) => Number(nav.style.getPropertyValue("--progress"))), index / 2);
      assert(await page.locator("#moment-" + index + " .branchAction:focus").count());
    }
    console.log(
      width,
      "hash destinations, focus, clinic access and reduced motion passed",
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
