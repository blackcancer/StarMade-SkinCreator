import assert from "node:assert/strict";
export async function graphics(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  await click("paintTab");
  await click("flat");
  await click("pen");
  await click("tipEditor");
  const preview = () => $("brushSample").evaluate((c) => c.toDataURL());
  const initial = await preview(),
    project = await saved();
  await $("brushSize").fill("24");
  await $("brushSoftness").fill("20");
  await $("brushHeight").fill("48");
  assert.notEqual(await preview(), initial);
  await click("cancelTip");
  assert.equal(await saved(), project);
  await click("tipEditor");
  await $("brushSize").fill("24");
  await $("brushHeight").fill("48");
  await click("acceptTip");
  assert.equal(await $("size").inputValue(), "24");
  assert.equal(await $("ratio").inputValue(), "48");
  assert.equal(await $("brushShape").inputValue(), "custom");
  await $("brushTool").selectOption("dither");
  await $("matrix").selectOption("8");
  await $("level").fill("75");
  await click("gradientTool");
  await click("addStop");
  await click("addStop");
  const row = page.locator("#stopList > div");
  assert.equal(await row.count(), 2);
  const slider = row.first().locator("input[type=range]");
  await slider.fill("67");
  await row.first().locator("input[type=color]").fill("#00ff00");
  assert.match(await $("ramp").getAttribute("style"), /67%/);
  assert.equal(await saved(), project);
  await row.first().locator("button").click();
  await row.first().locator("button").click();
  assert.equal(await row.count(), 0);
  await $("brushShape").selectOption("square");
  await $("size").fill("4");
  await click("pen");
  await click("layersTabButton");
  await click("add");
  await click("clipLayer");
  await click("effects");
  await $("fx-outline").selectOption("outer");
  await $("fx-amount").fill("64");
  await $("fx-radius").fill("4");
  await $("fx-color").fill("#439fac");
  for (const id of ["shadow", "reflection", "glow", "tint"])
    await click("fx-" + id);
  const data = JSON.parse(await saved()).stacks[0].at(-1);
  assert.ok(
    data.clip &&
      data.fx.tint &&
      data.fx.glow &&
      data.fx.shadow &&
      data.fx.reflection,
  );
  assert.equal(data.fx.radius, 4);
  assert.equal(data.fx.amount, 64);
  await click("resetEffects");
  assert.ok(!JSON.parse(await saved()).stacks[0].at(-1).fx);
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.ok(await $("fx-shadow").isChecked());
  await click("lockLayer");
  assert.ok(await $("fx-color").isDisabled());
  await click("lockLayer");
  await click("effects");
  await click("paintTab");
}
