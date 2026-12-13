import { chromium } from "playwright";
import { preview } from "vite";
import { readFileSync } from "node:fs";
import { unzipSync } from "fflate";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const minutes = Number(process.env.MINUTES || 30);
assert.ok(Number.isFinite(minutes) && minutes > 0);
try {
  const page = await browser.newPage({
    locale: "fr",
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const ready = async () =>
    page.waitForFunction(
      () => document.body.classList.contains("ready") && !document.body.inert,
    );
  const saved = async () =>
    page.waitForFunction(
      () => document.querySelector("#sessionState").dataset.state === "saved",
      null,
      { timeout: 60000 },
    );
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const tabs = page.locator("#documentTabs button");
  await page.goto(server.resolvedUrls.local[0]);
  await ready();
  await page.click("#flat");
  await page.click("#fileTab");
  const names = [];
  for (let i = 0; i < 8; i++) {
    if (i) {
      await page.click("#newTab");
      await ready();
    }
    const name = "Skin-" + i;
    names.push(name);
    await page.fill("#name", name);
    await page.locator("#name").blur();
    await page.evaluate(
      (n) => {
        for (let k = 1; k < n; k++) document.querySelector("#add").click();
      },
      i === 0 ? 32 : 8,
    );
    assert.equal(JSON.parse(await state()).stacks[0].length, i === 0 ? 32 : 8);
    await saved();
  }
  const snapshots = [];
  const start = Date.now();
  let count = 0;
  while (count < 8 || Date.now() - start < minutes * 60000) {
    const index = count % names.length;
    await tabs.nth(index).click();
    await ready();
    assert.equal(await page.inputValue("#name"), names[index]);
    await page.click("#flat");
    await page.click("#reset");
    await page.click("#pen");
    const box = await page.locator("#atlas").boundingBox();
    const before = await state();
    const x = ((count * 37) % 120) + 65,
      y = (Math.floor(count / 8) % 119) + 65;
    await page.mouse.click(
      box.x + (box.width * (x + 0.5)) / 256,
      box.y + (box.height * (y + 0.5)) / 256,
    );
    const after = await state();
    assert.notEqual(after === before, true, "paint must change the document");
    await page.click("#undo");
    await ready();
    assert.ok((await state()) === before);
    await page.click("#redo");
    await ready();
    assert.ok((await state()) === after);
    snapshots[index] = after;
    await saved();
    count++;
    if (count % 32 === 0)
      console.log("cycles", count, await page.textContent("#ram"));
  }
  await page.reload();
  await ready();
  assert.deepEqual(await tabs.allTextContents(), names);
  for (const [index, text] of snapshots.entries()) {
    await tabs.nth(index).click();
    await ready();
    assert.ok((await state()) === text);
  }
  await page.click("#fileTab");
  const pending = page.waitForEvent("download", { timeout: 60000 });
  await page.click("#exportAll");
  const entries = Object.values(
    unzipSync(readFileSync(await (await pending).path())),
  );
  assert.equal(entries.length, names.length);
  for (const bytes of entries)
    assert.equal(SkinDocument.fromBuffer(Buffer.from(bytes)).files.size, 4);
  assert.deepEqual(errors, []);
  console.log(
    "OK",
    count,
    "cycles",
    Date.now() - start,
    "ms",
    await page.textContent("#ram"),
  );
} finally {
  await browser.close();
  await server.close();
}
