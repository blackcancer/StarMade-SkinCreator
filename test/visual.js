import { chromium } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

await mkdir(".tmp", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    locale: "fr-FR",
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const shot = (id) => page.screenshot({ path: ".tmp/" + id + ".png" });
  page.setDefaultTimeout(10000);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("body.ready", { timeout: 30000 });
  assert.deepEqual(errors, []);
  assert.equal(
    await $("world").evaluate((el) => getComputedStyle(el).backgroundImage),
    "none",
  );
  await click("sceneTab");
  await shot("scene");
  await click("solo2");
  await shot("arm");
  await click("showAll");
  await $("animation").selectOption("StandRunN");
  await page.waitForTimeout(380);
  await click("playing");
  await shot("run");
  await click("paintTab");
  await $("brushTool").selectOption("pattern");
  await shot("motifs");
  await click("pen");
  await click("labels");
  await click("unused");
  await shot("annotated");
  for (const lang of ["fr", "en", "de", "es", "ru", "ja"]) {
    await page.selectOption("#locale", lang);
    await click("head");
    await click("main");
  }
  await page.selectOption("#locale", "fr");
  await click("prefsTab");
  await click("pin");
  await page.waitForTimeout(850);
  await click("library");
  await page.waitForSelector("#cards img");
  await shot("gallery");
  await click("shelfClose");
  await click("solid");
  await click("reset");
  await $("key-pen").fill("k");
  await $("key-pen").press("Tab");
  await click("swap");
  const handle = await $("studioMove").boundingBox();
  await page.mouse.move(handle.x + 60, handle.y + 6);
  await page.mouse.down();
  await page.mouse.move(handle.x - 185, handle.y + 89, { steps: 4 });
  await page.mouse.up();
  const moved = await $("studio").boundingBox();
  await shot("floating");
  const left = await $("panel").boundingBox();
  await page.reload();
  await page.waitForSelector("body.ready", { timeout: 30000 });
  assert.equal((await $("panel").boundingBox()).x, left.x);
  assert.deepEqual(await $("studio").boundingBox(), moved);
  await click("studioDock");
  await click("prefsTab");
  assert.equal(await $("key-pen").inputValue(), "k");
  await click("restoreLayout");
  await click("versions");
  await page.waitForSelector("#cards img");
  await click("shelfClose");
  for (const width of [1024, 390]) {
    await page.setViewportSize({ width, height: 844 });
    if (width < 800) await click("studioToggle");
    for (const lang of ["fr", "en", "de", "es", "ru", "ja"]) {
      await page.selectOption("#locale", lang);
      for (const id of [
        "paintTab",
        "selectTab",
        "layersTabButton",
        "sceneTab",
        "prefsTab",
      ]) {
        await click(id);
        assert.ok(
          (await page.locator("#studio > section:visible").count()) === 1,
        );
      }
      assert.ok(
        await page.evaluate(() => document.body.scrollWidth === innerWidth),
      );
    }
    await page.selectOption("#locale", "fr");
    await click("paintTab");
    await shot("narrow" + width);
  }
  assert.deepEqual(errors, []);
  console.log("Production UI OK");
} finally {
  await browser.close();
  await server.close();
}
