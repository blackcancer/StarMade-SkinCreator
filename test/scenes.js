import assert from "node:assert/strict";
export async function savedScenes(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const before = await saved();
  await click("sceneTab");
  await click("solid");
  await click("reset");
  await $("lighting").selectOption("custom");
  await click("walk");
  await click("rig");
  await $("bone").selectOption("PlSkelHead");
  await $("axisY").fill("30");
  assert.ok(!(await $("playing").isChecked()));
  await click("addActor");
  await click("rig");
  await click("lightSettings");
  await $("radiance").fill("180");
  await click("lightSettings");
  await click("sceneBank");
  await click("saveScene");
  // The empty-name handler schedules focus on the next animation frame.
  await page.waitForFunction(
    () => document.activeElement === document.getElementById("sceneName"),
  );
  assert.ok(
    await $("sceneName").evaluate((el) => document.activeElement === el),
  );
  await $("sceneName").fill("Isanth + 1");
  await click("saveScene");
  await page.waitForFunction(
    () =>
      document.querySelector("#sceneList").selectedOptions[0]?.textContent ===
      "Isanth + 1",
  );
  await click("rig");
  await click("removeActor");
  await click("neutralRig");
  await click("rig");
  await $("lighting").selectOption("studio");
  await click("pose");
  await click("light");
  await $("sceneName").fill("Studio");
  await click("saveScene");
  await page.waitForFunction(
    () => document.querySelector("#sceneList").options.length === 2,
  );
  await click("pose");
  await click("light");
  await $("sceneList").selectOption({ label: "Isanth + 1" });
  await click("spin");
  await click("loadScene");
  await page.waitForFunction(() => !document.body.inert);
  assert.ok(!(await $("spin").isChecked()));
  assert.equal(await $("lighting").inputValue(), "custom");
  assert.equal(await $("axisY").inputValue(), "30");
  assert.equal(await $("radiance").inputValue(), "180");
  assert.equal(await page.locator("#actors option").count(), 1);
  await click("deleteScene");
  await page.waitForFunction(
    () => document.querySelector("#sceneList").options.length === 1,
  );
  await click("loadScene");
  await page.waitForFunction(() => !document.body.inert);
  assert.equal(await $("lighting").inputValue(), "studio");
  assert.ok(await page.locator("#pose.on").count());
  assert.ok(await page.locator("#light.on").count());
  await click("pose");
  await click("light");
  await click("lockCamera");
  await click("lockPose");
  await click("loadScene");
  await page.waitForFunction(() => !document.body.inert);
  assert.ok(!(await page.locator("#pose.on").count()));
  await click("lockCamera");
  await click("lockPose");
  await click("light");
  await click("deleteScene");
  await page.waitForFunction(
    () => document.querySelector("#loadScene").disabled,
  );
  await page.evaluate(async () => {
    const backup = indexedDB.open;
    indexedDB.open = () => {
      throw Error("blocked");
    };
    try {
      await document.querySelector("#saveScene").onclick();
    } finally {
      indexedDB.open = backup;
    }
  });
  assert.match(await $("message").textContent(), /indisponible/i);
  await click("sceneBank");
  await click("lightSettings");
  await click("resetLights");
  await click("lightSettings");
  await click("idle");
  await click("playing");
  assert.equal(await saved(), before);
}
