import { chromium } from "playwright";
import { preview, createServer } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ reducedMotion: "reduce" });
page.setDefaultTimeout(5000);
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 130));
});
let dev;
const go = async (path) => {
  await page.goto(server.resolvedUrls.local[0] + path);
  await page.waitForSelector("html[data-hydrated]", { state: "attached" });
};
const click = (q) => page.locator(q).first().click();
const txt = (q) => page.locator(q).first().innerText();
try {
  dev = await createServer({ server: { host: "127.0.0.1", port: 0 } });
  await dev.listen();
  await page.goto(dev.resolvedUrls.local[0] + "tests/bits.html");
  await page.getByText("30", { exact: true }).waitFor({ timeout: 15000 });
  console.log("CountUp OK");
  await go("");
  await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
  console.log(
    "axe",
    await page.evaluate(async () =>
      (
        await axe.run({ runOnly: ["label-content-name-mismatch"] })
      ).violations.flatMap((v) => v.nodes.map((n) => n.target)),
    ),
  );
  assert(await page.locator("video").evaluate((v) => v.paused));
  await click(".player");
  await page.waitForFunction(() => !document.querySelector("video").paused);
  await click(".player");
  await click(".spot button");
  await click("#choose-1");
  await click('[data-detail="1"]');
  await click("#treatment [data-book]");
  await page.fill("[name=date]", "2035-05-12");
  await click("#booking form button");
  assert.match(await txt("#selection"), /2035/);
  await click(".edit");
  await click("#booking form button");
  await click(".close-review");
  await click(".catalogToggle");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await click(".tickerControl");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click(".faq summary");
  await click('[data-carousel] [data-move="1"]:visible:not(:disabled)');
  console.log("Home, menu, dialogs, carousel OK");
  await page.setViewportSize({ width: 390, height: 844 });
  await click(".menu");
  await click(".catalogToggle");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  assert.equal(
    await page.locator(".menu").getAttribute("aria-expanded"),
    "false",
  );
  await go("treatments/?group=2");
  await page.waitForSelector("#group-0", { state: "hidden" });
  await page.selectOption("#concern", "1");
  assert(page.url().endsWith("?group=1"));
  await go("team/");
  await page.selectOption("#byTreatment", "6");
  assert.equal(await page.locator(".profileTile").count(), 2);
  await go("smile-gallery/?service=6");
  assert.match(await txt(".caseStory"), /Farah/);
  await click(".casebar button");
  await click(".side");
  await click(".side");
  await page.locator(".compare input").press("ArrowRight");
  assert.equal(await page.inputValue(".compare input"), "51");
  console.log("Mobile menu, filters and gallery OK");
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["costs/", ""]) {
    await go(path);
    await page.locator(".planner").scrollIntoViewIfNeeded();
    await page.waitForSelector(".view:visible");
    await click('[data-turn="Open"]');
    await click('[data-turn="Left"]');
    await click('[data-turn="Front"]');
    await click(".view");
    await click('[data-n="12"]');
    assert.match(await txt(".price strong"), /220,000/);
    await click(".extra input");
    assert.match(await txt(".price strong"), /222,500/);
    await click(".all");
    assert.equal(await txt(".count"), "32 selected");
    await click(".clear");
    await click('[data-goal="1"]');
    await page.selectOption("#method", "4");
    await click(".reset");
    assert.equal(await txt(".count"), "1 selected");
    console.log(path, "3D and chart OK");
  }
  await page.route("**/three.js", (r) => r.abort());
  await go("costs/");
  await click('[data-n="12"]');
  assert.equal(await txt(".count"), "2 selected");
  assert.deepEqual(errors, []);
  console.log("Fallback OK");
} finally {
  console.log("Errors", errors);
  await browser.close();
  await dev?.close();
  await server.close();
}
