import assert from "node:assert/strict";

// Exercise the same controls and canvas pixels as the user, including project reload.
export async function advanced(page) {
  const $ = (id) => page.locator("#" + id);
  const click = (id) => $(id).click();
  const select = (id, v) => $(id).selectOption(v);
  const ready = () => page.waitForFunction(() => !document.body.inert);
  const wait = async (id) => {
    await click(id);
    await ready();
  };
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")));
  const layer = async () => (await state()).stacks[0].at(-1);
  const pixel = (x = 128, y = 128) =>
    $("atlas").evaluate(
      (c, [x, y]) => [...c.getContext("2d").getImageData(x, y, 1, 1).data],
      [x, y],
    );
  const draw = async (x, y, xx = x, yy = y, button = "left") => {
    const box = await $("atlas").boundingBox();
    const move = (u, v, n = 1) =>
      page.mouse.move(
        box.x + ((u + 0.5) * box.width) / 256,
        box.y + ((v + 0.5) * box.height) / 256,
        { steps: n },
      );
    await move(x, y);
    await page.mouse.down({ button });
    await move(xx, yy, 4);
    await page.mouse.up({ button });
  };
  const value = (id, v) =>
    $(id).evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input"));
      el.dispatchEvent(new Event("change"));
    }, v);
  await click("fileTab");
  await wait("new");
  await click("flat");
  await click("paintTab");
  await click("pen");
  await click("add");
  await value("hex", "#ff0000");
  await value("alpha", 100);
  await value("size", 9);
  await select("brushShape", "round");
  await draw(128, 128);
  assert.deepEqual(await pixel(), [255, 0, 0, 255]);
  assert.notDeepEqual(await pixel(124, 124), [255, 0, 0, 255]);
  await select("brushShape", "custom");
  await value("hardness", 20);
  await value("ratio", 35);
  await draw(100, 100, 120, 100);
  assert.deepEqual(await pixel(110, 100), [255, 0, 0, 255]);
  await select("brushShape", "square");
  await value("hex", "#124578");
  await select("brushTool", "replace");
  await draw(128, 128);
  assert.deepEqual(await pixel(110, 100), [18, 69, 120, 255]);
  await value("size", 1);
  await click("pen");
  await value("hex", "#124579");
  await draw(129, 128);
  await value("tolerance", 4);
  await value("hex", "#993311");
  await click("fill");
  await draw(128, 128);
  assert.deepEqual(await pixel(129, 128), [153, 51, 17, 255]);
  await select("brushTool", "clone");
  await draw(128, 128);
  assert.match(await page.textContent("#message"), /source/);
  await click("sampleClone");
  await draw(128, 128);
  await draw(128, 128, 128, 128, "right");
  await draw(80, 80);
  assert.deepEqual(await pixel(80, 80), [153, 51, 17, 255]);
  for (const type of ["lighten", "darken", "gray", "noise"]) {
    await select("brushTool", type);
    if (type === "noise") {
      // Noise can round back to the same value at a single pixel.
      await value("size", 5);
      const old = await layer();
      await draw(128, 128);
      assert.notDeepEqual(await layer(), old);
      await value("size", 1);
    } else {
      const before = await pixel();
      await draw(128, 128);
      assert.notDeepEqual(await pixel(), before, type);
    }
  }
  await value("secondary", "#11ddff");
  for (const type of ["linear", "radial"]) {
    await select("brushTool", type);
    await draw(50, 50, 180, 180);
    assert.notDeepEqual(await pixel(50, 50), await pixel(180, 180));
  }
  for (const type of ["circle", "ellipse", "polygon"]) {
    await value("hex", "#ee3366");
    await select("brushTool", type);
    const before = await layer();
    await draw(105, 100, 160, 147);
    assert.notDeepEqual(await layer(), before, type);
    await wait("undo");
  }
  await select("brushTool", "pattern");
  for (const pattern of [
    "stripe",
    "star",
    "shield",
    "wings",
    "chevron",
    "insignia",
  ]) {
    await select("motif", pattern);
    await value("size", 26);
    const before = await layer();
    await draw(90, 90);
    assert.notDeepEqual(await layer(), before, pattern);
    await wait("undo");
  }
  await click("selectTab");
  await click("marquee");
  await draw(90, 90, -40, 95);
  assert.ok(await $("deselect").isEnabled());
  await click("paintTab");
  assert.equal(await $("brushTool").inputValue(), "pen");
  await click("selectTab");
  for (const type of ["lasso", "wand", "marquee"]) {
    await click(type);
    if (type === "lasso") {
      const r = await $("atlas").boundingBox();
      await page.mouse.move(r.x + 50, r.y + 50);
      await page.mouse.down();
      for (const [x, y] of [
        [120, 50],
        [120, 120],
        [50, 120],
        [50, 50],
      ])
        await page.mouse.move(r.x + x, r.y + y, { steps: 2 });
      await page.mouse.up();
    } else await draw(90, 90, 120, 140);
    assert.ok(await $("deselect").isEnabled());
    await click("deselect");
  }
  await click("marquee");
  await draw(90, 90, 120, 140);
  await click("copyArea");
  await value("offsetX", 250);
  await click("moveArea");
  await click("layersTabButton");
  await click("mask");
  await click("duplicate");
  assert.equal((await layer()).mask, (await state()).stacks[0].at(-2).mask);
  await click("delete");
  await click("removeMask");
  await click("lockLayer");
  await click("selectTab");
  const still = await layer();
  await click("cutArea");
  assert.deepEqual(await layer(), still);
  await click("layersTabButton");
  await click("lockLayer");
  await click("selectTab");
  await click("cutArea");
  const cut = await pixel(102, 110);
  await click("pasteArea");
  assert.notDeepEqual(await pixel(102, 110), cut);
  await click("duplicateArea");
  await click("rotateArea");
  await click("flipX");
  await click("flipY");
  await value("scaleArea", 75);
  await click("resizeArea");
  await value("offsetX", 5);
  await value("offsetY", 4);
  await click("moveArea");
  await click("makeEmission");
  assert.ok((await state()).stacks[1].length > 1);
  await click("deselect");
  await click("layersTabButton");
  await click("add");
  await click("lockLayer");
  const locked = await layer();
  await click("pen");
  await draw(128, 128);
  assert.deepEqual(await layer(), locked);
  await click("lockLayer");
  await draw(128, 128);
  await click("lockAlpha");
  const frozen = await pixel(30, 30);
  await draw(30, 30);
  assert.deepEqual(await pixel(30, 30), frozen);
  await click("lockAlpha");
  for (const blend of ["multiply", "lighter", "overlay", "source-over"]) {
    await select("blend", blend);
    assert.equal((await layer()).blend, blend);
  }
  await click("mask");
  assert.ok((await layer()).mask);
  await draw(128, 128);
  await click("erase");
  await draw(128, 128);
  await click("mask");
  await click("pen");
  await click("removeMask");
  await $("layers").locator("input[type=checkbox]").nth(1).check();
  await $("layers").locator("input[type=checkbox]").nth(1).uncheck();
  await $("layers").locator("input[type=checkbox]").nth(1).check();
  await click("lockLayer");
  await click("merge");
  await click("lockLayer");
  await click("groupLayers");
  await click("groupEye");
  await click("groupEye");
  await click("ungroup");
  const count = (await state()).stacks[0].length;
  await $("layers").locator("input[type=checkbox]").nth(1).check();
  await click("merge");
  assert.equal((await state()).stacks[0].length, count - 1);
  await wait("undo");
  await $("layers").locator("div").first().dispatchEvent("drop");
  await $("layers").locator("input[type=checkbox]").first().check();
  await page.evaluate(() => {
    const t = new DataTransfer();
    t.setData("text/plain", "layer");
    document.dispatchEvent(new DragEvent("dragover", { dataTransfer: t }));
  });
  assert.ok(await $("drop").isHidden());
  const beforeMove = (await state()).stacks[0];
  await $("layers")
    .locator("div")
    .first()
    .dragTo($("layers").locator("div").last());
  assert.deepEqual((await state()).stacks[0], [
    beforeMove.at(-1),
    ...beforeMove.slice(0, -1),
  ]);
  await click("fileTab");
  await wait("new");
  await click("paintTab");
  await click("dual");
  const oldEmission = (await state()).stacks[1].at(-1).canvas;
  await draw(80, 80);
  assert.notEqual((await state()).stacks[1].at(-1).canvas, oldEmission);
  await click("dual");
  await click("emit");
  await click("selectTab");
  await click("marquee");
  await draw(70, 70, 95, 95);
  const countEm = (await state()).stacks[1].length;
  await click("makeEmission");
  assert.equal((await state()).stacks[1].length, countEm + 1);
  await click("diff");
  await click("paintTab");
}
