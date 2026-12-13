import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  SkinDocument,
  SKIN_TEXTURE_FILES,
} from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
const read = (name) =>
  SkinDocument.fromBuffer(readFileSync(".tmp/" + name + ".smskin"));
const original = read("export"),
  native = read("native");
for (const role of Object.keys(SKIN_TEXTURE_FILES)) {
  assert.deepEqual(original.texture(role), native.texture(role));
  console.log(role, "byte-identical");
}

// Re-open the game-created archive in the live editor and use its dedicated game export.
import { chromium } from "playwright";
const browser = await chromium.launch({ args: ["--no-proxy-server"] });
try {
  const page = await browser.newPage();
  await page.goto("https://initsysrev.net:8007/");
  await page.waitForSelector("body.ready");
  await page.setInputFiles("#file", ".tmp/native.smskin");
  await page.waitForFunction(
    () => document.getElementById("name").value === "native",
  );
  const pending = page.waitForEvent("download");
  await page.click("#fileTab");
  await page.click("#game");
  const result = SkinDocument.fromBuffer(
    readFileSync(await (await pending).path()),
  );
  assert.equal(result.files.size, 4);
  for (const role of Object.keys(SKIN_TEXTURE_FILES)) {
    assert.deepEqual(result.texture(role), native.texture(role));
  }
  console.log("Native archive re-opened in Chromium, standard export verified");
} finally {
  await browser.close();
}
