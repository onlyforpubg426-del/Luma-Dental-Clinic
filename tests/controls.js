import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const go = async (path) => {
    await page.goto(server.resolvedUrls.local[0] + path);
    await page.waitForSelector("html[data-hydrated]", { state: "attached" });
    await page.evaluate(() => document.fonts.ready);
  };
  const el = (selector) => page.locator(selector).first();
  const focused = (selector) =>
    page.waitForFunction((s) => document.activeElement.matches(s), selector);
  const escape = () => page.keyboard.press("Escape");
  const closed = () =>
    page.waitForSelector("dialog[open]", { state: "detached" });
  const checkPress = async (selector, scale) => {
    const control = el(selector);
    await control.evaluate((node) =>
      node.scrollIntoView({ block: "center", behavior: "instant" }),
    );
    const { x, y, width, height } = await control.boundingBox();
    await page.mouse.move(x + width / 2, y + height / 2);
    await page.mouse.down();
    const pressed = await control.evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.scale, style.filter];
    });
    await page.mouse.move(1, 1);
    await page.mouse.up();
    assert.deepEqual(pressed, [scale, "brightness(0.92)"], selector);
    assert.equal(await page.locator("dialog[open]").count(), 0);
  };

  await go("treatments/whitening/");
  await checkPress("header .pill", "0.975");
  assert((await el(".catalogToggle").boundingBox()).width >= 44);
  await el("header nav > a[href='/costs/']").focus();
  assert(
    await el("#navigation").evaluate(
      (nav) =>
        parseFloat(nav.style.getPropertyValue("--lens-x")) ===
        document.activeElement.offsetLeft,
    ),
  );
  await el(".catalogToggle").click();
  assert.equal(await el("#catalog a[aria-current]").innerText(), "Whitening");
  await page.keyboard.press("Tab");
  await focused("#catalog a");
  await escape();
  await focused(".catalogToggle");
  await page.setViewportSize({ width: 390, height: 844 });
  await el(".menu").click();
  await focused("#navigation > a:first-child");
  assert.equal(
    await el("#navigation").evaluate(
      (nav) => nav.querySelector(":scope > a").getAnimations().length,
    ),
    0,
  );
  await el(".catalogToggle").click();
  await page.waitForSelector("#catalog details[open] a[aria-current]");
  await escape();
  await focused(".catalogToggle");
  await escape();
  await focused(".menu");
  assert(await el("#navigation").evaluate((nav) => nav.inert));
  // Reopen during dismissal and use search directly from the menu.
  await el(".menu").click();
  await page.keyboard.press("Control+k");
  await focused(".explorer input");
  await escape();
  await focused(".openExplorer");
  await el(".menu").click();
  await page.setViewportSize({ width: 1024, height: 740 });
  await page.waitForSelector("header:not(.expanded) nav:not([inert])");
  assert.equal(await page.locator("main[inert]").count(), 0);

  await go("team/");
  await checkPress(".profileTile:visible", "0.988");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await checkPress(".profileTile:visible", "none");
  await go("");
  await checkPress(".serviceTile:visible", "none");
  await checkPress(".highlights button", "none");
  for (const [opener, dialog] of [
    ["header .pill", "#booking"],
    [".openExplorer", ".explorer"],
    [".contactLinks button", ".infoSheet"],
  ]) {
    await el(opener).click();
    const sheet = el(dialog);
    await page.waitForSelector(dialog + "[open]");
    assert.equal(
      await sheet.evaluate((node) => node.getAnimations().length),
      0,
    );
    const rect = await sheet.boundingBox();
    await page.mouse.click(rect.x + 8, rect.y + rect.height / 2);
    assert(
      await sheet.evaluate((node) => node.open),
      "inset click on " + dialog,
    );
    await page.mouse.down();
    await page.mouse.move(2, 2);
    await page.mouse.up();
    assert(
      await sheet.evaluate((node) => node.open),
      "drag away from " + dialog,
    );
    await page.mouse.click(2, 2);
    await closed();
    assert(
      await el(opener).evaluate((node) => node === document.activeElement),
    );
    await el(opener).click();
    await escape();
    await closed();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Press cancellation, lens, keyboard, nested menus, resize, dialogs and reduced motion passed",
  );
} finally {
  await browser.close();
  await server.close();
}
