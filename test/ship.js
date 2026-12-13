import {
  emptySegment,
  writeSmd3,
} from "../node_modules/starmade-decoder/dist/smd3/Smd3Writer.js";
import { readFileSync } from "node:fs";
import { createBlueprintZip } from "../node_modules/starmade-decoder/dist/smd3/BlueprintZip.js";
import assert from "node:assert/strict";
export async function shipTests(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const before = await saved();
  await click("solid");
  await click("reset");
  await click("sceneTab");
  await click("interiors");
  const chooser = page.waitForEvent("filechooser");
  await click("openBlueprint");
  await (await chooser).setFiles([]);
  const source = readFileSync(
    (process.env.STARMADE_DIR
      ? process.env.STARMADE_DIR + "/blueprints-default"
      : "/srv/StarMade/blueprints") +
      "/Isanth Type-PNR-25-B/DATA/Isanth Type-PNR-25-B.0.0.0.smd3",
  );
  const entry = "My Ship/DATA/My Ship.0.0.0.smd3";
  const zip = (name, data) => createBlueprintZip(new Map([[name, data]]));
  const upload = async (name, buffer) => {
    await $("blueprint").setInputFiles({
      name,
      buffer,
      mimeType: "application/octet-stream",
    });
    await page.waitForFunction(
      () => !document.querySelector("#blueprint").disabled,
    );
  };
  const dense = Array.from({ length: 4 }, (_, i) => {
    const s = emptySegment(i * 32, 0, 0);
    for (const b of s.blocks) b.type = 5;
    s.blockCount = s.blocks.length;
    return s;
  });
  const crowded = writeSmd3({ headerVersion: 7, segments: dense });
  await $("blueprint").evaluate((el) => {
    const transfer = new DataTransfer();
    transfer.items.add(
      new File([new Uint8Array(25 * 1024 * 1024)], "oversize.smd3"),
    );
    el.files = transfer.files;
    return el.onchange();
  });
  assert.match(await $("message").textContent(), /invalide/i);
  for (const [name, data] of [
    ["dense.smd3", crowded],
    ["invalid.sment", Buffer.from("bad")],
    ["empty.sment", zip("My Ship/notes.txt", Buffer.from("example"))],
    ["bad.smd3", Buffer.alloc(64)],
  ]) {
    await upload(name, data);
    assert.match(await $("message").textContent(), /invalide/i);
  }
  for (const [name, data] of [
    ["ship.smd3", source],
    ["ship.sment", zip(entry, source)],
  ]) {
    await upload(name, data);
    assert.equal(await $("lighting").inputValue(), "custom");
    assert.ok((await page.locator("#floorList option").count()) >= 10);
    await $("floorList").selectOption("0,-3,-5");
    await $("floorXYZ").fill("0,-2,-5");
    await click("goFloor");
    assert.match(await $("message").textContent(), /impraticable/i);
    await $("floorXYZ").fill("0, -3, -9");
    await click("goFloor");
    assert.equal(await $("floorList").inputValue(), "0,-3,-9");
    const model = () => $("model").screenshot();
    const initial = await model();
    await $("bearing").fill("90");
    assert.notDeepEqual(await model(), initial);
    await $("bearing").fill("0");
    assert.equal(await saved(), before);
  }
  await click("interiors");
  await $("lighting").selectOption("studio");
}
