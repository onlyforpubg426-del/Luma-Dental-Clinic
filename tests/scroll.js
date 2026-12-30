import { chromium } from "playwright";
import { preview } from "vite";
import { routes } from "../src/data/routes.js";
import fs from "node:fs";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const results = [],
  errors = [];
try {
  for (const [width, height, scale] of [
    [365, 541, 0.53],
    [1440, 900, 0.38],
    [390, 844, 0.6],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: scale,
      hasTouch: width < 600,
      reducedMotion: process.argv.includes("--motion") ? "no-preference" : "reduce",
    });
    page.on("pageerror", (e) => errors.push(String(e)));
    for (const [route, entry] of Object.entries(routes)) {
      if (
        process.argv.includes("--quick") &&
        route !== "/" &&
        route !== "/costs/"
      )
        continue;
      await page.goto(server.resolvedUrls.local[0] + route.slice(1));
      await page.waitForSelector("html[data-hydrated]", { state: "attached" });
      const stats = await page.evaluate(async () => {
        await document.fonts.ready;
        const frame = () =>
          new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        let stops = 0;
        for (
          let y = 0;
          y < document.body.scrollHeight + innerHeight;
          y += Math.round(innerHeight * 0.76)
        ) {
          window.scrollTo({top:y,behavior:"instant"});
          await frame();
          stops++;
          if (
            scrollY + innerHeight >=
            document.documentElement.scrollHeight - 1
          )
            break;
        }
        const issues = [];
        for (const el of document.querySelectorAll(
          "h1,h2,h3,p,button,summary,.pair,.spread,.finderActions,.turn,.bio,.sectionRow,.credentials,.model,.feePreview",
        )) {
          const b = el.getBoundingClientRect();
          if (
            !b.width ||
            b.right < 0 ||
            b.left > innerWidth ||
            !el.checkVisibility() ||
            el.closest(".track,.tourTrack") ||
            (el.closest("details:not([open])") && !el.matches("summary"))
          )
            continue;
          if (
            b.left < -2 ||
            b.right > innerWidth + 2 ||
            el.scrollWidth > el.clientWidth + 5
          )
            issues.push([
              el.className || el.tagName,
              el.textContent.slice(0, 30),
              el.scrollWidth - el.clientWidth,
            ]);
        }
        return {
          stops,
          width: document.documentElement.scrollWidth,
          bottom: scrollY + innerHeight >= document.body.scrollHeight - 2,
          issues,
        };
      });
      results.push({ route, width, ...stats, viewport: width });
      if (
        !results.some(
          (r) =>
            r !== results.at(-1) &&
            r.viewport === width &&
            routes[r.route].page === entry.page,
        )
      ) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({
          path: "reports/s" + width + entry.page + ".jpg",
          fullPage: true,
          quality: 83,
        });
      }
    }
    console.log(width, results.length, errors.slice(0, 2));
    await page.close();
  }
} finally {
  fs.writeFileSync(
    "reports/scroll.json",
    JSON.stringify({ results, errors }, null, 2),
  );
  await browser.close();
  await server.close();
}
