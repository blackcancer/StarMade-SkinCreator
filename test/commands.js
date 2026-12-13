import assert from "node:assert/strict";
export async function commands(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    keys = page.keyboard;
  await click("paintTab");
  await click("pen");
  await keys.press("Control+k");
  await $("commandQuery").press("g");
  await $("commandQuery").fill("gomme");
  const row = page.locator('#commandList [data-id="erase"]');
  await row.locator("button").last().click();
  await row.locator("select").selectOption("0");
  await $("commandQuery").press("Enter");
  assert.ok(await page.locator("#erase.on").count());
  await click("pen");
  await page.locator("#pinned button").first().click();
  assert.ok(await page.locator("#erase.on").count());
  await click("pen");
  await keys.press("q");
  assert.equal(await page.locator("#radial [data-id=erase]").count(), 1);
  assert.equal(
    await page.locator("#radial button").nth(1).getAttribute("data-id"),
    "pen",
  );
  await page.locator("#radial button").first().click();
  assert.ok(await page.locator("#erase.on").count());
  await click("commandButton");
  await $("commandQuery").press("g");
  await $("commandQuery").fill("gomme");
  await row.locator("button").last().click();
  await row.locator("select").selectOption("");
  await $("commandQuery").fill("ellipse");
  await page
    .locator("#commandList div[data-id=ellipse] select")
    .selectOption("7");
  await page
    .locator("#commandList div[data-id=ellipse] select")
    .selectOption("");
  await $("commandQuery").fill("zzzmissing");
  await keys.press("Enter");
  await click("closeCommands");
  await keys.press("q");
  assert.equal(await page.locator("#radial [data-id=erase]").count(), 0);
  await $("radial").dispatchEvent("click");
  await $("layers").dispatchEvent("contextmenu");
  await click("pen");
  await keys.press("Tab");
  assert.ok(await $("panel").isHidden());
  await keys.press("Tab");
  assert.ok(await $("panel").isVisible());
  await click("flat");
  await click("reset");
  await $("atlas").click({ button: "right" });
  await page.locator('#contextList [data-id="areaAll"]').click();
  assert.equal(await $("regionSize").textContent(), "256 × 256");
  await $("atlas").click({ button: "right" });
  await page.locator('#contextList [data-id="deselect"]').click();
  await page.locator("#layers>div").first().click({ button: "right" });
  await page.locator('#contextList [data-id="duplicate"]').click();
  assert.ok((await page.locator("#layers>div").count()) > 1);
  await click("prefsTab");
  await click("layouts");
  await $("uiScale").selectOption("125");
  await $("layoutName").fill("Compact");
  await click("saveLayout");
  await $("uiScale").selectOption("80");
  await click("loadLayout");
  assert.equal(await $("uiScale").inputValue(), "125");
  await $("uiScale").selectOption("150");
  await $("uiScale").selectOption("100");
  await click("removeLayout");
  await click("layouts");
  await click("paintTab");
  await click("solid");
}
