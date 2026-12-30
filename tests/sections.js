import { chromium } from "playwright";
import { preview } from "vite";
import { routes } from "../src/data/routes.js";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
const sections = {
  hero: ".iceHero",
  treatments: "#treatments",
  director: "#about",
  team: "#specialists",
  patients: "#patient-care",
  clinics: "#clinics",
  directions: "#directions",
  gallery: "#smiles",
  reviews: "#patient-voices",
  planner: "#planner",
  offer: ".benefit",
  faq: "#faq",
  guides: "#articles",
  appointments: "#appointments",
  footer: "footer",
};
try {
  for (const mobile of [true, false]) {
    const dir =
      "reports/" +
      (process.argv[2] || "inspection") +
      (mobile ? "/mobile/" : "/desktop/");
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: "no-preference",
    });
    page.setDefaultTimeout(9000);
    page.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await page.goto(server.resolvedUrls.local[0] + path.slice(1));
      await page.waitForSelector("html[data-hydrated]", { state: "attached" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            img.loading = "eager";
            return img.decode().catch(() => {});
          }),
        );
      });
    };
    const shot = (name) => ({
      path: dir + name + ".jpg",
      quality: 92,
      animations: "disabled",
    });
    await go("/");
    await page.waitForSelector(".iceArt.rendered");
    await page.waitForTimeout(1800);
    await page.screenshot(shot("opening"));
    const glError = await page
      .locator(".iceArt canvas")
      .evaluate((canvas) => canvas.getContext("webgl2").getError());
    assert.equal(glError, 0, "The glass texture must upload without errors");
    await page.locator("#treatments").evaluate((el) => {
      window.scrollTo({
        top:
          el.getBoundingClientRect().top +
          scrollY -
          document.querySelector("header").offsetHeight -
          12,
        behavior: "instant",
      });
    });
    const stage = page.locator(".modelStage.rendered canvas");
    await stage.waitFor();
    await page.waitForTimeout(1100);
    assert.equal(
      await stage.evaluate((canvas) => canvas.getContext("webgl2").getError()),
      0,
    );
    await page.screenshot(shot("treatment-finder"));
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForSelector("body:not(.sectionMotion)");
    if (mobile) {
      await page.locator(".menu").tap();
      await page.screenshot(shot("navigation"));
      await page.keyboard.press("Escape");
    }
    for (const [name, selector] of Object.entries(sections)) {
      const el = page.locator(selector).first();
      await el.evaluate((node) => node.scrollIntoView({ block: "start" }));
      if (name === "planner") {
        await page
          .locator(".model")
          .evaluate((node) => node.scrollIntoView({ block: "center" }));
        await page.waitForSelector(".viewport canvas[data-painted]");
        if (!mobile) {
          const positions = await el
            .locator(".planStep")
            .evaluateAll((steps) =>
              steps.map(
                (step) =>
                  step.getBoundingClientRect().top + step.offsetHeight / 2,
              ),
            );
          assert(
            Math.max(...positions) - Math.min(...positions) < 5,
            "Planner headings align",
          );
        }
      }
      await page.waitForTimeout(140);
      // Capture full-height sections without repeating the fixed navigation.
      await el.screenshot({
        ...shot(name),
        style:
          ".skip,header,.backTop,.readingLine {visibility:hidden !important} @media(min-width:981px){.floatVisit{visibility:hidden!important}} .modelStage {position:relative!important;top:auto!important}",
      });
    }
    await page.locator(".model .view").click();
    await page.locator(".model").screenshot(shot("tooth-chart"));
    await page.locator(".planMore summary").first().click();
    await page.locator(".planMore summary").last().click();
    await page.locator("#estimate").screenshot(shot("estimate"));
    await page.locator("#estimate [data-book]").click();
    await page.screenshot(shot("booking"));
    await page.fill("[name=date]", "2035-04-12");
    await page.locator("#booking form .pill").click();
    await page.screenshot(shot("preferences"));
    const seen = new Set(["Home"]);
    for (const [path, route] of Object.entries(routes)) {
      if (path === "/" || (!mobile && seen.has(route.page))) continue;
      await go(path);
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth + 1,
        )
      )
        errors.push(path);
      const name = path.slice(1, -1).replaceAll("/", "-");
      await page.screenshot({ ...shot("pages/" + name), fullPage: true });
      seen.add(route.page);
    }
    console.log(
      dir,
      "captured",
      Object.keys(sections).length,
      "sections and",
      seen.size,
      "templates",
    );
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
