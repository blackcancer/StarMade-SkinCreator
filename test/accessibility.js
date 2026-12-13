import assert from "node:assert/strict";
import { languages } from "../src/strings.js";
export async function accessibility(page) {
  const $ = (id) => page.locator("#" + id);
  const keys = page.keyboard;
  for (const lang of languages) {
    await $("locale").selectOption(lang);
    const failures = await page.evaluate(() => {
      const unlabeled = [];
      for (const dialog of document.querySelectorAll("dialog")) {
        const source = document.getElementById(
          dialog.getAttribute("aria-labelledby"),
        );
        if (
          !dialog.getAttribute("aria-label")?.trim() &&
          !source?.textContent.trim()
        )
          unlabeled.push(dialog.id);
      }
      return unlabeled;
    });
    assert.deepEqual(failures, [], lang + " dialogs: " + failures.join(", "));
  }
  await $("locale").selectOption("fr");
  const contrast = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    const luminance = (name) => {
      const rgb = style
        .getPropertyValue("--" + name)
        .trim()
        .slice(1)
        .match(/../g)
        .map((hex) => parseInt(hex, 16) / 255);
      return rgb
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
        .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    };
    return ["text", "muted", "blue"].flatMap((fg) =>
      ["base", "panel", "raised", "active"].map((bg) => [
        fg,
        bg,
        (luminance(fg) + 0.05) / (luminance(bg) + 0.05),
      ]),
    );
  });
  for (const [text, background, ratio] of contrast)
    assert.ok(ratio >= 4.5, text + " on " + background + " ratio " + ratio);
  await $("fileTab").focus();
  await keys.press("ArrowRight");
  assert.ok(await $("editTab").evaluate((el) => el === document.activeElement));
  await keys.press("ArrowLeft");
  await $("home").focus();
  await keys.press("Enter");
  await $("homeDialog").waitFor();
  for (const key of ["Tab", "Shift+Tab", "Tab"]) {
    await keys.press(key);
    assert.ok(
      await $("homeDialog").evaluate((el) =>
        el.contains(document.activeElement),
      ),
    );
  }
  await keys.press("Escape");
  await $("homeDialog").waitFor({ state: "hidden" });
  assert.ok(await $("home").evaluate((el) => el === document.activeElement));
  await keys.press("F1");
  await $("guideDialog").waitFor();
  await keys.press("Escape");
  await $("guideDialog").waitFor({ state: "hidden" });
  assert.ok(await $("home").evaluate((el) => el === document.activeElement));
  await $("paintTab").click();
}
