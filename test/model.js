import assert from "node:assert/strict";
export async function model(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  await click("fileTab");
  await click("new");
  await $("size").evaluate((el) => (el.value = "4"));
  await page.waitForFunction(() => !document.body.inert);
  await click("solid");
  await click("reset");
  await click("pen");
  await click("sceneTab");
  const shot = () => page.locator("#model").screenshot();
  await page.mouse.move(0, 0);
  await $("lighting").selectOption("studio");
  const render = () =>
    page.evaluate(() => {
      document.querySelector("#power").dispatchEvent(new Event("input"));
      return document.querySelector("#model").toDataURL();
    });
  const studio = await render();
  const base = await shot();
  const unchanged = await page.evaluate(() => localStorage.getItem("skin-v1"));
  const environments = new Set([base.toString("base64")]);
  for (const name of ["outpost", "isanth"]) {
    await $("lighting").selectOption(name);
    await $("model").screenshot({ path: ".tmp/" + name + ".png" });
    environments.add((await shot()).toString("base64"));
    await click("light");
    assert.ok(!environments.has((await shot()).toString("base64")));
    await click("light");
  }
  assert.equal(environments.size, 3);
  await $("lighting").selectOption("studio");
  await page.mouse.move(0, 0);
  assert.ok((await render()) === studio, "Studio framebuffer restored");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("skin-v1")),
    unchanged,
  );
  await click("hide0");
  assert.notDeepEqual(await shot(), base);
  await click("hide0");
  for (let i = 0; i < 7; i++) {
    await click("solo" + i);
    const state = await page.locator("#parts3d [aria-pressed=true]").count();
    assert.equal(state, 1);
    await click("showAll");
  }
  const views = new Set();
  for (let i = 0; i < 6; i++) {
    await click("face" + i);
    views.add(await $("cube").evaluate((el) => el.style.transform));
  }
  assert.equal(views.size, 6);
  await click("face0");
  await click("cube0");
  await click("spin");
  await page.waitForTimeout(140);
  await click("spin");
  await $("lighting").selectOption("sunset");
  await $("lighting").selectOption("studio");
  await $("lighting").selectOption("ice");
  const width = () => $("model").evaluate((c) => c.width);
  const full = await width();
  await $("motionScale").selectOption("0.5");
  assert.equal(await width(), full);
  await $("animation").selectOption("StandWalkN");
  assert.equal(await width(), Math.floor(full / 2));
  await click("spin");
  await $("motionScale").selectOption("0.75");
  assert.equal(await width(), Math.floor(full * 0.75));
  await click("spin");
  await page.waitForTimeout(180);
  assert.ok(await $("playing").isChecked());
  await click("playing");
  assert.equal(await width(), full);
  await $("motionScale").selectOption("1");
  await $("animation").selectOption("StandIdle");
  await click("pose");
  await click("playing");
  assert.equal(await page.locator("#pose.on").count(), 0);
  await click("playing");
  await click("pose");
  await click("pose");
  await click("showAll");
  await click("face0");
  await click("paintTab");
  await click("mirror");
  await click("add");
  const rect = await $("model").boundingBox();
  await page.mouse.click(
    rect.x + rect.width * 0.54,
    rect.y + rect.height * 0.49,
  );
  const count = () =>
    page.evaluate(async () => {
      const layer = JSON.parse(localStorage.getItem("skin-v1")).stacks[0].at(
        -1,
      );
      const img = new Image();
      img.src = layer.canvas;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, 256, 256).data;
      return d.filter((v, i) => i % 4 === 3 && v > 0).length;
    });
  assert.ok((await count()) > 16);
  await click("mirror");
  await click("labels");
  await click("unused");
  await click("guard");
  await click("flat");
  assert.ok(await $("guide").isVisible());
  const at = await $("atlas").boundingBox();
  const before = await count();
  await page.mouse.click(at.x + 1, at.y + 1);
  assert.equal(await count(), before);
  const x = at.x + at.width * 0.4,
    y = at.y + at.height * 0.3;
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -100);
  await page.waitForFunction(
    (w) => document.querySelector("#atlas").getBoundingClientRect().width > w,
    at.width,
  );
  const zoomed = await $("atlas").boundingBox();
  assert.ok(Math.abs(zoomed.x + zoomed.width * 0.4 - x) < 2);
  assert.ok(Math.abs(zoomed.y + zoomed.height * 0.3 - y) < 2);
  await click("reset");
  await click("head");
  await click("main");
  await click("labels");
  await click("unused");
  await click("guard");
}
