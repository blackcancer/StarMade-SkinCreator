import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import { preview } from "vite";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    locale: "fr",
    viewport: { width: 1440, height: 900 },
  });
  page.on("pageerror", console.error);
  page.on("requestfailed", (req) =>
    console.log("failed", req.url().slice(0, 180), req.failure()),
  );
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  const click = (id) => page.click("#" + id);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("body.ready");
  await click("toolsTab");
  await click("installOffline");
  await page.waitForFunction(() => navigator.serviceWorker.controller, null, {
    timeout: 120000,
  });
  const manifest = await page.evaluate(
    async () =>
      await (
        await fetch(document.querySelector("link[rel=manifest]").href)
      ).json(),
  );
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons)
    assert.ok(
      await page.evaluate(async (src) => (await fetch(src)).ok, icon.src),
    );
  await page.context().setOffline(true);
  await page.reload();
  await page.waitForSelector("body.ready");
  assert.ok(await page.isEnabled("#solid"));
  await page.keyboard.press("F1");
  await page.locator("#illustration").evaluate((el) => el.decode());
  await click("close");
  await click("flat");
  await click("reset");
  await click("pen");
  const before = await page.evaluate(() => localStorage.getItem("skin-v1"));
  await page.locator("#atlas").click();
  assert.notEqual(
    await page.evaluate(() => localStorage.getItem("skin-v1")),
    before,
  );
  await click("fileTab");
  const download = page.waitForEvent("download");
  await click("game");
  const skin = SkinDocument.fromBuffer(
    readFileSync(await (await download).path()),
  );
  assert.ok(skin.texture("mainDiffuse").length > 100);
  const worker = page.waitForEvent("worker", {
    predicate: (worker) => worker.url().endsWith("/collection.js"),
  });
  const archive = page.waitForEvent("download");
  await click("exportAll");
  await worker;
  const entries = Object.values(
    unzipSync(readFileSync(await (await archive).path())),
  );
  assert.equal(entries.length, 1);
  const reopened = SkinDocument.fromBuffer(Buffer.from(entries[0]));
  assert.deepEqual(
    reopened.texture("mainDiffuse"),
    skin.texture("mainDiffuse"),
  );
  console.log("Offline paint, guide, export and worker ZIP OK");
} finally {
  await browser.close();
  await server.close();
}
