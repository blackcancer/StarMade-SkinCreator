import assert from "node:assert/strict";
export async function inputs(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  await click("flat");
  await click("reset");
  await click("paintTab");
  await click("add");
  await click("pen");
  await $("pressure").selectOption("both");
  await $("size").fill("24");
  const box = await $("atlas").boundingBox();
  const initial = await saved();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.touchscreen.tap(x, y);
  assert.ok((await saved()) !== initial);
  async function undo() {
    await click("undo");
    await page.waitForFunction(() => !document.body.inert);
    assert.ok((await saved()) === initial);
  }
  await undo();
  const cdp = await page.context().newCDPSession(page);
  const count = async (force) => {
    await cdp.send("Input.dispatchMouseEvent", {
      x,
      y,
      type: "mousePressed",
      buttons: 1,
      button: "left",
      pointerType: "pen",
      force,
      clickCount: 1,
    });
    await cdp.send("Input.dispatchMouseEvent", {
      x,
      y,
      type: "mouseReleased",
      buttons: 0,
      button: "left",
      pointerType: "pen",
      clickCount: 1,
    });
    const pixels = await page.evaluate(async () => {
      const image = new Image();
      image.src = JSON.parse(localStorage.getItem("skin-v1")).stacks[0].at(
        -1,
      ).canvas;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      const g = canvas.getContext("2d");
      g.drawImage(image, 0, 0);
      const alpha = g
        .getImageData(0, 0, 256, 256)
        .data.filter((_, i) => i % 4 === 3);
      return {
        area: alpha.filter((v) => v > 0).length,
        opacity: Math.max(...alpha),
      };
    });
    await undo();
    return pixels;
  };
  const low = await count(0.25),
    high = await count(0.9);
  assert.ok(
    low.area > 0 && high.area > low.area,
    JSON.stringify({ low, high }),
  );
  assert.ok(high.opacity > low.opacity);
  await cdp.detach();
  await page.setViewportSize({ width: 390, height: 844 });
  await click("helpTab");
  await click("support");
  const report = JSON.parse(await $("supportPreview").textContent());
  assert.equal(report.pointer, "coarse");
  assert.equal(report.viewport, "compact");
  await click("supportClose");
}
