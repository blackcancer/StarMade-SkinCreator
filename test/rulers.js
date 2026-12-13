import assert from "node:assert/strict";
export async function rulers(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("flat");
  await click("reset");
  await click("paintTab");
  await click("pen");
  const box = await $("atlas").boundingBox(),
    at = (x, y) => [
      box.x + ((x + 0.5) * box.width) / 256,
      box.y + ((y + 0.5) * box.height) / 256,
    ];
  const stored = () => page.evaluate(() => localStorage.getItem("skin-v1")),
    old = await stored();
  await click("rulers");
  const make = async (id, start, finish) => {
    const b = await $(id).boundingBox(),
      axis = id === "rulerX" ? 0 : 1;
    const a = [b.x + 10, b.y + 10];
    a[axis] = at(start, start)[axis];
    await page.mouse.move(...a);
    await page.mouse.down();
    a[axis] = at(finish, finish)[axis];
    await page.mouse.move(...a);
    await page.mouse.up();
  };
  await make("rulerX", 31, 41);
  await make("rulerY", 70, 73);
  await click("snapOptions");
  await click("snapGuide");
  const coords = async (x, y) => {
    await page.mouse.move(...at(x, y));
    return $("coords").textContent();
  };
  assert.match(await coords(42, 72), /X 41\s+Y 73/);
  await make("rulerX", 41, 50);
  assert.match(await coords(49, 72), /X 50\s+Y 73/);
  await make("rulerY", 73, -4);
  assert.match(await coords(49, 72), /X 50\s+Y 72/);
  await click("snapCenter");
  assert.match(await coords(127, 129), /X 128\s+Y 128/);
  await $("snapGrid").selectOption("8");
  assert.match(await coords(110, 110), /X 112\s+Y 112/);
  await $("snapGrid").selectOption("1");
  await click("snapGuide");
  await click("snapUV");
  assert.equal(await $("guide").evaluate((c) => c.width), 1024);
  const first = await coords(100, 103);
  await coords(103, 103);
  assert.equal(await coords(100, 103), first);
  let changed = false;
  for (let x = 3; x < 248 && !changed; x += 3)
    changed = !(await coords(x, 103)).includes("X " + x + "　Y 103");
  assert.ok(changed);
  await click("snapUV");
  await click("snapGuide");
  await click("clearGuides");
  await click("snapCenter");
  await click("snapGuide");
  await click("snapOptions");
  await click("rulers");
  assert.equal(await stored(), old);
  await click("solid");
  await click("rulers");
  assert.ok(await $("paper").isVisible());
  await click("rulers");
  await click("solid");
}
