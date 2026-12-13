import assert from "node:assert/strict";
export async function details(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const ready = () => page.waitForFunction(() => !document.body.inert);
  const wait = async (id) => {
    await click(id);
    await ready();
  };
  await click("fileTab");
  await wait("new");
  await click("flat");
  await click("reset");
  await click("paintTab");
  await click("add");
  const rect = await $("atlas").boundingBox();
  const coords = (x, y) => [
    rect.x + ((x + 0.5) * rect.width) / 256,
    rect.y + ((y + 0.5) * rect.height) / 256,
  ];
  const point = (x, y) => page.mouse.click(...coords(x, y));
  const pixel = (x, y, id = "atlas") =>
    $(id).evaluate(
      (c, [x, y]) => [...c.getContext("2d").getImageData(x, y, 1, 1).data],
      [x, y],
    );
  const set = (id, v) =>
    $(id).evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input"));
      el.dispatchEvent(new Event("change"));
    }, v);
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  await set("size", 1);
  await set("hex", "#ff00dd");
  await set("alpha", 100);
  const pink = [255, 0, 221, 255];
  const before = await state();
  await click("layersTabButton");
  await click("lockLayer");
  await click("polyline");
  await point(80, 80);
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift");
  await point(100, 100);
  await click("finishPath");
  assert.match(await page.textContent("#message"), /verrouillé/);
  await wait("undo");
  assert.equal(await state(), before);
  await click("paintTab");
  await point(94, 94);
  await click("cancelPath");
  await click("polyline");
  await point(80, 80);
  await point(140, 80);
  await page.mouse.move(...coords(140, 150));
  assert.deepEqual(await pixel(140, 120, "pathPreview"), pink);
  assert.equal(await state(), before);
  await point(140, 150);
  await page.keyboard.press("Backspace");
  await point(140, 140);
  await page.keyboard.press("Enter");
  assert.deepEqual(await pixel(110, 80), pink);
  assert.deepEqual(await pixel(140, 110), pink);
  assert.notDeepEqual(await pixel(110, 110), pink);
  await wait("undo");
  assert.equal(await state(), before);
  await point(80, 80);
  await point(90, 90);
  await page.keyboard.press("Escape");
  assert.equal(await state(), before);
  await point(80, 80);
  await point(140, 80);
  await point(140, 140);
  await click("closePath");
  assert.deepEqual(await pixel(110, 110), pink);
  await wait("undo");
  await point(80, 80);
  await page.mouse.dblclick(...coords(140, 80));
  assert.deepEqual(await pixel(110, 80), pink);
  await wait("undo");
  await click("layersTabButton");
  await click("mask");
  await point(80, 80);
  await point(140, 80);
  await click("finishPath");
  const mask = JSON.parse(await state()).stacks[0].at(-1).mask;
  assert.ok(
    await page.evaluate(async (data) => {
      const i = new Image();
      i.src = data;
      await i.decode();
      const c = document.createElement("canvas").getContext("2d");
      c.drawImage(i, 0, 0);
      return c.getImageData(110, 80, 1, 1).data[3] === 0;
    }, mask),
  );
  await click("removeMask");
  await click("paintTab");
  await click("ellipse");
  await page.mouse.move(...coords(80, 80));
  await page.mouse.down();
  await page.mouse.move(...coords(160, 120), { steps: 5 });
  await page.mouse.up();
  for (const [x, y] of [
    [80, 100],
    [120, 80],
    [160, 100],
    [120, 120],
  ])
    assert.deepEqual(await pixel(x, y), pink);
  assert.notDeepEqual(await pixel(120, 100), pink);
  await wait("undo");
  await set("size", 24);
  await $("brushTool").selectOption("noise");
  const surfaces = [];
  for (const m of ["metal", "fabric"]) {
    await $("material").selectOption(m);
    await point(120, 120);
    const result = await $("atlas").evaluate((c) => [
      ...c.getContext("2d").getImageData(115, 115, 10, 10).data,
    ]);
    assert.ok(new Set(result.filter((_, i) => i % 4 === 0)).size > 1);
    surfaces.push(result);
    await wait("undo");
  }
  assert.notDeepEqual(...surfaces);
  await $("material").selectOption("grain");
  await $("brushTool").selectOption("pattern");
  for (const id of ["fleet", "guild", "alliance"]) {
    await click("stamp-" + id);
    assert.equal(await $("motif").inputValue(), id);
    await point(115, 115);
    assert.notEqual(await state(), before);
    await wait("undo");
  }
  await click("prefsTab");
  for (const id of ["studio", "panel"]) {
    const el = $(id),
      pos = await el.boundingBox(),
      handle = await $(id + "Move").boundingBox();
    const dx = id === "studio" ? 260 : -260;
    await page.mouse.move(handle.x + 35, handle.y + 7);
    await page.mouse.down();
    await page.mouse.move(handle.x + 35 + dx, handle.y + 57, { steps: 4 });
    await page.mouse.up();
    const box = await el.boundingBox();
    assert.ok(Math.abs(box.x - pos.x - dx) < 2);
    assert.ok(box.y > pos.y);
    await click(id + "Dock");
    assert.equal((await el.boundingBox()).x, pos.x);
  }
  await click("restoreLayout");
  await click("paintTab");
  await click("pen");
}
