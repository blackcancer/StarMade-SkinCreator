import assert from "node:assert/strict";

export async function regions(page) {
  const $ = (id) => page.locator("#" + id);
  const click = (id) => $(id).click();
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")));
  const ready = () => page.waitForFunction(() => !document.body.inert);
  await click("fileTab");
  await click("new");
  await ready();
  await click("flat");
  await click("reset");
  await click("add");
  await click("selectTab");
  await click("marquee");
  const rect = await $("atlas").boundingBox();
  const unit = rect.width / 256;
  const at = (x, y) => [rect.x + unit * (x + 0.5), rect.y + unit * (y + 0.5)];
  const rectSelect = async (x, y, x2, y2, mod) => {
    if (mod) await page.keyboard.down(mod);
    await page.mouse.move(...at(x, y));
    await page.mouse.down();
    await page.mouse.move(...at(x2, y2), { steps: 3 });
    await page.mouse.up();
    if (mod) await page.keyboard.up(mod);
  };
  const pixel = (id, x, y) =>
    $(id).evaluate(
      (c, [x, y]) => [...c.getContext("2d").getImageData(x, y, 1, 1).data],
      [x, y],
    );
  const inside = async (x, y) => (await pixel("selection", x, y))[3] > 0;
  const dims = async (text) =>
    assert.equal(await $("regionSize").textContent(), text);
  await rectSelect(10, 10, 20, 20);
  for (const key of ["ArrowRight", "ArrowDown"]) await page.keyboard.press(key);
  assert.ok(!(await inside(10, 10)) && (await inside(21, 21)));
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowUp");
  assert.ok((await inside(10, 10)) && !(await inside(21, 21)));
  await rectSelect(80, 80, 119, 119);
  await dims("40 × 40");
  await rectSelect(100, 80, 139, 119, "Shift");
  await dims("60 × 40");
  await rectSelect(85, 85, 89, 89, "Alt");
  assert.ok(!(await inside(87, 87)));
  assert.ok(await inside(125, 110));
  await click("invertArea");
  assert.ok(await inside(87, 87));
  assert.ok(!(await inside(125, 110)));
  await click("invertArea");
  await $("borderWidth").fill("2");
  await click("expandArea");
  await dims("64 × 44");
  await click("shrinkArea");
  await dims("60 × 40");
  await page.locator("#selectPane #areaBank").click();
  await click("saveArea");
  assert.ok(
    await $("areaName").evaluate((el) => el === document.activeElement),
  );
  await $("areaName").fill("Visière");
  await click("saveArea");
  const saved = await state();
  assert.equal(saved.version, 2);
  assert.equal(saved.areas.length, 1);
  await click("saveArea");
  assert.equal((await state()).areas.length, 1);
  await click("deselect");
  await dims("");
  await click("recallArea");
  await dims("60 × 40");
  assert.ok(!(await inside(87, 87)));
  await click("head");
  assert.ok(await $("recallArea").isDisabled());
  await click("main");
  await click("recallArea");
  await $("hex").fill("#fe140a");
  await $("hex").blur();
  await click("outlineInside");
  assert.deepEqual(await pixel("atlas", 80, 100), [254, 20, 10, 255]);
  await click("outlineOutside");
  assert.deepEqual(await pixel("atlas", 78, 100), [254, 20, 10, 255]);
  await page.mouse.move(...at(78, 100));
  assert.match(await $("coords").textContent(), /#fe140a/i);
  await click("layersTabButton");
  await click("lockLayer");
  await click("selectTab");
  await click("solid");
  await click("freeTransform");
  await $("transformBox").click();
  await click("freeTransform");
  await click("flat");
  const locked = await state();
  await page.keyboard.press("ArrowRight");
  assert.deepEqual(await state(), locked);
  await click("outlineInside");
  assert.deepEqual(await state(), locked);
  await click("layersTabButton");
  await click("lockLayer");
  await click("selectTab");
  await click("freeTransform");
  const drag = async (id, dx, dy, cancel = false, shift = false) => {
    const b = await $(id).boundingBox(),
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    if (shift) await page.keyboard.down("Shift");
    await page.mouse.move(x + dx * unit, y + dy * unit, { steps: 4 });
    if (shift) await page.keyboard.up("Shift");
    if (cancel) await page.keyboard.press("Escape");
    await page.mouse.up();
  };
  const before = await state();
  await drag("scaleNW", -12, -4, true, true);
  await drag("turnHandle", 35, 10, true, true);
  await drag("transformBox", 220, 0);
  await dims("60 × 40");
  await drag("transformBox", 12, 0, true);
  assert.deepEqual(await state(), before);
  await drag("transformBox", 12, 0);
  assert.deepEqual(await pixel("atlas", 92, 100), [254, 20, 10, 255]);
  await drag("scaleSE", 20, 10);
  await dims("80 × 50");
  await drag("turnHandle", 50, 40);
  assert.notEqual(await $("regionSize").textContent(), "80 × 50");
  await click("freeTransform");
  assert.ok(await $("transformBox").isHidden());
  await click("undo");
  await ready();
  await click("recallArea");
  await dims("60 × 40");
  await click("deleteArea");
  assert.ok(await $("recallArea").isDisabled());
  await click("deselect");
  await page.keyboard.press("Control+a");
  await dims("256 × 256");
  await page.keyboard.press("Control+i");
  await dims("");
  await click("wand");
  await page.mouse.click(...at(0, 0));
  assert.ok(await inside(0, 0));
  await page.keyboard.press("Control+d");
  await dims("");
  await click("pen");
  await $("eye1").click({ modifiers: ["Alt"] });
  assert.deepEqual(
    (await state()).stacks[0].map((l) => l.visible),
    [false, true],
  );
  await $("eye1").click({ modifiers: ["Alt"] });
  assert.deepEqual(
    (await state()).stacks[0].map((l) => l.visible),
    [true, true],
  );
  await $("file").setInputFiles({
    name: "full.skinproj",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        ...saved,
        areas: Array.from({ length: 64 }, (_, i) => ({
          ...saved.areas[0],
          name: String(i),
        })),
      }),
    ),
  });
  await page.waitForFunction(
    () => document.querySelector("#savedAreas").length === 64,
  );
  await click("selectTab");
  await click("areaAll");
  await $("areaName").fill("Limit");
  await click("saveArea");
  assert.ok(await $("areaName").evaluate((el) => el.validity.customError));
  await $("areaName").fill("");
  await click("fileTab");
  await click("new");
  await ready();
  await click("paintTab");
}
