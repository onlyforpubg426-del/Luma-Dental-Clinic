import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import { springs } from "../src/features/motionPolicy.js";

for (const preset of Object.values(springs)) assert.equal(preset.bounce, 0);

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const session = await page.context().newCDPSession(page);
const media = async (overrides = {}) => {
  const values = {
    "prefers-reduced-motion": "reduce",
    "prefers-reduced-transparency": "no-preference",
    "prefers-contrast": "no-preference",
    "forced-colors": "none",
    ...overrides,
  };
  await session.send("Emulation.setEmulatedMedia", {
    features: Object.entries(values).map(([name, value]) => ({ name, value })),
  });
};
const style = (selector, property, pseudo = null) =>
  page.locator(selector).first().evaluate(
    (el, [prop, part]) => getComputedStyle(el, part)[prop],
    [property, pseudo],
  );

try {
  await media();
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
  await page.evaluate(() => document.fonts.ready);
  assert.match(await style("body", "fontFamily"), /Manrope/);
  assert.match(await style(".detailLine", "fontFamily"), /DM Serif Display/);
  for (const selector of [".detailLine", ".smileLine", ".smileStroke", ".iceScene"]) {
    assert.equal(await style(selector, "opacity"), "1", selector);
    assert.equal(await style(selector, "transform"), "none", selector);
  }
  assert.match(await style("h1 em", "fontFamily"), /DM Serif Display/);
  assert.equal(await style("h1 em", "fontStyle"), "normal");
  assert.equal(await style("h1", "fontWeight"), "400");
  assert.equal(await style("html", "scrollBehavior"), "auto");
  assert.equal(await style(".smileLine", "animationName"), "none");
  assert.equal(await style(".pearlGlow", "animationName"), "none");
  assert.equal(await style(".pearlField i", "animationName"), "none");
  assert.equal(await style(".ribbonLights", "display"), "none");
  assert.equal(await style(".highlights button", "backdropFilter"), "blur(12px)");
  await page.locator(".menu").click();
  assert.equal(await style("header", "backdropFilter"), "blur(22px)");

  await media({ "prefers-reduced-transparency": "reduce" });
  for (const selector of ["header", ".highlights button", ".portraitBadge", ".tourImage > span"]) {
    assert.equal(await style(selector, "backdropFilter"), "none", selector);
    assert.equal(await style(selector, "backgroundColor"), "rgb(255, 255, 255)", selector);
  }
  await page.keyboard.press("Escape");
  await page.locator(".openExplorer").click();
  assert.equal(await style("dialog[open]", "backdropFilter", "::backdrop"), "none");
  await page.keyboard.press("Escape");
  await media({ "prefers-contrast": "more" });
  assert.equal(await style(".highlights button", "outlineStyle"), "solid");
  assert.equal(await style(".visitFields", "backgroundImage"), "none");
  assert.equal(await style(".smileLine", "color"), "rgb(3, 73, 157)");
  assert.equal(await style(".heroActions .primary", "backgroundColor"), "rgb(3, 73, 157)");
  await page.keyboard.press("Tab");
  assert.equal(await style(":focus-visible", "outlineWidth"), "3px");
  await media({ "forced-colors": "active" });
  assert.equal(await style(".pill", "outlineStyle"), "solid");
  assert.equal(await style(":focus-visible", "outlineWidth"), "3px");

  // Transparency preferences must not suppress normal scroll choreography.
  await media({ "prefers-reduced-motion": "no-preference", "prefers-reduced-transparency": "reduce" });
  await page.waitForSelector("body.sectionMotion");
  assert.equal(await style(".highlights button", "backdropFilter"), "none");
  await media();
  await page.waitForSelector("body:not(.sectionMotion)");
  assert.equal(await style(".highlights button", "backdropFilter"), "blur(12px)");
  // Disabling automatic scrolling must not hide access to the other stories.
  await page.locator('.reviewTools button[aria-controls="reviews"]').click();
  assert.equal(await page.locator("#reviews figure:visible").count(), 10);
  assert.deepEqual(errors, []);
  console.log("Type, surfaces, keyboard focus and live accessibility preferences passed");
} finally {
  await browser.close();
  await server.close();
}
