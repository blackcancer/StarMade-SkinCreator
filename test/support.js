import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export async function assistance(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const original = await saved();
  await click("helpTab");
  for (const [route, ids] of [
    ["paintRoute", ["flat", "pen", "ellipse", "polyline", "emit"]],
    [
      "lightRoute",
      ["sceneTab", "isanth", "outpost", "lightSettings", "cameraSlot"],
    ],
  ]) {
    await click("helpTab");
    await click("tutorial");
    await click(route);
    for (const [index, id] of ids.entries()) {
      assert.equal(
        await page
          .locator("#topics [aria-current=true]")
          .getAttribute("data-topic"),
        id,
      );
      await $("illustration").evaluate((el) => el.decode());
      await click("try");
      if (["isanth", "outpost"].includes(id))
        assert.equal(await $("lighting").inputValue(), id);
      assert.equal(await $("backStep").isDisabled(), index === 0);
      assert.ok(
        (await $("stepName").textContent()).includes(index + 1 + " / 5"),
      );
      if (index === 0) {
        const fr = await $("stepName").textContent();
        await $("locale").selectOption("en");
        assert.notEqual(await $("stepName").textContent(), fr);
        await $("locale").selectOption("fr");
      }
      if (index === 1) {
        await click("backStep");
        await click("close");
        await click("stepName");
        await click("close");
        await click("nextStep");
        await click("try");
      }
      await click("nextStep");
    }
    assert.ok(await $("workshop").isHidden());
  }
  assert.equal(await saved(), original);
  await click("helpTab");
  await click("support");
  await $("issueTopic").selectOption("export");
  const preview = await $("supportPreview").textContent();
  await page.evaluate(() => {
    const revoke = URL.revokeObjectURL;
    window.released = new Set();
    URL.revokeObjectURL = (url) => {
      window.released.add(url);
      revoke(url);
    };
  });
  const pending = page.waitForEvent("download");
  await click("saveReport");
  const file = await pending;
  assert.equal(file.suggestedFilename(), "skincreator-diagnostic.json");
  assert.equal(readFileSync(await file.path(), "utf8"), preview);
  const report = JSON.parse(preview);
  assert.deepEqual(
    Object.keys(report).sort(),
    [
      "version",
      "language",
      "topic",
      "mode",
      "documents",
      "session",
      "offline",
      "pointer",
      "viewport",
      "recording",
    ].sort(),
  );
  assert.equal(report.topic, "export");
  assert.equal(report.mode, "WebGL");
  assert.ok(!preview.includes(JSON.parse(original).name));
  await click("supportClose");
  await page.waitForFunction((href) => window.released.has(href), file.url());
}
