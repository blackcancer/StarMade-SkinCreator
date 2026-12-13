import assert from "node:assert/strict";
export async function layerTools(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    keys = page.keyboard;
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")).stacks[0]);
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("flat");
  await click("reset");
  await click("pen");
  await click("add");
  const box = await $("atlas").boundingBox(),
    at = (x, y) => [
      box.x + (box.width * x) / 256,
      box.y + (box.height * y) / 256,
    ];
  const original = await $("atlas").evaluate((c) => c.toDataURL());
  await page.mouse.click(...at(90, 90));
  const ink = await $("atlas").evaluate((c) => c.toDataURL());
  assert.ok(ink !== original);
  await click("layersTabButton");
  await click("organize");
  await click("solid");
  await click("referenceLayer");
  assert.ok(await $("paper").isVisible());
  await click("flat");
  await click("reset");
  assert.ok(await $("referenceMap").isVisible());
  assert.ok((await $("atlas").evaluate((c) => c.toDataURL())) === original);
  await $("tagColor").selectOption("blue");
  const count = () => page.locator("#layers>div:visible").count();
  await $("filterColor").selectOption("blue");
  assert.equal(await count(), 1);
  await $("filterColor").selectOption("");
  await $("filterType").selectOption("reference");
  assert.equal(await count(), 1);
  await $("filterType").selectOption("paint");
  assert.equal(await count(), 1);
  await $("filterType").selectOption("adjust");
  assert.equal(await count(), 0);
  await $("filterType").selectOption("");
  await $("filterName").fill("base");
  assert.equal(await count(), 1);
  await $("filterName").fill("");
  await click("eye1");
  await $("filterVisible").selectOption("hidden");
  assert.equal(await count(), 1);
  await $("filterVisible").selectOption("visible");
  assert.equal(await count(), 1);
  await click("resetFilters");
  assert.equal(await count(), 2);
  await click("eye1");
  await click("referenceLayer");
  await $("tagColor").selectOption("");
  assert.ok(!(await state())[1].tag);
  await click("add");
  await click("pen");
  await page.mouse.click(...at(110, 100));
  await click("layersTabButton");
  await page.locator("#layers input[type=checkbox]").nth(1).check();
  await click("linkLayers");
  const before = await state();
  assert.ok(before[1].link && before[1].link === before[2].link);
  await click("selectTab");
  await click("marquee");
  await page.mouse.move(...at(60, 60));
  await page.mouse.down();
  await page.mouse.move(...at(155, 155));
  await page.mouse.up();
  await keys.press("ArrowRight");
  const nudged = await state();
  for (const i of [1, 2]) assert.ok(before[i].canvas !== nudged[i].canvas);
  await click("rotateArea");
  const turned = await state();
  for (const i of [1, 2]) assert.ok(turned[i].canvas !== nudged[i].canvas);
  await click("freeTransform");
  const b = await $("transformBox").boundingBox();
  await page.mouse.move(b.x + 24, b.y + 24);
  await page.mouse.down();
  await page.mouse.move(b.x + 36, b.y + 35);
  await page.mouse.up();
  const moved = await state();
  for (const i of [1, 2]) assert.ok(moved[i].canvas !== turned[i].canvas);
  await click("deselect");
  await click("layersTabButton");
  await click("unlinkLayers");
  assert.ok((await state()).every((l) => !l.link));
  await click("organize");
  await click("paintTab");
}
