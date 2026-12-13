import { chromium } from "playwright";
import { preview } from "vite";
import { cpus } from "node:os";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const viewport = { width: 1280, height: 800 };
const samples = [];
try {
  const page = await browser.newPage({ viewport, locale: "fr" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForSelector("body.ready");
  await page.click("#solid");
  await page.click("#sceneTab");
  await page.selectOption("#animation", "StandWalkN");
  const system = await page.evaluate(() => {
    const c = document.querySelector("#model");
    const gl = c.getContext("webgl2") || c.getContext("webgl");
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    return {
      renderer: ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : gl.getParameter(gl.RENDERER),
      width: c.width,
      height: c.height,
    };
  });
  for (const scale of ["1", "0.5", "0.33"]) {
    await page.selectOption("#motionScale", scale);
    const size = await page
      .locator("#model")
      .evaluate((c) => [c.width, c.height]);
    assert.deepEqual(size, [
      Math.floor(system.width * Number(scale)),
      Math.floor(system.height * Number(scale)),
    ]);
    for (const scene of ["studio", "isanth", "outpost"]) {
      await page.selectOption("#lighting", scene);
      await page.waitForTimeout(1500);
      const measurement = await page.evaluate(async () => {
        const times = [];
        // Each animation tick updates this label then renders once. Observer callbacks run after render returns.
        const observer = new MutationObserver(() =>
          times.push(performance.now()),
        );
        observer.observe(document.querySelector("#frameNumber"), {
          childList: true,
        });
        await new Promise((resolve) => setTimeout(resolve, 10000));
        observer.disconnect();
        return times;
      });
      assert.ok(measurement.length > 2);
      const intervals = measurement
        .slice(1)
        .map((end, i) => end - measurement[i])
        .sort((a, b) => a - b);
      const duration = measurement.at(-1) - measurement[0];
      const row = {
        scene,
        scale: Number(scale),
        size,
        frames: intervals.length,
        durationMs: Math.round(duration),
        fps: +((1000 * intervals.length) / duration).toFixed(2),
        p95Ms: +intervals[Math.floor(intervals.length * 0.95)].toFixed(2),
      };
      samples.push(row);
      console.log(row);
    }
  }
  assert.deepEqual(errors, []);
  const result = {
    browser: browser.version(),
    viewport,
    cpu: cpus()[0].model,
    logicalCores: cpus().length,
    ...system,
    samples,
  };
  writeFileSync(
    ".tmp/performance.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  if (samples.some((row) => row.fps < 60)) process.exitCode = 1;
} finally {
  await browser.close();
  await server.close();
}
