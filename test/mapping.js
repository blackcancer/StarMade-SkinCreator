import assert from "node:assert/strict";
export async function mapping(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const model = $("model");
  await click("fileTab");
  await click("new");
  await page.waitForFunction(() => !document.body.inert);
  await click("pen");

  await click("reset");
  await click("sceneTab");
  const original = await state();
  for (let i = 0; i < 7; i++) {
    await $("bodyArea").selectOption(String(i));
    await click("selectPart");
    assert.match(await $("regionSize").textContent(), /\d+ × \d+/);
    assert.equal(
      await $("selection").evaluate((c) => c.width),
      i === 6 ? 128 : 256,
    );
  }
  await click("main");
  const shot = async () => model.screenshot();
  const before = await shot();
  await $("separation").fill("70");
  await model.screenshot({ path: ".tmp/explode.png" });
  assert.notDeepEqual(await shot(), before);
  await $("ghost").fill("40");
  assert.notDeepEqual(await shot(), before);
  await $("ghost").fill("100");
  await $("separation").fill("0");
  await click("solid");
  await click("hand");
  const b = await model.boundingBox(),
    x = b.x + b.width * 0.5,
    y = b.y + b.height * 0.48;
  await page.mouse.dblclick(x, y);
  assert.ok(parseInt(await $("scale").textContent()) > 100);
  await click("reset");
  await page.mouse.dblclick(b.x + 6, b.y + b.height * 0.6);
  assert.equal(parseInt(await $("scale").textContent()), 100);
  await click("pen");
  await click("paintTab");
  await click("split");
  const split = await model.boundingBox(),
    mx = split.x + split.width * 0.5 + 18;
  await $("size").fill("9");
  await click("mirror");
  await page.mouse.move(mx - 2, y);
  await page.mouse.move(mx, y);
  const ink = () =>
    $("imprint").evaluate(
      (c) =>
        c
          .getContext("2d")
          .getImageData(0, 0, c.width, c.height)
          .data.filter((v, i) => i % 4 === 3 && v > 0).length,
    );
  const mirrored = await ink();
  assert.ok(mirrored > 80);
  const [u, v] = (await $("coords").textContent()).match(/\d+/g).map(Number);
  await click("mirror");
  await page.mouse.move(mx, y);
  assert.ok((await ink()) < mirrored);
  await page.mouse.move(0, 0);
  assert.ok(await $("imprint").isHidden());
  const atlas = await $("atlas").boundingBox();
  const clear = await shot();
  await page.mouse.move(
    atlas.x + (atlas.width * (u + 0.5)) / 256,
    atlas.y + (atlas.height * (v + 0.5)) / 256,
  );
  assert.notDeepEqual(await shot(), clear);
  await click("erase");
  await click("head");
  await page.mouse.move(mx, y);
  assert.ok(await $("imprint").isHidden());
  await page.mouse.dblclick(split.x + 10, y);
  await click("main");
  await click("pen");
  await page.mouse.move(0, 0);
  assert.equal(await state(), original);
  await click("paintTab");
}
