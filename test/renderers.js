import { darkness } from "./darkness.js";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { backdrop } from "./backdrop.js";

const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
try {
  for (const [engine, options] of [
    [chromium, { args: ["--enable-unsafe-swiftshader"] }],
    [firefox, { headless: false }],
    [webkit, { executablePath: webkit.executablePath() }],
  ]) {
    const browser = await engine.launch(options);
    try {
      const page = await browser.newPage({
        locale: "fr",
        viewport: { width: 1280, height: 800 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      console.log(engine.name(), browser.version());
      await page.goto(server.resolvedUrls.local[0]);
      await page.waitForSelector("body.ready");
      assert.ok(await page.isEnabled("#solid"));
      await backdrop(page);
      await darkness(page);
      await page.click("#lightSettings");
      for (const width of [1440, 801, 390, 320]) {
        await page.setViewportSize({ width, height: 844 });
        await page.click("#sceneTab");
        for (const lang of ["fr", "en", "de", "es", "ru", "ja"]) {
          await page.selectOption("#locale", lang);
          const controls = await page
            .locator(".lightLevel")
            .evaluateAll((rows) =>
              rows.map((row) => {
                const slider = row.querySelector("input[type=range]");
                const field = row.querySelector("input[type=number]");
                const bounds = row.getBoundingClientRect();
                const r = slider.getBoundingClientRect(),
                  f = field.getBoundingClientRect();
                return (
                  r.width > 0 &&
                  f.width > 0 &&
                  r.right <= f.left &&
                  f.right <= bounds.right &&
                  row.scrollWidth <= row.clientWidth + 1 &&
                  field.getAttribute("aria-label") ===
                    slider.labels[0].textContent.trim()
                );
              }),
            );
          assert.deepEqual(
            controls,
            Array(5).fill(true),
            engine.name() + " " + width + " " + lang + " " + controls,
          );
        }
      }
      console.log("Light controls and translated labels OK");
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
