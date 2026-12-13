import assert from "node:assert/strict";
export async function brushes(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("paintTab");
  await click("flat");
  await click("reset");
  await click("add");
  const b = await $("atlas").boundingBox(),
    at = (x, y) => [
      b.x + (b.width * (x + 0.5)) / 256,
      b.y + (b.height * (y + 0.5)) / 256,
    ];
  const original = await state();
  await $("brushTool").selectOption("text");
  await $("size").fill("18");
  await page.mouse.click(...at(122, 112));
  assert.equal(await state(), original);
  await $("lettering").fill("ABC");
  await $("typeface").selectOption("monospace");
  await click("boldText");
  await page.mouse.click(...at(122, 112));
  assert.notEqual(await state(), original);
  const typed = await state();
  await $("brushTool").selectOption("stamp");
  await page.mouse.click(...at(42, 42));
  assert.equal(await state(), typed);
  const upload = (buffer) =>
    $("stampFile").setInputFiles({
      name: "badge.png",
      mimeType: "image/png",
      buffer,
    });
  await upload(Buffer.from("invalid"));
  await upload(Buffer.alloc(24));
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("PNG"),
  );
  const png = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 6;
    c.height = 3;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#12ce65";
    ctx.fillRect(0, 0, 6, 3);
    return c.toDataURL().split(",")[1];
  });
  await upload(Buffer.from(png, "base64"));
  await page.waitForSelector("#stampPreview[src]");
  await click("brushBank");
  await click("saveBrush");
  assert.ok(
    await $("brushName").evaluate((el) => document.activeElement === el),
  );
  await $("brushName").fill("Badge");
  await click("saveBrush");
  await click("saveBrush");
  assert.equal(await $("savedBrushes").evaluate((el) => el.length), 1);
  await $("savedBrushes").dispatchEvent("change");
  await click("pen");
  await $("size").fill("3");
  await click("loadBrush");
  await page.waitForFunction(
    () => document.querySelector("#brushTool").value === "stamp",
  );
  assert.equal(await $("size").inputValue(), "18");
  await page.mouse.click(...at(42, 42));
  assert.deepEqual(
    await $("atlas").evaluate((c) => [
      ...c.getContext("2d").getImageData(42, 42, 1, 1).data,
    ]),
    [18, 206, 101, 255],
  );
  await click("removeBrush");
  assert.ok(await $("loadBrush").isDisabled());
  await click("pen");
  await click("saveBrush");
  await click("loadBrush");
  await click("removeBrush");
  await click("brushBank");
  await click("solid");
}
