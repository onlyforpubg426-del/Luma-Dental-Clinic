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
  assert.equal(await page.locator(".iceHero.turning").count(),0);
  assert.equal(await page.locator(".serviceTile:visible").count(),6);
  await click("#featured .serviceTile");
  assert.match(await txt(".serviceDetails:visible"),/110,000/);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".serviceDetails:visible").count(),0);
  await click(".sampleMap button:last-child");
  await click(".slotGrid button");
  await click(".visitFields [data-book]");
  assert.match(await txt(".slotNotice"), /08:45/);
  await page.fill("[name=date]", "2035-05-12");
  await click("#booking form .pill");
  assert.match(await txt("#selection"), /2035/);
  await click(".edit");
  await click("#booking form .pill");
  await click(".close-review");
  await click(".catalogToggle");
  await page.keyboard.press("Escape");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForSelector(".iceHero.turning");
  await page.evaluate(()=>window.scrollTo({top:220,behavior:"instant"}));
  await page.waitForSelector(".iceArt.rendered canvas");
  await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  await page.waitForSelector(".iceArt.rendered");
  await click(".sceneToggle");
  assert.equal(await page.locator(".iceHero").getAttribute("data-paused"), "true");
  const surface = page.locator(".iceArt canvas");
  const before = await surface.screenshot();
  const {x, y, width} = await surface.boundingBox();
  await page.mouse.move(x + width / 2, y + width / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * .75, y + width / 2, {steps: 8});
  await page.mouse.up();
  assert(!before.equals(await surface.screenshot()));
  await page.locator(".modelTools button").press("Home");
  await click(".sceneToggle");
  assert.equal(await page.locator(".iceHero").getAttribute("data-paused"), "false");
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
  const compare = await page.locator(".compare").boundingBox();
  const handleX = compare.x + compare.width * 0.51 + 12;
  const handleY = compare.y + compare.height / 2;
  await page.mouse.move(handleX, handleY);
  await page.mouse.down();
  assert.equal(await page.inputValue(".compare input"), "51");
  await page.mouse.move(handleX + compare.width * 0.2, handleY);
  await page.mouse.up();
  assert.equal(await page.inputValue(".compare input"), "71");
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
    await page.locator(".methodOptions").getByText("Veneers", { exact: true }).click();
    assert.equal(await page.inputValue("#method"), "4");
    assert.equal(await page.locator(".planMetrics").isVisible(), false);
    await click("#estimate .planMore summary");
    assert.equal(await txt(".planMetrics .level"), "Moderate");
    await click("#estimate .planTeam summary");
    assert(await page.locator(".planTeam .matches a:visible").count());
    await click("#estimate .branchTabs button:nth-child(2)");
    await click("#estimate [data-book]");
    assert.equal(await page.inputValue("#booking [name=reason]"), "4");
    assert.equal(await txt("#booking [aria-pressed=true]"), "Garden");
    await page.keyboard.press("Escape");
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
