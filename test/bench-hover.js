// Alternate between two local builds and wait for actual WebGL output for
// each pointer sample, rather than measuring how fast commands can be queued.
import { chromium } from "playwright";
import { preview } from "vite";
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";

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
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
      locale: "en",
    });
    pages.push(page);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForSelector("body.ready");
    await page.click("#solid");
    await page.click("#pen");
    await page.click("#sceneTab");
    await page.click("#face0");
    assert.equal(await page.isChecked("#playing"), false);
  }
  for (const scene of ["studio", "isanth", "outpost"]) {
    for (const page of pages) await page.selectOption("#lighting", scene);
    const samples = [[], []];
    let expected;
    for (let i = 0; i < 6; i++) {
      for (const slot of i % 2 ? [1, 0] : [0, 1]) {
        const sample = await pages[slot].evaluate(() => {
          const canvas = document.querySelector("#model");
          const rect = canvas.getBoundingClientRect();
          const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
          const pixel = new Uint8Array(4),
            positions = [],
            times = [];
          for (const dx of [-16, -12, -8, -4, 0, 4, 8, 12, 16]) {
            const e = new PointerEvent("pointermove", {
              clientX: rect.left + rect.width / 2 + dx,
              clientY: rect.top + rect.height / 2,
            });
            const start = performance.now();
            canvas.dispatchEvent(e);
            gl.readPixels(
              canvas.width / 2 + dx,
              canvas.height / 2,
              1,
              1,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              pixel,
            );
            times.push(performance.now() - start);
            positions.push(document.querySelector("#coords").textContent);
          }
          return {
            times,
            positions,
            size: [canvas.width, canvas.height],
            error: gl.getError(),
          };
        });
        assert.equal(sample.error, 0);
        assert.ok(sample.positions.every((x) => /^X \d+/.test(x)));
        assert.ok(new Set(sample.positions).size > 1);
        expected ??= { positions: sample.positions, size: sample.size };
        assert.deepEqual(
          { positions: sample.positions, size: sample.size },
          expected,
        );
        if (i > 0) samples[slot].push(...sample.times);
      }
    }
    const [oldMs, newMs] = samples.map(
      (times) => times.sort((a, b) => a - b)[Math.floor(times.length / 2)],
    );
    rows.push({
      scene,
      size: expected.size,
      oldMs: +oldMs.toFixed(2),
      newMs: +newMs.toFixed(2),
      speedup: +(oldMs / newMs).toFixed(2),
    });
  }
  assert.deepEqual(errors, []);
  console.table(rows);
  writeFileSync(
    ".tmp/bench-hover.json",
    JSON.stringify({ browser: browser.version(), samples: 45, rows }, null, 2) +
      "\n",
  );
} finally {
  await browser.close();
  for (const server of servers) await server.close();
}
