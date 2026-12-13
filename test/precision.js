import assert from "node:assert/strict";
export async function precision(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    keys = page.keyboard;
  await click("viewTab");
  await click("split");
  await click("reset");
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const original = await saved();
  const grip = $("splitGrip"),
    box = await grip.boundingBox();
  assert.ok(box);
  const drag = async (x, y, dx, dy) => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + dx, y + dy);
    await page.mouse.up();
  };
  const width = async () => (await $("world").boundingBox()).width;
  const start = await width();
  await drag(box.x + 4, box.y + 120, 85, 0);
  assert.ok((await width()) > start + 60);
  await grip.press("ArrowRight");
  await grip.press("a");
  await grip.press("End");
  assert.equal(await grip.getAttribute("aria-valuenow"), "80");
  await grip.press("Home");
  assert.equal(await grip.getAttribute("aria-valuenow"), "20");
  await grip.dblclick();
  assert.ok(Math.abs((await width()) - start) < 2);
  await page.setViewportSize({ width: 390, height: 844 });
  const narrow = await grip.boundingBox();
  assert.ok(narrow.width > narrow.height);
  await drag(narrow.x + 30, narrow.y + 4, 0, 45);
  assert.ok(+(await grip.getAttribute("aria-valuenow")) > 50);
  await grip.press("ArrowUp");
  await grip.press("Enter");
  await page.setViewportSize({ width: 1440, height: 900 });
  await $("magnifier").selectOption("8");
  await click("trackUV");
  await click("pen");
  const model = await $("model").boundingBox();
  await page.mouse.move(
    model.x + model.width / 2,
    model.y + model.height * 0.48,
  );
  await $("lens").waitFor();
  assert.equal(await $("lens").evaluate((c) => c.width), 136);
  const sheet = await $("sheet").boundingBox(),
    paper = await $("paper").boundingBox();
  const [x, y] = (await $("coords").textContent()).match(/\d+/g).map(Number);
  const n = await $("atlas").evaluate((c) => c.width);
  assert.ok(
    Math.abs(
      sheet.x + ((x + 0.5) * sheet.width) / n - paper.x - paper.width / 2,
    ) < 2,
  );
  assert.ok(
    Math.abs(
      sheet.y + ((y + 0.5) * sheet.height) / n - paper.y - paper.height / 2,
    ) < 2,
  );
  await page.mouse.move(paper.x + paper.width / 2, paper.y + paper.height / 2);
  assert.ok(await $("lens").isVisible());
  await page.mouse.move(paper.x + 1, paper.y + 1);
  await click("trackUV");
  await click("reset");
  for (const zoom of ["2", "32"]) {
    await $("magnifier").selectOption(zoom);
    const atlas = await $("atlas").boundingBox();
    await page.mouse.move(
      Math.min(atlas.x + atlas.width, paper.x + paper.width) - 16,
      paper.y + paper.height / 2,
    );
    const lens = await $("lens").boundingBox();
    assert.ok(
      lens && lens.x > 0 && lens.x + lens.width <= paper.x + paper.width,
    );
  }
  await $("magnifier").selectOption("0");
  await click("solid");
  await click("sceneTab");
  await click("reset");
  await click("spin");
  await click("playing");
  await click("lockCamera");
  assert.ok(await $("separation").isDisabled());
  await click("lockPose");
  for (const id of [
    "spin",
    "face0",
    "pose",
    "timeline",
    "playing",
    "loadCamera",
    "present",
  ])
    assert.ok(await $(id).isDisabled(), id);
  assert.ok(!(await $("playing").isChecked()));
  const matrix = () => $("cube").evaluate((el) => el.style.transform);
  const before = await matrix();
  await click("hand");
  const b = await $("model").boundingBox();
  await drag(b.x + b.width / 2, b.y + b.height / 2, 54, 10);
  await page.mouse.dblclick(b.x + b.width / 2, b.y + b.height / 2);
  await click("more");
  await click("reset");
  assert.equal(await matrix(), before);
  assert.equal(await $("scale").textContent(), "100 %");
  await click("lockCamera");
  await click("lockPose");
  assert.ok(await $("timeline").isEnabled());
  assert.ok(await $("separation").isEnabled());
  await click("pose");
  await click("lockPose");
  await click("lockPose");
  assert.ok(await $("timeline").isDisabled());
  await click("pose");
  await click("pen");
  await click("paintTab");
  assert.match(await $("ram").textContent(), /MiB/);
  assert.match(await $("footerScale").textContent(), /%/);
  await click("prefsTab");
  await click("layouts");
  for (const [preset, mode, tab] of [
    ["pixel", "flat", "paintTab"],
    ["layers", "split", "layersTabButton"],
    ["paint", "solid", "paintTab"],
    ["show", "solid", "sceneTab"],
  ]) {
    await $("presetLayout").selectOption(preset);
    await click("applyLayout");
    assert.ok(await page.locator("#" + mode + ".on").count());
    assert.ok(await page.locator("#" + tab + ".on").count());
    await click("prefsTab");
  }
  await click("layouts");
  await click("restoreLayout");
  await click("viewTab");
  await page.evaluate(() => {
    const open = window.open;
    window.open = () => {
      window.open = open;
      return null;
    };
  });
  await click("popView");
  assert.match(await $("message").textContent(), /fenêtre/i);
  const [remote] = await Promise.all([
    page.waitForEvent("popup"),
    click("popView"),
  ]);
  const image = () => remote.locator("canvas").evaluate((c) => c.toDataURL());
  const first = await image();
  await click("light");
  assert.ok(first !== (await image()));
  await click("light");
  await click("popView");
  await click("flat");
  await remote.waitForFunction(
    () => document.querySelector("canvas").width > 64,
  );
  await remote.setViewportSize({ width: 540, height: 430 });
  await remote.close();
  await click("solid");
  await click("reset");
  assert.equal(await saved(), original);
}
