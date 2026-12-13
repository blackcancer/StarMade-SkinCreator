import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export async function cast(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click();
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const before = await saved();
  await click("solid");
  await click("reset");
  await click("sceneTab");
  await click("rig");
  const model = async () => {
    // Capture the same unobstructed viewport after the GPU frame is presented.
    await page.mouse.move(0, 0);
    await page.locator("#message").waitFor({ state: "hidden" });
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
    return $("model").screenshot();
  };
  const start = await model();
  await $("bone").selectOption("PlSkelLArmUpper");
  await $("axisZ").fill("65");
  await $("bone").selectOption("PlSkelHead");
  await $("axisY").fill("32");
  await $("bone").selectOption("PlSkelLArmUpper");
  assert.equal(await $("axisZ").inputValue(), "65");
  assert.notDeepEqual(await model(), start);
  await click("neutralBone");
  assert.equal(await $("axisZ").inputValue(), "0");
  await click("neutralRig");
  assert.deepEqual(await model(), start);
  await click("helmet");
  await click("addActor");
  await click("helmet");
  await $("actorX").fill("-60");
  await $("actorZ").fill("-45");
  await $("actorYaw").fill("30");
  assert.notDeepEqual(await model(), start);
  await click("addActor");
  await $("actors").selectOption("0");
  assert.equal(await $("actorX").inputValue(), "-60");
  await click("removeActor");
  await click("removeActor");
  assert.ok(await $("removeActor").isDisabled());
  await click("rig");
  await click("motion");
  await $("duration").fill("1");
  const width = () => $("model").evaluate((c) => c.width);
  const full = await width();
  await $("motionScale").selectOption("0.5");
  await click("walk");
  assert.equal(await width(), Math.floor(full * 0.5));
  const download = page.waitForEvent("download", { timeout: 30000 });
  await click("record");
  const video = await download;
  assert.match(video.suggestedFilename(), /\.webm$/);
  const data = readFileSync(await video.path());
  assert.ok(data.length > 1000);
  assert.equal(data.readUInt32BE(), 0x1a45dfa3);
  await $("duration").fill("20");
  const early = page.waitForEvent("download");
  await click("record");
  assert.equal(await width(), full);
  assert.ok(await $("motionScale").isDisabled());
  await page.waitForTimeout(600);
  await click("stopMotion");
  assert.ok(readFileSync(await (await early).path()).length > 1000);
  assert.ok(await $("motionScale").isEnabled());
  assert.equal(await width(), Math.floor(full * 0.5));
  await $("motionScale").selectOption("1");
  await page.evaluate(() => {
    const backup = window.MediaRecorder;
    window.MediaRecorder = undefined;
    try {
      document.querySelector("#record").click();
    } finally {
      window.MediaRecorder = backup;
    }
  });
  assert.match(await $("message").textContent(), /WebM/);
  await click("idle");
  await click("playing");
  await click("motion");
  assert.equal(await saved(), before);
}
