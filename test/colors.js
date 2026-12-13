import assert from "node:assert/strict";
export async function colors(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")));
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("paintTab");
  await click("flat");
  await click("reset");
  await click("pen");
  await $("hex").fill("#dc27af");
  await $("hex").blur();
  await $("atlas").click();
  await click("openColors");
  assert.equal(
    await page.locator("#recentInk button").first().getAttribute("title"),
    "#dc27af",
  );
  const edit = async (id, value) => {
    await $(id).fill(String(value));
    await $(id).blur();
  };
  await edit("labHex", "#000000");
  await edit("valueV", 100);
  await edit("labHex", "#ff0000");
  assert.equal(await $("red").inputValue(), "255");
  assert.equal(await $("satH").inputValue(), "100");
  assert.equal(await $("lightH").inputValue(), "50");
  await edit("green", 255);
  assert.equal(await $("labHex").inputValue(), "#ffff00");
  await edit("angleV", 120);
  assert.equal(await $("labHex").inputValue(), "#00ff00");
  await edit("angleH", 240);
  assert.equal(await $("labHex").inputValue(), "#0000ff");
  await edit("labHex", "!");
  assert.equal(await $("labHex").inputValue(), "#0000ff");
  await page.locator("#harmony button").first().click();
  assert.equal(await $("labHex").inputValue(), "#ffff00");
  await page.locator("#shades button").first().click();
  await page.locator("#recentInk button").first().click();
  await click("labAdd");
  await $("paletteName").fill("Cockpit");
  await click("savePalette");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    click("exportPalette"),
  ]);
  await click("extractColors");
  assert.ok((await page.locator("#paletteSample button").count()) >= 3);
  await click("loadPalette");
  assert.ok(
    await page.locator('#paletteSample button[title="#dc27af"]').count(),
  );
  await $("paletteFile").setInputFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('["oops"]'),
  });
  await page.waitForFunction(
    () => document.querySelector("#paletteError").textContent,
  );
  await $("paletteFile").setInputFiles(await download.path());
  await page.waitForFunction(
    () => !document.querySelector("#paletteError").textContent,
  );
  await click("removePalette");
  await click("labClose");
  await click("eye0");
  await click("openColors");
  await click("extractColors");
  assert.ok(await $("mapColors").isDisabled());
  await click("labClose");
  await click("eye0");
  await click("openColors");
  await click("extractColors");
  const before = await state();
  await click("mapColors");
  assert.equal((await state()).stacks[0].length, 2);
  await click("layersTabButton");
  await click("addCorrection");
  await $("toneHue").fill("35");
  await $("gamma").fill("130");
  const adjusted = await state();
  assert.equal(adjusted.stacks[0].at(-1).adjust.gamma, 130);
  assert.equal(adjusted.stacks[0][0].canvas, before.stacks[0][0].canvas);
  await click("resetCorrection");
  assert.equal((await state()).stacks[0].at(-1).adjust.gamma, 100);
  await click("eye2");
  await click("eye1");
  await click("pen");
  await $("atlas").click();
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("paintTab");
}
