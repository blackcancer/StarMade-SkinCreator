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
  // Wait for the canvas to settle after switching views. Only the isolated
  // arm can be hit. Keep the pick near the reference sleeve texel (47, 155).
  const model = page.locator("#model");
  await model.hover({ trial: true });
  const box = await model.boundingBox();
  let point;
  search: for (const dy of [0, -0.02, 0.02, -0.04, 0.04]) {
    for (const dx of [0, -0.01, 0.01, -0.02, 0.02, -0.03, 0.03]) {
      const x = Math.round(box.x + box.width / 2 + box.height * (0.184 + dx));
      const y = Math.round(box.y + box.height * (0.47 + dy));
      await page.mouse.move(x, y);
      const match = /X (\d+)\s+Y (\d+)/.exec(await page.textContent("#coords"));
      if (!match) continue;
      const u = +match[1], v = +match[2];
      if (Math.abs(u - 47) <= 6 && Math.abs(v - 155) <= 6) {
        point = { x, y, u, v };
        break search;
      }
    }
  }
  assert.ok(point, "Arm not found in " + JSON.stringify(box));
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
