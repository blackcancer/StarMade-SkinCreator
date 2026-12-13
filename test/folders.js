import assert from "node:assert/strict";
export async function folders(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const stack = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")).stacks[0]);
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("layersTabButton");
  await click("add");
  const check = () =>
    page.locator("#layers input[type=checkbox]").nth(1).check();
  await check();
  await click("groupLayers");
  await click("add");
  await check();
  await click("groupLayers");
  const nested = await stack();
  assert.deepEqual(
    nested.map((l) => l.folders.length),
    [2, 2, 1],
  );
  assert.equal(nested[0].folders[0].id, nested[2].folders[0].id);
  const outer = page.locator("#folderTree > details").first();
  assert.equal(await outer.locator("details").count(), 1);
  await outer.locator("input").first().fill("Tenue");
  await outer.locator("input").first().blur();
  assert.ok((await stack()).every((l) => l.folders[0].name === "Tenue"));
  await outer.locator("button").first().click();
  assert.ok((await stack()).every((l) => l.folders[0].hidden));
  await outer.locator("button").first().click();
  await page.locator("#folderTree details details button").last().click();
  await click("groupEye");
  assert.equal(
    (await stack()).filter((l) => l.folders.at(-1).hidden).length,
    2,
  );
  await click("groupEye");
  await click("ungroup");
  assert.ok((await stack()).every((l) => l.folders.length === 1));
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal((await stack())[0].folders.length, 2);
  await outer
    .locator("summary")
    .first()
    .click({ position: { x: 4, y: 10 } });
  await check();
  await click("groupLayers");
  assert.equal((await stack())[0].folders.length, 3);
  const old = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("skin-v1")),
  );
  for (const item of old.stacks[0]) {
    delete item.folders;
    item.group = 1;
  }
  await $("file").setInputFiles({
    name: "old.skinproj",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(old)),
  });
  await page.waitForFunction(
    () => document.querySelector("#folderTree input")?.value === "G1",
  );
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("layersTabButton");
  await click("add");
  await click("add");
  await check();
  await click("groupLayers");
  assert.ok(!(await stack())[0].folders);
  await click("paintTab");
}
