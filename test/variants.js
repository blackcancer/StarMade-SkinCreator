import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PNG } from "pngjs";
import { unzipSync } from "fflate";
export async function variants(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    ready = () => page.waitForFunction(() => !document.body.inert);
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")));
  const tab = (i) => page.locator("#documentTabs button").nth(i).click();
  await click("fileTab");
  await click("new");
  await ready();
  await $("name").fill("Captain");
  await $("name").blur();
  await click("toolsTab");
  await click("wardrobe");
  await $("uniformBody").fill("#2050ac");
  await $("uniformTrim").fill("#ffc100");
  await $("uniformRank").fill("3");
  await click("applyUniform");
  assert.ok((await saved()).stacks[0].length === 2);
  await click("newVariant");
  await ready();
  const first = await saved();
  assert.ok(first.family.parent);
  await click("add");
  const local = (await saved()).stacks[0].at(-1).canvas;
  await tab(0);
  await click("toolsTab");
  await $("uniformTrim").fill("#123456");
  await click("applyUniform");
  const master = await saved();
  await click("propagate");
  await ready();
  await click("propagate");
  await ready();
  assert.match(await $("message").textContent(), /0.*0/);
  await tab(1);
  const result = await saved();
  assert.equal(result.stacks[0].length, master.stacks[0].length + 1);
  assert.deepEqual(result.stacks[0].slice(0, -1), master.stacks[0]);
  assert.equal(result.stacks[0].at(-1).canvas, local);
  await click("undo");
  await ready();
  assert.deepEqual(await saved(), {
    ...first,
    stacks: [
      first.stacks[0].concat(result.stacks[0].at(-1)),
      ...first.stacks.slice(1),
    ],
  });
  await click("layersTabButton");
  await click("eye0");
  await tab(0);
  await click("toolsTab");
  await click("propagate");
  await ready();
  assert.match(await $("message").textContent(), /conflit/i);
  const download = page.waitForEvent("download");
  await click("collectionSheet");
  const sheet = PNG.sync.read(readFileSync(await (await download).path()));
  assert.ok(sheet.width >= 512 && sheet.height >= 256);
  const file = async (buffer) =>
    $("npcProject").setInputFiles({
      name: "project.json",
      buffer,
      mimeType: "application/json",
    });
  const chooser = page.waitForEvent("filechooser");
  await click("openNPC");
  await (await chooser).setFiles([]);
  await $("npcProject").evaluate(async (el) => {
    const d = new DataTransfer();
    d.items.add(new File(["x"], "big.json"));
    el.files = d.files;
    Object.defineProperty(el.files[0], "size", { value: 17 * 1024 * 1024 });
    await el.onchange();
  });
  assert.match(await $("message").textContent(), /invalide/i);
  for (const npcs of [[], [{ name: "", id: "e" }]]) {
    await file(
      Buffer.from(
        JSON.stringify({
          format: "npc-project",
          schemaVersion: 1,
          project: { id: "a" },
          semantics: { npcs },
        }),
      ),
    );
    await ready();
    assert.ok(await $("npcNames").isDisabled());
  }
  await file(Buffer.from("{}"));
  await ready();
  assert.match(await $("message").textContent(), /invalide/i);
  await file(
    readFileSync("../StarMade-NPCCreator/examples/projects/delivery.json"),
  );
  await ready();
  assert.equal(await page.locator("#npcNames option").count(), 3);
  await $("npcNames").selectOption("commander");
  await click("npcVariant");
  await ready();
  assert.equal((await saved()).name, "commander");
  const pack = page.waitForEvent("download");
  await click("fileTab");
  await click("exportAll");
  const zip = unzipSync(readFileSync(await (await pack).path()));
  assert.equal(
    JSON.parse(new TextDecoder().decode(zip["npc-skins.json"])).at(-1).npc.id,
    "commander",
  );
  await click("add");
  await click("undo");
  await ready();
  await click("redo");
  await ready();
  assert.equal((await saved()).family.npc.id, "commander");
}
