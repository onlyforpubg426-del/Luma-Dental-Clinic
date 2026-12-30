import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--disable-webgl"],
});
try {
  for (let run = 0; run < (process.argv.includes("--repeat") ? 3 : 1); run++) {
    const page = await browser.newPage({
      viewport: { width: 365, height: 541 },
      isMobile: true,
      reducedMotion: "no-preference",
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await session.send("Network.enable");
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 100,
      downloadThroughput: 200000,
      uploadThroughput: 75000,
    });
    await page.addInitScript(() => {
      window.reveal = [];
      for (const type of ["animationstart", "animationend"]) {
        document.addEventListener(type, (event) => {
          if (event.animationName === "ray" && event.target.matches(".iceArt"))
            window.reveal.push([type, event.elapsedTime]);
        });
      }
      window.tasks = [];
      new MutationObserver((_, observer) => {
        if (document.querySelector("body.sectionMotion")) {
          window.motionTime = Math.round(performance.now());
          observer.disconnect();
        }
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ["class"],
      });
      new PerformanceObserver((list) =>
        window.tasks.push(
          ...list.getEntries().map((e) => Math.round(e.duration)),
        ),
      ).observe({ type: "longtask", buffered: true });
      new MutationObserver((_, observer) => {
        if (document.documentElement?.hasAttribute("data-hydrated")) {
          window.readyTime = Math.round(performance.now());
          observer.disconnect();
        }
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ["data-hydrated"],
      });
    });
    await page.goto(server.resolvedUrls.local[0], {
      waitUntil: "domcontentloaded",
    });
    await page.waitForSelector("html[data-hydrated]", { state: "attached" });
    await page.waitForSelector("body.sectionMotion", { state: "attached" });
    assert.equal(await page.locator(".journey.staged").count(), 0);
    assert.equal(await page.locator(".tourTrack article:not([inert])").count(), 3);
    await page.waitForFunction(() =>
      window.reveal.some(([type]) => type === "animationend"),
    );
    assert.deepEqual(await page.evaluate(() => window.reveal), [
      ["animationstart", 0],
      ["animationend", 1.05],
    ]);
    const poster = await page.locator(".iceArt img").evaluate(async (img) => {
      await img.decode();
      return {
        source: new URL(img.currentSrc).pathname,
        width: img.naturalWidth,
        requests: performance.getEntriesByType("resource")
          .filter((entry) => entry.name.includes("/assets/ice-molar"))
          .map((entry) => ({
            path: new URL(entry.name).pathname,
            bytes: entry.transferSize,
          })),
      };
    });
    assert.equal(poster.source, "/assets/ice-molar-720.webp");
    assert.equal(poster.width, 720);
    // CSS masks can add a cache revalidation entry for the same image.
    assert.deepEqual([...new Set(poster.requests.map((r) => r.path))], [poster.source]);
    const bytes = poster.requests.reduce((total, r) => total + r.bytes, 0);
    assert.ok(bytes > 0 && bytes < 110000, JSON.stringify(poster.requests));
    assert.equal(await page.evaluate(() => performance.getEntriesByType("resource")
      .some((entry) => entry.name.endsWith("/molar.bin"))), false);
    console.log(
      await page.evaluate(
        (verbose) => ({
          fcp: performance.getEntriesByName("first-contentful-paint")[0]
            ?.startTime,
          reveal: window.reveal,
          dom: Math.round(
            performance.getEntriesByType("navigation")[0]
              .domContentLoadedEventEnd,
          ),
          marks: performance
            .getEntriesByType("mark")
            .map((m) => m.name + " " + Math.round(m.startTime)),

          hydrated: window.readyTime,
          motion: window.motionTime,
          tasks: window.tasks.splice(0),
          resources:
            verbose &&
            performance
              .getEntriesByType("resource")
              .filter((r) => r.transferSize > 0)
              .map(
                (r) =>
                  r.name.split("/").pop() +
                  " " +
                  Math.round(r.transferSize / 1000) +
                  "@" +
                  Math.round(r.responseEnd),
              ),
        }),
        process.argv.includes("--verbose"),
      ),
    );
    if (!process.argv.includes("--startup")) {
      await page
        .locator("#planner .choices")
        .evaluate((el) =>
          el.scrollIntoView({ behavior: "instant", block: "center" }),
        );
      const canvas = page.locator(".viewport canvas[data-mode='software']");
      await canvas.waitFor({ state: "visible" });
      await canvas.evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
      // The software renderer can be initialized before its first painted frame.
      await page.waitForFunction(() => {
        const canvas = document.querySelector('.viewport canvas[data-mode="software"]');
        if (!canvas?.clientWidth) return false;
        const pixel = canvas.getContext("2d").getImageData(
          canvas.width * 0.56, canvas.height * 0.4, 1, 1,
        );
        return pixel.data[3] > 0;
      });
      console.log(
        await page.evaluate(() => ({
          mode: document.querySelector(".viewport canvas").dataset.mode,
          tasks: window.tasks,
          overflow: document.documentElement.scrollWidth - innerWidth,
        })),
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        0,
      );
      const position = await canvas.evaluate((el) => ({
        x: el.clientWidth * 0.56,
        y: el.clientHeight * 0.4,
      }));
      await canvas.tap({ position });
      await page.waitForSelector(".picked button:nth-child(2)");
      console.log("Throttled touch OK");
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
