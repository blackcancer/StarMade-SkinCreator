// Alternate full-resolution runs to reduce load bias on shared hosts.
// This diagnostic supplements the unchanged 60 fps gate in performance.js.
import { chromium } from "playwright";
import { preview } from "vite";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { loadavg } from "node:os";
const baseline = process.argv[2];
assert.ok(baseline, "Pass the reference build directory as the first argument");
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const servers = [],
  pages = [],
  errors = [],
  rows = [];
try {
  for (const dir of [baseline, "dist"]) {
    const server = await preview({
      build: { outDir: resolve(dir) },
      preview: { host: "127.0.0.1", port: 0 },
    });
    servers.push(server);
    const p = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      locale: "fr",
    });
    pages.push(p);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(server.resolvedUrls.local[0]);
    await p.waitForSelector("body.ready");
    await p.click("#solid");
    await p.click("#sceneTab");
    await p.selectOption("#motionScale", "1");
    await p.selectOption("#animation", "StandWalkN");
    await p.click("#playing");
    assert.equal(await p.isChecked("#playing"), false);
  }
  for (const scene of ["studio", "isanth", "outpost"]) {
    const samples = [[], []];
    for (const p of pages) await p.selectOption("#lighting", scene);
    for (let round = 0; round < 4; round++)
      for (const slot of round % 2 ? [1, 0] : [0, 1]) {
        const p = pages[slot];
        await p.bringToFront();
        await p.fill("#timeline", "0");
        await p.click("#playing");
        await p.waitForTimeout(1000);
        const result = await p.evaluate(async () => {
          const model = document.querySelector("#model");
          const times = [];
          const observer = new MutationObserver(() =>
            times.push(performance.now()),
          );
          observer.observe(document.querySelector("#frameNumber"), {
            childList: true,
          });
          await new Promise((resolve) => setTimeout(resolve, 4000));
          observer.disconnect();
          return {
            frames: times.length - 1,
            elapsed: times.at(-1) - times[0],
            size: [model.width, model.height],
          };
        });
        await p.click("#playing");
        assert.equal(await p.isChecked("#playing"), false);
        assert.deepEqual(result.size, [720, 642]);
        assert.ok(result.frames > 2);
        samples[slot].push({
          ...result,
          load: loadavg()[0],
          fps: +((result.frames * 1000) / result.elapsed).toFixed(2),
        });
      }
    const [before, after] = samples.map((runs) => {
      const sorted = runs.map((r) => r.fps).sort((a, b) => a - b);
      return +((sorted[1] + sorted[2]) / 2).toFixed(2);
    });
    rows.push({ scene, before, after, samples });
    console.log(scene, before, after);
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    ".tmp/bench-animation.json",
    JSON.stringify({ browser: browser.version(), rows }, null, 2) + "\n",
  );
} finally {
  await browser.close();
  for (const s of servers) await s.close();
}
