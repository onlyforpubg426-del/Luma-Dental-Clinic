import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 0.62,
});
page.setDefaultTimeout(5500);
const origin = server.resolvedUrls.local[0];
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 140));
});
const shot = async (name, sel, ratio = 0) => {
  if (sel)
    await page
      .locator(sel)
      .first()
      .evaluate(
        (el, p) =>
          window.scrollTo({
            top:
              scrollY +
              el.getBoundingClientRect().top +
              (p === 0 ? -76 : (el.offsetHeight - innerHeight) * p),
            behavior: "instant",
          }),
        ratio,
      );
  await page.waitForTimeout(900);
  await page.screenshot({ path: "reports/d" + name + ".jpg", quality: 85 });
};
try {
  await page.goto(origin);
  await page.waitForSelector(".journey.staged", { state: "attached" });
  await shot("hero");
  await shot("finder", ".services");
  await shot("about", ".directorWrap", 0.72);
  await shot("team", "#specialists");
  await shot("needs", ".patients");
  await shot("tour", ".journey", 0.5);
  await page.locator(".tourNav button").last().click();
  await page.waitForTimeout(1450);
  assert.equal(
    await page.locator(".tourNav button").last().getAttribute("aria-current"),
    "step",
  );
  await page.locator(".tourNav button").first().click();
  await page.waitForTimeout(1450);
  assert.equal(
    await page.locator(".tourNav button").first().getAttribute("aria-current"),
    "step",
  );
  await page.locator(".tourTop a").click();
  await page.waitForTimeout(1400);
  await shot("gallery","#smiles");
  await shot("reviews", "#patient-voices");
  await page.locator(".reviewTools [aria-controls]").click();
  assert.equal(await page.locator(".readAll figure:visible").count(), 10);
  await shot("planner", "#planner");
  await shot("foot", "footer", 1);
  for (const [width, height] of [
    [1366, 650],
    [1024, 768],
    [768, 900],
    [320, 640],
  ]) {
    await page.setViewportSize({ width, height });
    await shot(String(width), "#home");
    assert.equal(await page.locator(".directorWrap.staged").count(), 1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("mobile", "#home");
  await shot("list", ".services");
  await shot("mobileTour", ".journey");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForSelector(".staged", {state: "detached"});
  assert.equal(await page.locator(".staged").count(), 0);
  await page.locator("#tab-care-1").click();
  await page.locator("#care-1 .serviceTile").filter({hasText:"Whitening"}).click();
  await page.getByRole("button", { name: "Estimate cost", exact: true }).click();
  assert.equal(await page.inputValue("#method"), "3");
  await page.locator(".returnToFinder").click();
  assert.equal(
    await page.evaluate(() =>
      document.activeElement.textContent.trim(),
    ),
    "Whitening",
  );
  await page.locator("#tab-care-1").press("ArrowRight");
  await page.locator("#care-2 .serviceTile").filter({hasText:"Implants"}).click();
  await page.locator("#care-2 .serviceActions a:visible").first().click();
  await page.waitForFunction(
    () => document.querySelector("#byTreatment")?.value === "6",
  );
  await page.goBack();
  await page.waitForSelector("#care-2:visible");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + "treatments/implants/");
  await shot("implant");
  await page.locator(".feePreview").click();
  await page.waitForFunction(
    () => document.querySelector("#method")?.value === "6",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Scroll sequences, motion preferences, review grid, finder and fee links passed",
  );
} finally {
  console.log(errors.slice(0, 4));
  await browser.close();
  await server.close();
}
