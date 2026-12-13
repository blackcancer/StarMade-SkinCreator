import assert from "node:assert/strict";
export async function seams(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("paintTab");
  await click("solid");
  await click("showSeams");
  assert.ok(await $("paper").isVisible());
  const count = () =>
    $("seamMap").evaluate(
      (c) =>
        c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.filter((v, i) => i % 4 === 3 && v > 0).length,
    );
  const before = await count();
  assert.ok(before > 10);
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const original = await saved();
  await click("fixSeams");
  assert.ok((await count()) < before);
  assert.notEqual(await saved(), original);
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await saved(), original);
  await click("layersTabButton");
  await click("lockLayer");
  await click("paintTab");
  const locked = await saved();
  await click("fixSeams");
  assert.equal(await saved(), locked);
  await click("layersTabButton");
  await click("lockLayer");
  await click("paintTab");
  await click("showSeams");
  await click("flat");
  await click("showSeams");
  await click("showSeams");
}
