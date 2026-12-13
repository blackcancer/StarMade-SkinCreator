import assert from "node:assert/strict";

export async function darkness(page) {
  await page.click("#solid");
  await page.click("#sceneTab");
  await page.click("#face1");
  await page.selectOption("#lighting", "studio");
  await page.click("#lightSettings");
  for (const id of ["power", "exposure", "radiance", "halo", "attenuation"]) {
    const field = page.locator("#" + id + "Field");
    assert.ok(await field.isVisible(), id);
    const slider = page.locator("#" + id);
    const original = await slider.inputValue();
    await field.fill("57");
    await field.press("Enter");
    assert.equal(await slider.inputValue(), "57");
    await slider.fill(original);
    assert.equal(await field.inputValue(), original);
  }
  await page.fill("#radiance", "0");
  const levels = await page.evaluate(() => {
    const canvas = document.querySelector("#model");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    const power = document.querySelector("#power");
    return [0, 1, 10, 100].map((level) => {
      power.value = level;
      power.dispatchEvent(new Event("input"));
      const sample = new Uint8Array(16 * 16 * 4);
      gl.readPixels(
        Math.floor(canvas.width / 2) - 8,
        Math.floor(canvas.height / 2) - 8,
        16,
        16,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        sample,
      );
      return (
        sample.reduce((sum, v, i) => sum + (i % 4 === 3 ? 0 : v), 0) /
        (16 * 16 * 3)
      );
    });
  });
  console.log("Back lighting", levels);
  assert.equal(levels[0], 0);
  assert.ok(levels[1] > 0 && levels[1] < levels[2] && levels[2] < levels[3]);
  await page.fill("#radiance", "100");
  await page.click("#lightSettings");
  await page.click("#reset");
}
