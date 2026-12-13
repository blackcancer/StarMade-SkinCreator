import assert from "node:assert/strict";
import { languages } from "../src/strings.js";
import { screens } from "../src/screens.js";
import { instructions } from "../src/reference.js";
import { existsSync } from "node:fs";
export async function manual(page) {
  const $ = (id) => page.locator("#" + id);
  const keys = page.keyboard;
  const unchanged = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const initial = await unchanged();
  for (const [section, controls, ...translations] of instructions) {
    assert.equal(translations.length, 6, controls);
    assert.ok(
      translations.every((s) => s.trim()),
      controls,
    );
    assert.ok(screens.fr[section], section);
  }
  for (const lang of languages) {
    await $("locale").selectOption(lang);
    await $("locale").focus();
    await $("polyline").focus();
    await $("manualTip").waitFor();
    assert.equal(
      await $("polyline").getAttribute("aria-describedby"),
      "manualTip",
    );
    await keys.press("F1");
    assert.ok(await $("manualTip").isHidden());
    assert.equal(
      await page
        .locator("#topics [aria-current=true]")
        .getAttribute("data-topic"),
      "polyline",
    );
    const titles = await page
      .locator("#topics button")
      .evaluateAll((els) => els.map((el) => el.dataset.topic));
    assert.equal(titles.length, 69);
    assert.deepEqual(titles.sort(), Object.keys(screens[lang]).sort());
    for (const key of titles) {
      const { labels, marks, width, height } = screens[lang][key];
      assert.ok(existsSync("public/manual/" + lang + "/" + key + ".png"));
      assert.equal(labels.length, 2);
      assert.equal(marks.length, 2);
      for (const [x, y, w, h] of marks)
        assert.ok(
          x >= 0 &&
            y >= 0 &&
            x + w <= width + 1 &&
            y + h <= height + 1 &&
            w * h > 0,
          key,
        );
    }
    assert.ok((await page.locator("#references button").count()) >= 100);
    assert.ok(
      (await page.locator("#references button").allTextContents()).every((x) =>
        x.trim(),
      ),
    );
    await $("nextTopic").click();
    await $("prevTopic").click();
    await $("manualImage").click();
    await $("manualZoom").waitFor();
    await keys.press("Escape");
    await $("close").click();
  }
  await $("locale").selectOption("fr");
  await $("undo").hover();
  await $("manualTip").waitFor();
  assert.match(await $("manualTip").textContent(), /Ctrl\+Z/);
  await keys.press("Escape");
  assert.ok(await $("manualTip").isHidden());
  await $("hex").evaluate((el) =>
    el.setAttribute("aria-describedby", "status"),
  );
  await $("hex").focus();
  await $("manualTip").waitFor();
  assert.equal(
    await $("hex").getAttribute("aria-describedby"),
    "status manualTip",
  );
  await $("hex").blur();
  assert.equal(await $("hex").getAttribute("aria-describedby"), "status");
  await $("hex").evaluate((el) => el.removeAttribute("aria-describedby"));
  await page.locator('[data-command="ellipse"]').hover();
  await $("manualTip").waitFor();
  await keys.press("F1");
  assert.equal(
    await page
      .locator("#topics [aria-current=true]")
      .getAttribute("data-topic"),
    "ellipse",
  );
  await $("find").fill("accélération graphique");
  assert.match(await $("heading").textContent(), /Dépannage/);
  await $("find").fill("tisse metal");
  assert.match(await $("instructions").textContent(), /Métal brossé/);
  await $("find").fill("polyligne");
  await page.locator("#references button:visible").first().click();
  assert.ok(await $("manualContext").isVisible());
  await $("manualImage").click();
  await $("zoomClose").click();
  await $("close").click();
  await $("helpTab").click();
  await $("referenceHelp").click();
  assert.equal(
    await page.locator("#references [aria-current=true]").count(),
    1,
  );
  await $("close").click();
  await $("keyHelp").click();
  await $("try").click();
  assert.ok(await page.locator("#key-pen:focus").count());
  await $("paintTab").click();
  await page.locator('[data-tool="noise"]').click();
  await page.evaluate(() => document.activeElement.blur());
  await keys.press("F1");
  assert.match(await $("heading").textContent(), /Matières/);
  await $("close").click();
  await $("pen").click();
  await page.evaluate(() => document.activeElement.blur());
  await keys.press("F1");
  assert.match(await $("heading").textContent(), /Peinture/);
  await $("close").click();
  await page.locator(".fold").first().focus();
  await keys.press("F1");
  await $("close").click();
  for (const id of [
    "tutorial",
    "support",
    "newTab",
    "wardrobe",
    "library",
    "storagePanel",
    "installOffline",
    "interiors",
    "sceneBank",
    "lightSettings",
    "explore",
    "rig",
    "motion",
    "cockpit",
    "hangar",
    "corridor",
    "engine",
    "space",
    "alert",
    "matrix",
    "addStop",
    "placeItem",
    "tipEditor",
    "showSeams",
    "organize",
    "effects",
    "isanth",
    "outpost",
    "cameraSlot",
    "snapOptions",
    "magnifier",
    "lockCamera",
    "separation",
    "layouts",
    "addCorrection",
  ]) {
    await keys.press("F1");
    await page.locator('#topics [data-topic="' + id + '"]').click();
    await $("try").click();
    if (id === "tutorial") {
      assert.ok(await $("routes").isVisible());
      await $("close").click();
    } else if (id === "support") {
      assert.ok(await $("supportDialog").isVisible());
      await $("supportClose").click();
    } else if (id === "wardrobe") {
      assert.ok(await $("propagate").isVisible());
      await $("wardrobe").click();
    } else if (id === "library") {
      await $("shelfClose").click();
    } else if (id === "storagePanel") {
      await $("storageClose").click();
    } else if (["newTab", "installOffline"].includes(id))
      assert.ok(await page.locator("#" + id + ":focus").count());
    else if (
      ["interiors", "sceneBank", "lightSettings", "rig", "motion"].includes(id)
    ) {
      assert.ok(await $(id).evaluate((el) => el.parentElement.open));
      await $(id).click();
    } else if (id === "explore") {
      assert.ok(await $("tour").isVisible());
      await $("tourClose").click();
    } else if (["matrix", "addStop", "placeItem"].includes(id)) {
      assert.ok(await $(id).isVisible());
      assert.equal(
        await $("brushTool").inputValue(),
        { matrix: "dither", addStop: "linear", placeItem: "pattern" }[id],
      );
      await $("pen").click();
    } else if (id === "tipEditor") {
      assert.ok(await $("tipDialog").isVisible());
      await $("cancelTip").click();
    } else if (["showSeams", "organize", "effects"].includes(id)) {
      assert.ok(
        await $(
          {
            showSeams: "fixSeams",
            organize: "filterType",
            effects: "fx-shadow",
          }[id],
        ).isVisible(),
      );
      await $(id).click();
    } else if (id === "snapOptions") {
      assert.ok(await $("snapGrid").isVisible());
      await $("snapOptions").click();
    } else if (id === "layouts") {
      assert.ok(await $("uiScale").isVisible());
      await $("layouts").click();
    } else if (
      ["addCorrection", "separation", "magnifier", "lockCamera"].includes(id)
    )
      assert.ok(await page.locator("#" + id + ":focus").count());
    else if (id === "cameraSlot")
      assert.ok(await page.locator("#cameraSlot:focus").count());
    else assert.equal(await $("lighting").inputValue(), id);
  }
  await $("sceneTab").click();
  await $("lighting").selectOption("studio");
  await $("paintTab").click();
  assert.equal(await unchanged(), initial);
}
