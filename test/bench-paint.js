// Compare both revisions in one Chromium process, alternating execution order.
// The baseline only supplies the modules being measured. The harness stays fixed.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const reference = process.argv[2] || "9d02755";
const base = execFileSync(
  "git",
  ["rev-parse", "--verify", reference + "^{commit}"],
  { encoding: "utf8" },
).trim();
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const name of ["before", "after"]) {
    const result = await build({
      stdin: {
        contents:
          'export {stroke,region,context,surface} from "./src/paint.js";export {grow} from "./src/regions.js";export {adjust} from "./src/colors.js"',
        resolveDir: process.cwd(),
      },
      bundle: true,
      write: false,
      format: "iife",
      globalName: name,
      minify: true,
      plugins:
        name === "before"
          ? [
              {
                name: "reference",
                setup(build) {
                  build.onLoad(
                    { filter: /\/src\/(paint|regions|colors)\.js$/ },
                    ({ path }) => ({
                      contents: execFileSync(
                        "git",
                        ["show", base + ":src/" + path.split("/").pop()],
                        { encoding: "utf8" },
                      ),
                    }),
                  );
                },
              },
            ]
          : [],
    });
    await page.addScriptTag({ content: result.outputFiles[0].text });
  }
  const rows = await page.evaluate(() => {
    const n = 256,
      src = before.surface(n),
      c = before.context(src);
    for (let i = 0; i < 64; i++) {
      c.fillStyle = "rgb(" + i * 4 + ",92," + (255 - i * 3) + ")";
      c.fillRect(i * 4, 0, 4, n);
    }
    const blank = before.surface(n),
      zone = before.surface(n);
    before.context(zone).fillRect(5, 8, 224, 200);
    const palette = Array.from(
      { length: 256 },
      (_, i) => "#" + ((i * 63193) % 16777216).toString(16).padStart(6, "0"),
    );
    const points = Array.from({ length: 80 }, (_, i) => [
      { x: 10 + i * 2, y: 15 + i, join: true },
    ]);
    const suite = {
      fill: (m) => m.region(blank, { x: 0, y: 0 }, 0, false),
      replace: (m) => m.region(src, { x: 0, y: 0 }, 255, true),
      grow32: (m) => m.grow(src, 32, true),
      palette256: (m) => {
        const out = m.surface(n);
        m.context(out).drawImage(src, 0, 0);
        m.adjust(out, { opacity: 100, adjust: { palette } });
        return out;
      },
      maskedStroke: (m) => {
        const out = m.surface(n),
          brush = m.stroke(
            out,
            {
              tool: "pen",
              alpha: 0.65,
              size: 5,
              color: "#123456",
              shape: "square",
              selection: zone,
            },
            points[0][0],
          );
        points.forEach((p, i) => brush(p, i < points.length - 1));
        return out;
      },
    };
    const rows = [];
    for (const [name, fn] of Object.entries(suite)) {
      const samples = [[], []];
      for (let i = 0; i < 11; i++) {
        const images = [];
        for (const slot of i % 2 ? [1, 0] : [0, 1]) {
          const m = [before, after][slot];
          const start = performance.now();
          const out = fn(m);
          images[slot] = m.context(out).getImageData(0, 0, n, n).data;
          if (i >= 2) samples[slot].push(performance.now() - start);
        }
        if (!images[0].every((v, k) => images[1][k] === v))
          throw Error(name + " pixels differ");
      }
      const [oldMs, newMs] = samples.map((s) => s.sort((a, b) => a - b)[4]);
      rows.push({
        name,
        oldMs: +oldMs.toFixed(3),
        newMs: +newMs.toFixed(3),
        speedup: +(oldMs / newMs).toFixed(2),
      });
    }
    return rows;
  });
  assert.equal(rows.length, 5);
  console.table(rows);
  writeFileSync(
    ".tmp/bench-paint.json",
    JSON.stringify(
      {
        base,
        browser: browser.version(),
        size: 256,
        warmups: 2,
        iterations: 9,
        rows,
      },
      null,
      2,
    ) + "\n",
  );
} finally {
  await browser.close();
}
