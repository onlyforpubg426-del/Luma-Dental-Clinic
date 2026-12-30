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
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", (event) => {
      window.transitionStarted = !!event.viewTransition;
      event.viewTransition?.finished.then(() => {
        window.transitionFinished = true;
      });
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  page.setDefaultTimeout(10000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
  for (const width of [320, 375, 390, 768, 981, 1024, 1280, 1440]) {
    const height = width < 500 ? 844 : width === 768 ? 1024 : 820;
    await page.setViewportSize({ width, height });
    assert.equal(await page.evaluate(() => document.body.scrollWidth), width);
    for (const item of await page.locator(".highlights button").all()) {
      const box = await item.boundingBox();
      assert(
        box.x >= 0 && box.x + box.width <= width,
        "Treatment control clipped at " + width,
      );
    }
  }
  const explorer = page.locator(".explorer");
  await page.locator('.highlights [data-explore="3"]').click();
  assert.equal(await explorer.locator("h3").innerText(), "Whitening");
  await explorer.locator(".addTreatment").click();
  const input = explorer.locator("input");
  await input.fill("absent");
  assert.equal(await explorer.locator(".matches button").count(), 0);
  await input.fill("veneers");
  await input.press("Enter");
  assert.deepEqual(await explorer.locator("h3").allTextContents(), [
    "Whitening",
    "Veneers",
  ]);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    assert(await explorer.evaluate((el) => el.scrollWidth === el.clientWidth));
    assert(
      await explorer
        .locator("article")
        .evaluateAll((items) =>
          items.every(
            (item) =>
              item.querySelector(".doctorLink").getBoundingClientRect()
                .bottom <=
              item.querySelector(".pill").getBoundingClientRect().top,
          ),
        ),
    );
  }
  await explorer.locator('[data-book="4"]').click();
  assert.equal(await page.inputValue("#booking [name=reason]"), "4");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Control+k");
  await input.fill("Sara");
  await input.press("ArrowDown");
  await page.keyboard.press("Enter");
  await explorer.locator(".priceLink").click();
  await page.waitForFunction(
    () => document.querySelector("#method")?.value === "10",
  );
  // The incoming document must also opt in, even for a deep link.
  await page.waitForFunction(() => window.transitionStarted !== undefined);
  assert.equal(await page.evaluate(() => window.transitionStarted), true);
  await page.waitForFunction(() => window.transitionFinished);
  await page.goto(server.resolvedUrls.local[0] + "smile-gallery/");
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
  await page.locator(".playCompare").click();
  await page.waitForFunction(
    () => Number(document.querySelector(".compare input").value) > 60,
  );
  await page.locator(".playCompare").click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".playCompare", { state: "hidden" });
  await page.locator(".openExplorer").click();
  await input.fill("checkup");
  await input.press("Enter");
  assert.equal(await explorer.locator("h3").innerText(), "Checkups");
  await explorer.locator(".priceLink").click();
  await page.waitForURL("**/costs/**");
  await page.waitForFunction(() => window.transitionStarted !== undefined);
  assert.equal(await page.evaluate(() => window.transitionStarted), false);
  assert.deepEqual(errors, []);
  console.log(
    "Responsive hero, treatment search, comparison, booking, costs and gallery reveal passed",
  );
} finally {
  await browser.close();
  await server.close();
}
