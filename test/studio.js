import assert from "node:assert/strict";
export async function studio(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("solid");
  await click("reset");
  await click("sceneTab");
  await $("cameraSlot").selectOption("2");
  assert.ok(await $("loadCamera").isDisabled());
  await click("saveCamera");
  const original = await $("cube").evaluate((el) => el.style.transform);
  await click("face2");
  assert.notEqual(
    await $("cube").evaluate((el) => el.style.transform),
    original,
  );
  await click("loadCamera");
  const angles = (matrix) => matrix.slice(9, -1).split(",").map(Number);
  const loaded = angles(await $("cube").evaluate((el) => el.style.transform));
  assert.equal(loaded.length, 16);
  for (const [i, v] of angles(original).entries())
    assert.ok(Math.abs(loaded[i] - v) < 1e-6);
  await $("cameraSlot").selectOption("1");
  assert.ok(await $("loadCamera").isDisabled());
  await $("animation").selectOption("StandWalkN");
  await page.waitForFunction(
    () => +document.getElementById("timeline").value > 0,
  );
  await click("playing");
  await $("timeline").fill("3");
  await click("nextFrame");
  assert.equal(await $("timeline").inputValue(), "4");
  await click("previousFrame");
  assert.equal(await $("timeline").inputValue(), "3");
  await click("pose");
  assert.ok(await $("timeline").isDisabled());
  await click("pose");
  await $("animation").selectOption("StandIdle");
  await click("playing");
  await $("timeline").fill("0");
  await click("present");
  await page.waitForSelector("body.presenting");
  assert.ok(await $("spin").isChecked());
  await page.keyboard.press("e");
  assert.ok(await $("spin").isChecked());
  await page.keyboard.press("Escape");
  assert.ok(!(await $("spin").isChecked()));
  await click("present");
  await click("stopPresent");
  await $("lighting").selectOption("outpost");
  for (const direction of ["current", "1"]) {
    await $("renderAngle").selectOption(direction);
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      click("renderHD"),
    ]);
    const data = await (
      await import("node:fs/promises")
    ).readFile(await file.path());
    assert.equal(data.readUInt32BE(16), 2048);
    assert.equal(data.readUInt32BE(20), 2048);
    const alpha = await page.evaluate(async (s) => {
      const img = new Image();
      img.src = "data:image/png;base64," + s;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, 64, 64);
      return [0, 32].map((x) => ctx.getImageData(x, x, 1, 1).data[3]);
    }, data.toString("base64"));
    assert.deepEqual(alpha, [0, 255]);
  }
  await $("lighting").selectOption("studio");
  await click("paintTab");
}
