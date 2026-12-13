import assert from "node:assert/strict";
import { PNG } from "pngjs";

export async function projected(page) {
  const click = (id) => page.click("#" + id);
  await click("solid");
  await click("reset");
  await click("sceneTab");
  await click("face0");
  await page.fill("#separation", "100");
  await click("solo2");
  await click("paintTab");
  await page.selectOption("#brushTool", "rect");
  await click("placeItem");
  await click("solid");
  // The left sleeve in the front view at full separation, in screen units.
  const box = await page.locator("#model").boundingBox();
  const x = Math.round(box.x + box.width / 2 + box.height * 0.184);
  const y = Math.round(box.y + box.height * 0.47);
  await page.mouse.move(x, y);
  const match = /X (\d+)\s+Y (\d+)/.exec(await page.textContent("#coords"));
  assert.ok(match, "Arm not found");
  const point = { x, y, u: +match[1], v: +match[2] };
  await page.mouse.click(point.x, point.y);
  await page.fill("#itemWidth", "20");
  await page.fill("#itemHeight", "20");
  assert.ok(
    await page.isEnabled("#applyItem"),
    "Decal should overlap the visible sleeve",
  );
  await click("applyItem");
  const layer = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("skin-v1")).stacks[0].at(-1),
  );
  const image = PNG.sync.read(
    Buffer.from(layer.canvas.split(",")[1], "base64"),
  );
  const key = point.u + image.width * point.v;
  const projection = layer.item.projection;
  const i = projection.findIndex((value, i) => i % 3 === 0 && value === key);
  console.log("Exploded arm", point, projection.slice(i, i + 3));
  assert.ok(i >= 0, "Picked UV must be projected");
  assert.ok(
    Math.abs(projection[i + 1] - 128) < 10 &&
      Math.abs(projection[i + 2] - 128) < 10,
    "Projection centered on picked UV",
  );
  assert.equal(image.data[4 * key + 3], 255, "Decal covers the picked texel");
}
