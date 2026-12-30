import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 1380, height: 840 },
  deviceScaleFactor: 0.65,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 360));
});
page.setDefaultTimeout(9000);
const shot = async (name) => {
  await page.waitForTimeout(600);
  await page.screenshot({
    path: "reports/sequence-" + name + ".jpg",
    quality: 87,
  });
};
const seek = async (progress) => {
  await page.locator(".treatmentSequence").evaluate((el, p) => {
    const offset =
      el.offsetHeight - 0.6 * el.querySelector(".modelStage").offsetHeight;
    scrollTo({
      top:
        scrollY +
        el.getBoundingClientRect().top -
        0.58 * innerHeight +
        p * offset,
      behavior: "instant",
    });
  }, progress);
};
try {
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector(".journey.staged", { state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  await shot("hero");
  await seek(0.17);
  await shot("start");
  await page.waitForSelector(".modelStage.rendered");
  for (const [p, title] of [
    [0.17, "Implants"],
    [0.5, "Clear aligners"],
    [0.75, "Veneers"],
    [0.96, "Smile makeovers"],
    [0.17, "Implants"],
  ]) {
    await seek(p);
    await page
      .locator(".modelCaption span")
      .filter({ hasText: title })
      .waitFor();
    await shot(title.replaceAll(" ", "-"));
  }
  await page.locator(".modelCaption button").press("ArrowRight");
  for (const section of ["#patient-voices", "#planner", "#appointments"]) {
    await page
      .locator(section)
      .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await shot(section.slice(1));
  }
  await seek(0.15);
  for (let i = 1; i < 7; i++) {
    await page.locator(".finderTabs button").nth(i).click();
    const tiles = page.locator(".serviceGrid:not([hidden]) .serviceTile");
    for (const tile of await tiles.all()) {
      await tile.click();
      await page.waitForFunction(
        (label) =>
          document.querySelector(".modelCaption span").textContent === label,
        (await tile.textContent()).trim(),
      );
    }
  }
  await page.locator("#tab-featured").click();
  for (const width of [1440, 850, 390, 320]) {
    await page.setViewportSize({ width, height: width === 320 ? 640 : 840 });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await shot("top" + width);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      true,
    );
    await seek(0.38);
    await shot("grid" + width);
    await page
      .locator("#featured .serviceTile")
      .filter({ hasText: "Braces" })
      .click();
    await page
      .locator(".modelCaption span")
      .filter({ hasText: "Braces" })
      .waitFor();
    await shot("choice" + width);
    await page
      .locator("#featured .serviceDetails:not([hidden]) .close")
      .click();
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".modelStage.rendered").waitFor({ state: "detached" });
  await page.locator("#tab-care-1").click();
  await page
    .locator("#care-1 .serviceTile")
    .filter({ hasText: "Whitening" })
    .click();
  await page
    .locator(".modelCaption span")
    .filter({ hasText: "Whitening" })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Model sequence, reverse scroll, selection, reflow and reduced motion passed",
  );
} finally {
  console.log(errors);
  await browser.close();
  await server.close();
}
