import assert from "node:assert/strict";
export async function gestures(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("flat");
  await click("reset");
  await click("paintTab");
  await click("add");
  await click("pen");
  const b = await $("atlas").boundingBox(),
    at = (x, y) => [
      b.x + (b.width * (x + 0.5)) / 256,
      b.y + (b.height * (y + 0.5)) / 256,
    ];
  const keys = page.keyboard;
  await keys.down("Space");
  await keys.down("Space");
  assert.ok(await page.locator("#hand.on").count());
  await page.mouse.move(...at(44, 40));
  await page.mouse.down();
  await page.mouse.move(...at(48, 40));
  await page.mouse.up();
  await keys.up("Space");
  assert.ok(await page.locator("#pen.on").count());
  await click("reset");
  await keys.down("e");
  await page.mouse.click(...at(40, 40));
  await keys.up("e");
  assert.ok(await page.locator("#pen.on").count());
  // Send a short tap in one browser task. A Playwright round trip between
  // events can exceed the 300 ms hold threshold on a busy machine.
  const tap = await page.evaluate(() => {
    const start = performance.now();
    for (const type of ["keydown", "keyup"])
      document.activeElement.dispatchEvent(
        new KeyboardEvent(type, {
          key: "e",
          code: "KeyE",
          bubbles: true,
          cancelable: true,
        }),
      );
    return performance.now() - start;
  });
  assert.ok(tap < 300, "Expected a short eraser tap");
  assert.ok(await page.locator("#erase.on").count());
  await click("pen");
  await $("stabilize").fill("80");
  await $("pressure").selectOption("both");
  await $("size").fill("10");
  await page.mouse.move(...at(40, 40));
  await page.mouse.down();
  await page.mouse.move(...at(80, 40));
  const x = () =>
    page
      .locator("#coords")
      .textContent()
      .then((s) => Number(s.match(/\d+/)[0]));
  assert.ok((await x()) < 70);
  await $("paper").dispatchEvent("pointermove", {
    pointerType: "pen",
    pressure: 0.5,
    buttons: 1,
    clientX: at(80, 40)[0],
    clientY: at(80, 40)[1],
  });
  await page.mouse.up();
  assert.equal(await x(), 80);
  await $("stabilize").fill("0");
  await $("pressure").selectOption("off");
  await $("brushTool").selectOption("bezier");
  const before = await state();
  for (const [x, y] of [
    [50, 150],
    [50, 70],
    [150, 70],
    [150, 150],
  ])
    await page.mouse.click(...at(x, y));
  assert.equal(await state(), before);
  assert.ok(await $("finishPath").isEnabled());
  await page.mouse.click(...at(155, 150));
  await keys.press("Enter");
  assert.notEqual(await state(), before);
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await state(), before);
  await click("rect");
  await keys.down("Alt");
  await page.mouse.move(...at(80, 80));
  await page.mouse.down();
  await keys.down("Shift");
  await page.mouse.move(...at(90, 85));
  await page.mouse.up();
  await keys.up("Shift");
  await keys.up("Alt");
  assert.notEqual(await state(), before);
  await click("pen");
  await click("solid");
}
