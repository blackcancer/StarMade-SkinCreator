import assert from "node:assert/strict";
export async function items(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    keys = page.keyboard;
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const top = async () => JSON.parse(await saved()).stacks[0].at(-1);
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("main");
  await click("paintTab");
  await click("flat");
  await click("reset");
  await $("brushTool").selectOption("text");
  await $("lettering").fill("ISR");
  const original = await saved();
  await click("placeItem");
  await $("atlas").click();
  await $("itemWidth").fill("80");
  await $("itemRotation").fill("30");
  assert.equal(await saved(), original);
  await keys.press("Escape");
  assert.equal(await saved(), original);
  await click("placeItem");
  await $("atlas").click();
  await click("applyItem");
  const text = await top();
  assert.equal(text.item.text, "ISR");
  await click("layersTabButton");
  await click("editItem");
  await $("itemText").fill("Studio");
  await $("itemFont").selectOption("serif");
  await click("itemBold");
  await click("applyItem");
  assert.notEqual((await top()).canvas, text.canvas);
  await click("undo");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal((await top()).item.text, "ISR");
  await click("editItem");
  await click("discardItem");
  await click("rasterItem");
  assert.ok(!(await top()).item);
  await click("paintTab");
  await $("brushTool").selectOption("rect");
  await click("placeItem");
  await $("atlas").click();
  for (const kind of ["circle", "ellipse", "polygon", "rect"])
    await $("itemShape").selectOption(kind);
  await click("applyItem");
  assert.equal((await top()).item.kind, "rect");
  await click("solid");
  await click("reset");
  await $("brushTool").selectOption("pattern");
  await click("placeItem");
  const model = await $("model").boundingBox();
  await page.mouse.click(
    model.x + model.width * 0.5,
    model.y + model.height * 0.47,
  );
  const stage = () => $("model").screenshot();
  const preview = await stage();
  await $("itemMotif").selectOption("guild");
  await $("itemWidth").fill("84");
  await $("itemRotation").fill("-90");
  assert.notDeepEqual(await stage(), preview);
  await click("applyItem");
  const decal = await top();
  assert.ok(decal.item.projection.length > 100);
  assert.equal(decal.item.motif, "guild");
  const restore = async (data) => {
    await $("file").setInputFiles({
      name: "item.skinproj",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(data)),
    });
    await page.waitForFunction(() => !document.body.inert);
  };
  const archive = JSON.parse(await saved());
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await restore(archive);
  assert.deepEqual((await top()).item, decal.item);
  await click("layersTabButton");
  await click("organize");
  await $("filterType").selectOption("item");
  assert.equal(await page.locator("#layers>div:visible").count(), 2);
  await click("resetFilters");
  await click("organize");
  await click("editItem");
  await $("itemX").fill("118");
  await click("applyItem");
  assert.ok((await top()).canvas !== decal.canvas);
  await click("paintTab");
  await $("brushTool").selectOption("stamp");
  await click("placeItem");
  await page.mouse.click(
    model.x + model.width * 0.5,
    model.y + model.height * 0.47,
  );
  assert.match(await $("message").textContent(), /PNG/);
  await click("placeItem");
  const png = await $("atlas").evaluate((c) => c.toDataURL());
  await $("stampFile").setInputFiles({
    name: "badge.png",
    mimeType: "image/png",
    buffer: Buffer.from(png.split(",")[1], "base64"),
  });
  await page.waitForFunction(
    () => document.querySelector("#stampPreview").naturalWidth === 256,
  );
  await click("placeItem");
  await page.mouse.click(
    model.x + model.width * 0.5,
    model.y + model.height * 0.47,
  );
  await click("applyItem");
  assert.equal((await top()).item.kind, "stamp");
  await click("layersTabButton");
  await click("editItem");
  await $("itemRotation").fill("62");
  await click("applyItem");
  await click("paintTab");
  await $("brushTool").selectOption("text");
  await $("lettering").fill("");
  const broken = JSON.parse(await saved());
  const stamp = broken.stacks[0].at(-1).item;
  stamp.image = stamp.image.slice(0, 22 + 32);
  await restore(broken);
  await click("layersTabButton");
  const damaged = await saved();
  await click("editItem");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("PNG"),
  );
  assert.equal(await saved(), damaged);
  await click("paintTab");
  await $("stampPreview").evaluate((c) => c.removeAttribute("src"));
  await $("brushTool").selectOption("pattern");
  await click("placeItem");
  await page.mouse.click(
    model.x + model.width * 0.5,
    model.y + model.height * 0.185,
  );
  await click("applyItem");
  assert.ok(
    JSON.parse(await saved()).stacks[2].at(-1).item.projection.length > 0,
  );
  await click("main");
  await click("flat");
  await click("reset");
  const full = JSON.parse(await saved());
  while (full.stacks[0].length < 32) full.stacks[0].push(full.stacks[0][0]);
  await restore(full);
  await click("placeItem");
  await $("atlas").click();
  assert.match(await $("message").textContent(), /32/);
  await click("placeItem");
  await click("pen");
}
