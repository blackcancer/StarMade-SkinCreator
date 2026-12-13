import assert from "node:assert/strict";
export async function controls(page) {
  const $ = (id) => page.locator("#" + id);
  const click = (id) => $(id).click();
  assert.equal(await page.locator("header button").count(), 0);
  assert.deepEqual(
    await page
      .locator("#studioTabs button")
      .allTextContents()
      .then((labels) => labels.map((s) => s.trim())),
    [
      "Fichier",
      "Édition",
      "Vue",
      "Peinture",
      "Sélection",
      "Calques",
      "Personnage",
      "Outils",
      "Paramètres",
      "Aide",
    ],
  );
  await click("editTab");
  assert.ok(await page.isVisible('[data-command="copyArea"]'));
  await page.keyboard.press("ArrowRight");
  await page.click('[data-command="flat"]');
  assert.ok(await $("atlas").isVisible());
  await page.click('[data-command="solid"]');
  await click("foldRibbon");
  assert.ok(await $("ribbon").isHidden());
  await click("fileTab");
  assert.ok(await $("save").isVisible());
  await page.keyboard.press("ArrowLeft");
  assert.ok(await $("help").isVisible());
  await page.keyboard.press("Tab");
  await click("tutorial");
  assert.ok(await $("guideDialog").isVisible());
  await click("close");
  await click("keyHelp");
  assert.ok(await $("keys").isVisible());
  await click("close");
  await click("prefsTab");
  await click("language");
  assert.ok(await page.locator("#locale:focus").count());
  await click("shortcuts");
  assert.ok(await page.locator("#key-pen:focus").count());
  await click("toolsTab");
  await page.click('[data-command="validate"]');
  assert.match(await $("validation").textContent(), /256/);
  await click("paintTab");
  await click("studioToggle");
  assert.ok(await $("studio").isHidden());
  await click("paintTab");
  assert.ok(await $("studio").isVisible());
  await page.locator('[data-tool="linear"]').click();
  assert.ok(await $("secondary").isVisible());
  await page.locator('[data-tool="noise"]').click();
  assert.ok(await $("secondary").isHidden());
  assert.ok(await $("strength").isVisible());
  await click("pen");
  await click("selectTab");
  assert.ok(await $("tolerance").isVisible());
  await click("paintTab");
  assert.ok(await $("tolerance").isHidden());
  const fold = page.locator(".fold").first();
  await fold.click();
  assert.ok(await $("spectrum").isHidden());
  await fold.click();
  assert.ok(await $("spectrum").isVisible());
  const field = $("sizeField");
  await field.fill("64");
  await field.press("Enter");
  assert.equal(await $("size").inputValue(), "40");
  assert.equal(await field.inputValue(), "40");
  await field.fill("");
  await field.press("Tab");
  assert.equal(await field.inputValue(), "40");
  await field.fill("7");
  await field.press("Escape");
  assert.equal(await field.inputValue(), "40");
  await field.fill("4");
  await field.press("Enter");
  await $("alpha").press("ArrowLeft");
  assert.equal(await $("alphaField").inputValue(), "99");
  await $("alpha").press("ArrowRight");
  assert.equal(await $("alphaField").inputValue(), "100");
  await $("opacityField").fill("38");
  await $("opacityField").press("Enter");
  assert.equal(await $("opacity").inputValue(), "38");
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await $("opacityField").inputValue(), "100");
}
