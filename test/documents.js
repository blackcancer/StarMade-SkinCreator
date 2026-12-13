import assert from "node:assert/strict";
import { unzipSync } from "fflate";
import { readFile } from "node:fs/promises";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
export async function documents(page) {
  const $ = (id) => page.locator("#" + id),
    click = (id) => $(id).click(),
    ready = () => page.waitForFunction(() => !document.body.inert);
  const saved = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const tabs = () => page.locator("#documentTabs button");
  await click("fileTab");
  await click("new");
  await ready();
  await $("name").fill("Orion");
  await $("name").blur();
  await click("home");
  await click("createTemplate");
  await ready();
  assert.equal(await tabs().count(), 2);
  await $("name").fill("Far/A");
  await $("name").blur();
  await click("home");
  await $("template").selectOption("clear");
  await click("createTemplate");
  await ready();
  assert.equal(await tabs().count(), 3);
  await click("home");
  await $("template").selectOption("ice");
  await click("createTemplate");
  await ready();
  assert.equal(await tabs().count(), 4);
  await tabs().first().click();
  assert.equal(await $("name").inputValue(), "Orion");
  const [zip] = await Promise.all([
    page.waitForEvent("download"),
    click("exportAll"),
  ]);
  assert.ok(zip);
  const files = unzipSync(await readFile(await zip.path()));
  assert.equal(Object.keys(files).length, 4);
  for (const [name, data] of Object.entries(files)) {
    assert.ok(!name.includes("/"));
    assert.equal(SkinDocument.fromBuffer(Buffer.from(data)).files.size, 4);
  }
  await click("flat");
  await click("compareTabs");
  await $("compareProject").selectOption("2");
  assert.notEqual(
    await $("mapA").getAttribute("src"),
    await $("mapB").getAttribute("src"),
  );
  assert.notEqual(
    await $("poseA").getAttribute("src"),
    await $("poseB").getAttribute("src"),
  );
  await click("pairClose");
  await click("toolsTab");
  await click("auditSkin");
  assert.equal(await page.locator("#auditRows tr").count(), 2);
  await click("auditClose");
  await click("fileTab");
  await tabs().nth(2).click();
  await click("paintTab");
  await click("emit");
  await click("pen");
  await $("hex").fill("#ff5820");
  await $("hex").blur();
  await $("atlas").click();
  await click("toolsTab");
  await click("auditSkin");
  assert.ok(
    +(await page.locator("#auditRows tr:first-child td").nth(2).textContent()) >
      0,
  );
  assert.ok(
    +(await page.locator("#auditRows tr:first-child td").last().textContent()) >
      0,
  );
  await click("auditClose");
  await tabs().first().click();
  await click("selectTab");
  await click("areaAll");
  await click("partsLibrary");
  await $("partName").fill("Visor");
  await click("savePart");
  await click("loadPart");
  await page.waitForFunction(
    () => document.querySelectorAll("#layers>div").length === 2,
  );
  await click("deselect");
  await click("savePart");
  const original = JSON.parse(await saved());
  const full = {
    ...original,
    stacks: [
      Array(32).fill(original.stacks[0][0]),
      ...original.stacks.slice(1),
    ],
  };
  const upload = async (o) => {
    await $("file").setInputFiles({
      name: "parts.skinproj",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(o)),
    });
    await ready();
  };
  await upload(full);
  await click("loadPart");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("32"),
  );
  assert.equal(await page.locator("#layers>div").count(), 32);
  await upload(original);
  await click("removePart");
  await click("partsLibrary");
  await click("fileTab");
  await page.evaluate(() => {
    window.showSaveFilePicker = async () => ({
      createWritable: async () => ({
        write: async (data) => (window.written = data),
        close: async () => (window.closedFile = true),
      }),
    });
  });
  await click("directSave");
  await page.waitForFunction(() => window.closedFile);
  assert.equal(await page.evaluate(() => window.written), await saved());
  await click("directSave");
  await click("newTab");
  await ready();
  await page.evaluate(() => {
    window.showSaveFilePicker = async () => {
      throw new DOMException("cancel", "AbortError");
    };
  });
  await click("directSave");
  await page.evaluate(() => {
    window.showSaveFilePicker = async () => {
      throw Error("disk");
    };
  });
  await click("directSave");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("indisponible"),
  );
  await page.evaluate(() => {
    window.showSaveFilePicker = undefined;
  });
  const [fallback] = await Promise.all([
    page.waitForEvent("download"),
    click("directSave"),
  ]);
  assert.match(fallback.suggestedFilename(), /\.skinproj$/);
  const old = await saved();
  const changed = JSON.stringify({ ...JSON.parse(old), name: "Elsewhere" });
  await page.evaluate(
    (value) =>
      window.dispatchEvent(
        new StorageEvent("storage", { key: "skin-v1", newValue: value }),
      ),
    changed,
  );
  await $("name").fill("Local");
  await $("name").blur();
  assert.equal(await saved(), old);
  await click("keepBoth");
  await ready();
  assert.equal(await $("name").inputValue(), "Elsewhere");
  await page.evaluate(
    (value) =>
      window.dispatchEvent(
        new StorageEvent("storage", { key: "skin-v1", newValue: value }),
      ),
    old,
  );
  await page.evaluate(() =>
    window.dispatchEvent(
      new StorageEvent("storage", { key: "skin-v1", newValue: "!" }),
    ),
  );
  await click("keepBoth");
  await ready();
  assert.ok(await $("conflict").isVisible());
  await click("keepMine");
  await page.evaluate(() =>
    window.dispatchEvent(new StorageEvent("storage", { key: "other" })),
  );
  assert.ok(await $("conflict").isHidden());
  const popup = page.waitForEvent("popup");
  await page.evaluate(() => {
    window.open("about:blank");
  });
  const sibling = await popup;
  await sibling.evaluate(
    (value) => localStorage.setItem("skin-v1", value),
    old,
  );
  await $("conflict").waitFor();
  await sibling.close();
  await click("keepMine");
  assert.equal(JSON.parse(await saved()).name, "Elsewhere");
  await click("home");
  await page.waitForSelector("#recentProjects button");
  await page.locator("#recentProjects button").first().click();
  await page.waitForFunction(
    () => document.querySelectorAll("#documentTabs button").length === 7,
  );
  await click("home");
  await click("homeClose");
  await click("home");
  await page.waitForSelector("#recentProjects button");
  await click("homeRecovery");
  await click("shelfClose");
  while ((await tabs().count()) > 1) {
    await click("closeTab");
    await click("confirmClose");
  }
  assert.ok(await $("closeTab").isDisabled());
  await click("paintTab");
}
