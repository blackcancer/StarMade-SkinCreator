import { projected } from "./projected.js";
import { screens } from "../src/screens.js";
import { PNG } from "pngjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";

await mkdir(".tmp", { recursive: true });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--no-proxy-server"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: "fr-FR",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const res = await page.goto("https://initsysrev.net:8007/");
  assert.equal(res.status(), 200);
  await page.waitForSelector("body.ready");
  assert.deepEqual(errors, []);
  assert.ok(await page.isVisible("#model"));
  await page.waitForFunction(
    () => document.querySelector("header img").naturalWidth === 490,
  );
  assert.equal(await page.locator("#studioTabs button").count(), 10);
  assert.equal(await page.locator("header button").count(), 0);
  await page.screenshot({ path: ".tmp/live.png" });
  for (const [lang, pages] of Object.entries(screens)) {
    for (const name of Object.keys(pages)) {
      const path = "manual/" + lang + "/" + name + ".png";
      const result = await page.request.get(new URL(path, page.url()).href);
      assert.equal(result.status(), 200);
      assert.match(result.headers()["content-type"], /^image\/png/);
      assert.ok(
        (await result.body()).equals(await readFile("dist/" + path)),
        path,
      );
    }
  }
  await page.click("#sceneTab");
  await page.mouse.move(0, 0);
  const model = page.locator("#model");
  const torso = async () => {
    const { width, height, data } = PNG.sync.read(await model.screenshot());
    let sum = 0;
    for (let y = Math.floor(height * 0.42); y < height * 0.5; y++)
      for (let x = Math.floor(width * 0.48); x < width * 0.52; x++) {
        const i = (y * width + x) * 4;
        sum += data[i] + data[i + 1] + data[i + 2];
      }
    return sum;
  };
  for (const room of ["isanth", "outpost"]) {
    await page.selectOption("#lighting", room);
    await model.screenshot({ path: ".tmp/live-" + room + ".png" });
    const lit = await torso();
    await page.fill("#power", "10");
    assert.ok(lit > (await torso()), room + " torso responds to lighting");
    await page.fill("#power", "100");
  }
  await page.selectOption("#lighting", "studio");
  await page.click("#fileTab");
  await page.waitForSelector("#open");
  await page.screenshot({ path: ".tmp/live-file.png" });
  await page.click("#foldRibbon");
  assert.ok(await page.isHidden("#ribbon"));
  await page.click("#viewTab");
  assert.ok(await page.isVisible('[data-command="split"]'));
  await page.selectOption("#locale", "en");
  await page.keyboard.press("F1");
  await page.fill("#find", "emission");
  assert.match(await page.textContent("#heading"), /emission/);
  await page.click("#close");
  await page.selectOption("#locale", "fr");
  await page.click("#helpTab");
  await page.click("#help");
  assert.equal(await page.locator("#topics button").count(), 69);
  assert.ok((await page.locator("#references button").count()) >= 100);
  await page.locator("#illustration").evaluate((el) => el.decode());
  await page.screenshot({ path: ".tmp/live-guide.png" });
  await page.click("#manualImage");
  await page.waitForSelector("#manualZoom");
  await page.click("#zoomClose");
  await page.click("#close");
  assert.equal(
    await page
      .locator("#world")
      .evaluate((el) => getComputedStyle(el).backgroundImage),
    "none",
  );
  await page.hover("#ellipse");
  await page.waitForSelector("#manualTip");
  await page.keyboard.press("F1");
  assert.match(await page.textContent("#heading"), /géométriques/);
  await page.click("#close");
  await page.click("#sceneTab");
  await page.click("#solo1");
  assert.equal(await page.locator("#parts3d [aria-pressed=true]").count(), 1);
  await page.click("#showAll");
  await page.click("#paintTab");
  await page.click("#mirror");
  await page.click("#dual");
  await page.click("#model");
  await page.waitForSelector("#undo:enabled");
  await page.click("#split");
  await page.click("#uv");
  await page.click("#atlas");
  await page.screenshot({ path: ".tmp/live-split.png" });
  await page.click("#flat");
  await page.keyboard.press("p");
  assert.equal(await page.inputValue("#brushTool"), "polyline");
  const box = await page.locator("#atlas").boundingBox();
  const xy = (u, v) => [box.x + box.width * u, box.y + box.height * v];
  for (const [x, y] of [
    [0.35, 0.35],
    [0.5, 0.4],
    [0.65, 0.35],
  ])
    await page.mouse.click(...xy(x, y));
  await page.screenshot({ path: ".tmp/live-polyline.png" });
  await page.click("#finishPath");
  await page.keyboard.press("o");
  assert.equal(await page.inputValue("#brushTool"), "ellipse");
  await page.mouse.move(...xy(0.4, 0.55));
  await page.mouse.down();
  await page.mouse.move(...xy(0.6, 0.65), { steps: 5 });
  await page.mouse.up();
  await page.click("#pen");
  await page.click("#prefsTab");
  await page.click("#validate");
  assert.match(await page.textContent("#validation"), /256/);
  await page.click("#pin");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("Ajouté"),
  );
  await page.click("#library");
  await page.waitForSelector("#cards img");
  await page.click("#shelfClose");
  const pending = page.waitForEvent("download");
  await page.click("#fileTab");
  await page.click("#export");
  const file = await pending;
  await file.saveAs(".tmp/export.smskin");
  const doc = SkinDocument.fromBuffer(await readFile(await file.path()));
  assert.equal(doc.files.size, 4);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#solid");
  await page.screenshot({ path: ".tmp/live-mobile.png" });
  for (const id of ["export", "game", "locale", "help", "size", "alpha"]) {
    if (id === "help") await page.click("#helpTab");
    if (id === "size") await page.click("#paintTab");
    const box = await page.locator("#" + id).boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 390, id);
  }
  await page.click("#paintTab");
  await page.click('[data-tool="noise"]');
  assert.ok(await page.isVisible("#material"));
  await page.locator("#tabs label").nth(1).click();
  await page.click("#head");
  assert.match(await page.textContent("#info"), /Casque/);
  await page.locator("#tabs label").nth(2).click();
  await page.click("#add");
  assert.equal(await page.locator("#layers>div").count(), 2);
  assert.deepEqual(errors, []);
  console.log(res.status(), res.url(), file.suggestedFilename(), doc.toJSON());
  await page.close();
  const arm = await browser.newPage({
    locale: "fr",
    viewport: { width: 1440, height: 900 },
  });
  arm.on("pageerror", (e) => errors.push(e.message));
  await arm.goto(res.url());
  await arm.waitForSelector("body.ready");
  await projected(arm);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
