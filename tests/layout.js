import { chromium } from "playwright";
import { preview } from "vite";
import { routes } from "../src/data/routes.js";
import fs from "node:fs";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({
  channel: "msedge",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [],
  captured = new Set();
try {
  const page = await browser.newPage({
    deviceScaleFactor: 0.4,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(String(e)));
  for (const [path, route] of Object.entries(routes)) {
    await page.goto(server.resolvedUrls.local[0] + path.slice(1));
    await page.waitForSelector("html[data-hydrated]", { state: "attached" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        Array.from(document.images, (el) => {
          el.loading = "eager";
          return el.decode().catch(() => {});
        }),
      );
    });
    for (const width of [319, 375, 390, 768, 1024, 1440, 1885]) {
      await page.setViewportSize({
        width,
        height: width < 350 ? 541 : width < 500 ? 844 : 900,
      });
      const issues = await page.evaluate(async () => {
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        const problems = [];
        if (document.documentElement.scrollWidth > innerWidth + 1)
          problems.push("page overflow");
        const desc = (el) =>
          el.tagName +
          "." +
          el.className +
          " " +
          el.textContent.trim().slice(0, 24);
        const visible = (el) =>
          el.offsetWidth > 0 &&
          el.checkVisibility() &&
          !el.closest(
            "[hidden],dialog:not([open]),[aria-hidden=true],.track,.reviewBelt,.tourTrack,.catalog,.viewport,.gumline",
          ) &&
          (!el.closest("details:not([open])") || el.matches("summary"));
        const elements = [
          ...document.querySelectorAll(
            "h1,h2,h3,h4,p,summary,label,button,a,select,.brand,.pill,small,figure,article,section",
          ),
        ].filter(visible);
        // Check computed text roles after every responsive layout change.
        for (const el of document.querySelectorAll("body *")) {
          if (!el.offsetWidth || !Array.from(el.childNodes).some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim(),
          )) continue;
          const style = getComputedStyle(el);
          const display = el.closest("h1,h2,.benefit h3");
          const family = display ? "DM Serif Display" : "Manrope";
          const weights = display ? ["400"] : ["400", "500", "600"];
          if (!style.fontFamily.includes(family) || style.fontStyle !== "normal" ||
              !weights.includes(style.fontWeight))
            problems.push("type " + desc(el) + " " + style.font);
        }
        for (const el of elements) {
          const r = el.getBoundingClientRect();
          if (
            (r.left < -2 || r.right > innerWidth + 2) &&
            !el.closest(".slider,.carousel")
          )
            problems.push("outside " + desc(el));
          if (
            el.scrollWidth > el.clientWidth + 4 &&
            el.clientWidth &&
            el.matches("button,summary,h1,h2,h3,label,p,a") &&
            getComputedStyle(el).whiteSpace !== "nowrap"
          )
            problems.push(
              "wide " + desc(el) + " " + (el.scrollWidth - el.clientWidth),
            );
        }
        const controls = elements.filter(
          (el) => el.matches("button,a,select,summary") && el.offsetHeight > 20,
        );
        for (const [i, el] of controls.entries()) {
          const a = el.getBoundingClientRect();
          for (const other of controls.slice(i + 1)) {
            if (
              el.contains(other) ||
              other.contains(el) ||
              el.closest("header,footer") !== other.closest("header,footer")
            )
              continue;
            const b = other.getBoundingClientRect();
            if (
              Math.min(a.right, b.right) - Math.max(a.left, b.left) > 4 &&
              Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 4
            )
              problems.push("overlap " + desc(el) + " / " + desc(other));
          }
        }
        return problems;
      });
      if (issues.length) errors.push({ path, width, issues });
      if (!captured.has(route.page) && [319, 1440].includes(width))
        await page.screenshot({
          fullPage: true,
          path: "reports/audit-" + route.page + width + ".jpg",
          quality: 86,
          animations: "disabled",
        });
    }
    captured.add(route.page);
    fs.writeFileSync("reports/layout.json", JSON.stringify(errors, null, 2));
  }
  console.log(
    "Audited",
    Object.keys(routes).length,
    "routes across 7 sizes.",
    errors.length,
    "flagged cases",
  );
  if (
    errors.some(
      (e) => typeof e === "string" || e.issues.includes("page overflow"),
    )
  )
    process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
