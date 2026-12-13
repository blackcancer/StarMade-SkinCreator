import assert from "node:assert/strict";
export async function stageTools(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    keys = page.keyboard;
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const before = await saved();
  await click("sceneTab");
  await click("solid");
  await click("reset");
  const room = async (id) => {
    await $("lighting").selectOption(id);
    await page.waitForTimeout(100);
  };
  const model = () => $("model").screenshot();
  const variants = new Set();
  for (const name of [
    "corridor",
    "alert",
    "hangar",
    "engine",
    "cockpit",
    "space",
  ]) {
    await room(name);
    const png = await model();
    assert.ok(png.length > 12000);
    variants.add(png.toString("base64"));
    await $("model").screenshot({ path: ".tmp/location-" + name + ".png" });
  }
  assert.equal(variants.size, 6);
  await room("isanth");
  await click("lightSettings");
  const a = await model();
  await $("exposure").fill("145");
  assert.notDeepEqual(await model(), a);
  await $("radiance").fill("25");
  await $("halo").fill("95");
  await $("attenuation").fill("160");
  const b = await model();
  await click("shadows");
  assert.notDeepEqual(await model(), b);
  await click("shadows");
  await click("compareLights");
  await $("lightPair").waitFor();
  assert.notDeepEqual(
    await $("beforeLight").evaluate((c) => c.toDataURL()),
    await $("afterLight").evaluate((c) => c.toDataURL()),
  );
  await $("lightB").selectOption("outpost");
  await click("closeLights");
  assert.equal(await $("lighting").inputValue(), "isanth");
  await click("resetLights");
  assert.equal(await $("exposure").inputValue(), "100");
  await click("lightSettings");
  await click("flat");
  await click("explore");
  const preview = $("tourCanvas");
  const start = await preview.evaluate((c) => c.toDataURL());
  await keys.down("ArrowUp");
  await page.waitForTimeout(280);
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await keys.up("ArrowUp");
  assert.ok((await preview.evaluate((c) => c.toDataURL())) !== start);
  const rect = await preview.boundingBox();
  await page.mouse.move(rect.x + 60, rect.y + 50);
  await page.mouse.down();
  await page.mouse.move(rect.x + 130, rect.y + 65);
  await page.mouse.up();
  await click("eyeView");
  await click("walkForward");
  await click("tourHome");
  await keys.press("Escape");
  assert.ok(await $("tour").isHidden());
  await click("explore");
  await click("tourClose");
  await room("studio");
  await click("light");
  await click("lightSettings");
  await click("compareLights");
  await click("closeLights");
  await click("lightSettings");
  await click("light");
  await click("walk");
  assert.equal(await $("animation").inputValue(), "StandWalkN");
  await page.waitForTimeout(300);
  await click("run");
  assert.equal(await $("animation").inputValue(), "StandRunN");
  await click("idle");
  assert.equal(await $("animation").inputValue(), "StandIdle");
  await click("playing");
  assert.equal(await saved(), before);
}
