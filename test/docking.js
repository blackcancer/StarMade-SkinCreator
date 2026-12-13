import assert from "node:assert/strict";
export async function docking(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const drop = async (id, target) => {
    const b = await $(id + "Move").boundingBox();
    await page.mouse.move(b.x + 12, b.y + 7);
    await page.mouse.down();
    await page.mouse.move(b.x + 32, b.y + 37);
    assert.ok(await $("dockZones").isVisible());
    const zone = await $(target).boundingBox();
    await page.mouse.move(zone.x + zone.width / 2, zone.y + zone.height / 2);
    await page.mouse.up();
    await $("dockZones").waitFor({ state: "hidden" });
  };
  await click("paintTab");
  await drop("studio", "dockRight");
  assert.ok(
    (await $("studio").boundingBox()).x > (await $("panel").boundingBox()).x,
  );
  await drop("panel", "dockGroup");
  assert.ok(await $("studio").isHidden());
  await click("showStudio");
  assert.ok(await $("panel").isHidden());
  await click("showPanel");
  await click("paintTab");
  assert.ok(await $("studio").isVisible());
  await click("studioToggle");
  assert.ok(await $("panel").isVisible());
  await click("studioToggle");
  await drop("studio", "dockLeft");
  assert.ok(
    (await $("studio").boundingBox()).x < (await $("panel").boundingBox()).x,
  );
  await drop("studio", "dockGroup");
  await click("showPanel");
  await drop("panel", "dockRight");
  await drop("panel", "dockLeft");
  const order = () =>
    page
      .locator("#tools button:not(#studioToggle)")
      .evaluateAll((els) => els.map((el) => el.id));
  const initial = await order();
  await $("pen").dispatchEvent("dragover");
  assert.ok(await page.locator("#pen.insertTool").count());
  await $("pen").dispatchEvent("dragleave");
  assert.equal(await page.locator("#pen.insertTool").count(), 0);
  await $("pen").dispatchEvent("drop");
  assert.deepEqual(await order(), initial);
  await $("erase").dragTo($("pen"));
  assert.equal((await order())[0], "erase");
  await $("pen").dragTo($("pen"));
  await click("prefsTab");
  await click("restoreLayout");
  assert.deepEqual(await order(), initial);
  await click("paintTab");
}
