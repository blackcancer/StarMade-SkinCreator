import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir(".tmp", { recursive: true });
const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
const failures = [];
try {
  for (const engine of [chromium, firefox, webkit]) {
    let browser;
    const name = engine.name();
    try {
      browser = await engine.launch(
        engine === chromium
          ? { args: ["--enable-unsafe-swiftshader"] }
          : engine === webkit
            ? { executablePath: engine.executablePath() }
            : {},
      );
      const page = await browser.newPage({
        locale: "fr-FR",
        viewport: { width: 1440, height: 900 },
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.setDefaultTimeout(7500);
      const $ = (id) => page.locator("#" + id);
      const shot = (id) =>
        page.screenshot({ path: ".tmp/" + name + "-" + id + ".png" });
      await page.goto(server.resolvedUrls.local[0]);
      await page.waitForSelector("body.ready", { timeout: 35000 });
      console.log(
        name,
        browser.version(),
        (await $("solid").isEnabled()) ? "3D" : "2D",
      );
      await shot("desktop");
      await $("polyline").hover();
      await $("manualTip").waitFor();
      await page.keyboard.press("F1");
      assert.match(await $("heading").textContent(), /Polyligne/);
      await $("illustration").evaluate((el) => el.decode());
      await shot("manual");
      await $("manualImage").click();
      assert.ok(await $("manualZoom").isVisible());
      await $("zoomClose").click();
      await $("close").click();
      for (const range of await page.locator('input[type="range"]').all()) {
        assert.ok(
          await range.evaluate(
            (el) =>
              getComputedStyle(el).appearance === "none" &&
              el.style.getPropertyValue("--progress").endsWith("%"),
          ),
        );
      }
      assert.ok(
        await $("studio").evaluate(
          (el) =>
            getComputedStyle(el).scrollbarColor?.includes(
              "rgb(80, 109, 141)",
            ) ||
            getComputedStyle(el, "::-webkit-scrollbar-thumb")
              .backgroundColor === "rgb(80, 109, 141)",
        ),
      );

      assert.ok(
        await page.evaluate(
          () => document.querySelector("header img").naturalWidth === 490,
        ),
      );
      const size = $("size");
      await size.focus();
      await page.keyboard.press("ArrowRight");
      assert.equal(await size.inputValue(), "5");
      assert.equal(await $("sizeField").inputValue(), "5");
      await $("sizeField").fill("12");
      await page.keyboard.press("Enter");
      assert.equal(await size.inputValue(), "12");
      await $("alpha").click({ position: { x: 12, y: 12 } });
      assert.ok(+(await $("alpha").inputValue()) < 50);
      for (const width of [1440, 1121, 1024, 961, 820, 801, 768, 390, 320]) {
        await page.setViewportSize({ width, height: width > 800 ? 720 : 844 });
        for (const lang of ["fr", "en", "de", "es", "ru", "ja"]) {
          await $("locale").selectOption(lang);
          if (width === 320 || width === 1440) {
            await page.keyboard.press("F1");
            await $("guideDialog").waitFor();
            const broken = await page.evaluate(async () => {
              const broken = [];
              for (const button of document.querySelectorAll(
                "#topics button",
              )) {
                button.click();
                const image = document.getElementById("illustration");
                await image.decode();
                const box = document.getElementById("markers").viewBox.baseVal;
                const reader = document.getElementById("manualReader");
                if (
                  box.width !== image.naturalWidth ||
                  box.height !== image.naturalHeight ||
                  reader.scrollWidth > reader.clientWidth + 1 ||
                  !document.querySelector("#legend span+span") ||
                  !image.src.endsWith(
                    "/" +
                      document.documentElement.lang +
                      "/" +
                      button.dataset.topic +
                      ".png",
                  )
                )
                  broken.push(button.dataset.topic);
              }
              return broken;
            });
            assert.deepEqual(
              broken,
              [],
              name + " help " + width + " " + lang + " " + broken,
            );
            if (width === 320 && lang === "fr") await shot("help320");
            await $("close").click();
          }
          const clipped = await page.evaluate(() => {
            const errors = [];
            for (const tab of document.querySelectorAll(
              "#studioTabs button:enabled",
            )) {
              tab.click();
              const active = document.querySelectorAll(
                ".commandsRow:not([hidden])",
              );
              if (
                active.length !== 1 ||
                active[0].id !== tab.getAttribute("aria-controls")
              )
                errors.push(tab.id);
              errors.push(
                ...[
                  ...document.querySelectorAll(
                    "nav button,nav input,header button,#locale",
                  ),
                ]
                  .filter((el) => {
                    if (!el.getClientRects().length) return false;
                    const bounds = el.getBoundingClientRect();
                    const parent = el
                      .closest("nav,header")
                      .getBoundingClientRect();
                    return (
                      (el.parentElement.id === "studioTabs" &&
                        (el.scrollWidth > el.clientWidth + 1 ||
                          el.scrollHeight > el.clientHeight + 1)) ||
                      bounds.top < parent.top - 1 ||
                      bounds.bottom > parent.bottom + 1
                    );
                  })
                  .map((el) => el.id || el.title),
              );
            }
            document.getElementById("paintTab").click();
            return errors;
          });
          assert.deepEqual(
            clipped,
            [],
            name + " controls " + width + " " + lang + " " + clipped,
          );
          const issues = await page.evaluate(() =>
            [
              ...document.querySelectorAll(
                "header,nav,#panel,#studio,#tools,#studioTabs,#tabs",
              ),
            ]
              .filter(
                (el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1,
              )
              .map((el) => [
                el.id || el.tagName,
                el.clientWidth,
                el.scrollWidth,
              ]),
          );
          assert.deepEqual(
            issues,
            [],
            name + " " + width + " " + lang + " " + JSON.stringify(issues),
          );
        }
        await $("locale").selectOption("fr");
        await $("prefsTab").click();
        assert.ok(await $("prefsPane").isVisible());
        await $("resetKeys").scrollIntoViewIfNeeded();
        assert.ok(await $("studio").evaluate((el) => el.scrollTop > 0));
        await shot("settings" + width);
        await $("paintTab").click();
        assert.ok(
          await $("brushTool").evaluate(
            (el) =>
              el.getBoundingClientRect().top >=
              el.closest("aside").getBoundingClientRect().top,
          ),
        );
        await shot("paint" + width);
        if (width <= 800) {
          await page.locator("#tabs label").nth(1).click();
          assert.ok(await $("main").isVisible());
          await page.locator("#tabs label").first().click();
          assert.ok(await $("spectrum").isVisible());
          await $("optionsTab").click();
          assert.ok(await $("brushTool").isVisible());
        }
      }
      assert.deepEqual(errors, []);
      console.log(name, "OK");
    } catch (e) {
      failures.push(name);
      console.error(name, String(e.stack).slice(0, 900));
    } finally {
      await browser?.close();
    }
  }
} finally {
  await server.close();
}
assert.deepEqual(failures, []);
