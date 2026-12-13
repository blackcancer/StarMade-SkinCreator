import { projected } from "./projected.js";
import { darkness } from "./darkness.js";
import { backdrop } from "./backdrop.js";
import { inputs } from "./inputs.js";
import { accessibility } from "./accessibility.js";
import { assistance } from "./support.js";
import { variants } from "./variants.js";
import { sessions } from "./sessions.js";
import { shelves } from "./shelf.js";
import { savedScenes } from "./scenes.js";
import { stageTools } from "./stage.js";
import { cast } from "./cast.js";
import { shipTests } from "./ship.js";
import { items } from "./items.js";
import { seams } from "./seams.js";
import { layerTools } from "./layer-tools.js";
import { graphics } from "./graphics.js";
import { docking } from "./docking.js";
import { rulers } from "./rulers.js";
import { precision } from "./precision.js";
import { documents } from "./documents.js";
import { commands } from "./commands.js";
import { folders } from "./folders.js";
import { colors } from "./colors.js";
import { brushes } from "./brushes.js";
import { gestures } from "./gestures.js";
import { mapping } from "./mapping.js";
import { interiors } from "./interiors.js";
import { studio } from "./studio.js";
import { regions } from "./regions.js";
import { manual } from "./manual.js";
import { controls } from "./controls.js";
import { details } from "./details.js";
import { workspace } from "./workspace.js";
import { model } from "./model.js";
import { advanced } from "./advanced.js";
import { languages, messages } from "../src/strings.js";
import { topics } from "../src/guide.js";
import coverage from "istanbul-lib-coverage";
import { report } from "./report.js";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { preview } from "vite";
import assert from "node:assert/strict";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
for (const row of [
  ...messages.values(),
  ...topics.flatMap((t) => t.slice(1)),
]) {
  assert.equal(row.length, languages.length);
  assert.ok(row.every((text) => text.trim()));
}
execFileSync("node", ["build.js", "--coverage"], { stdio: "inherit" });
interiors();
const server = await preview({
  build: { outDir: ".tmp/site" },
  preview: { host: "127.0.0.1", port: 0 },
});
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: "fr-FR",
    acceptDownloads: true,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e));
  page.on("console", (m) => {
    if (m.type() !== "warning") console.log(m.text().slice(0, 240));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.url());
  });
  page.setDefaultTimeout(15000);
  await page.goto(server.resolvedUrls.local[0]);
  const click = (id) => page.click("#" + id);
  const shot = () => page.screenshot({ path: ".tmp/editor.png" });
  await page
    .waitForSelector("body.ready", { timeout: 15000 })
    .catch(async (e) => {
      await shot();
      throw e;
    });
  await shot();
  const state = () => page.evaluate(() => localStorage.getItem("skin-v1"));
  const initial = await state();
  await manual(page);
  console.log("manual OK");
  await page.selectOption("#locale", "de");
  assert.equal(await page.textContent("#head").then((s) => s.trim()), "Helm");
  assert.equal(await state(), initial);
  await page.selectOption("#locale", "fr");
  // Changing locale must not touch the project, even in the middle of a session.
  for (const [code, label] of Object.entries({
    en: "Helmet",
    es: "Casco",
    ru: "Шлем",
    ja: "ヘルメット",
    fr: "Casque",
  })) {
    await page.selectOption("#locale", code);
    assert.equal(await page.getAttribute("html", "lang"), code);
    assert.equal((await page.textContent("#head")).trim(), label);
    assert.equal(await state(), initial);
    await page.keyboard.press("F1");
    assert.ok(await page.isVisible("#guideDialog"));
    assert.equal(await page.locator("#topics button").count(), 69);
    await page.fill("#find", "UV");
    assert.match(await page.textContent("#heading"), /UV/);
    if (code === "fr") {
      await page.fill("#find", "");
      await page.screenshot({ path: ".tmp/guide.png" });
    }
    await page.fill("#find", "Ctrl+Z");
    assert.ok(await page.isVisible("#article"));
    await page.fill("#find", "wowthisdoesnotexist");
    assert.ok(await page.isVisible("#empty"));
    await page.fill("#find", ".smskin");
    await page.locator("#topics button:visible").last().click();
    assert.match(await page.textContent("#instructions"), /PNG/);
    await page.keyboard.press("Escape");
  }
  await page.selectOption("#locale", "en");
  assert.match(await page.textContent("#paintPane"), /Show unused pixels/);
  assert.match(await page.textContent("#maskTip"), /Pencil hides/);
  assert.match(await page.textContent("#layersPane"), /Drag rows/);
  await page.selectOption("#locale", "fr");
  await click("helpTab");
  await click("help");
  await page.fill("#find", "bibliothèque");
  assert.match(await page.textContent("#instructions"), /30 versions/);
  await page.fill("#find", "emissive");
  await click("try");
  assert.ok(await page.isVisible("#emit.on"));
  await click("diff");
  await page.dispatchEvent("body", "dragover");
  assert.ok(await page.isVisible("#drop"));
  await page.dispatchEvent("body", "dragleave");
  assert.ok(!(await page.isVisible("#drop")));
  await page.evaluate(() => {
    const dt = new DataTransfer();
    document.dispatchEvent(new DragEvent("drop", { dataTransfer: dt }));
    dt.items.add(new File(["x"], "bad.png"));
    document.dispatchEvent(new DragEvent("drop", { dataTransfer: dt }));
  });
  await page.waitForFunction(() => !document.body.inert);
  assert.match(await page.textContent("#message"), /impossible/);
  const box = await page.locator("#model").boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForFunction(() => !document.querySelector("#undo").disabled);
  assert.notEqual(await state(), initial);
  await click("undo");
  await page.waitForFunction(
    (s) => localStorage.getItem("skin-v1") === s,
    initial,
  );
  await click("redo");
  await click("flat");
  await page.locator("#atlas").click();
  const download = async (id) => {
    let p = page.waitForEvent("download");
    await click(id);
    return (await p).path();
  };
  await click("fileTab");
  const archive = await download("export");
  const skin = SkinDocument.fromBuffer(
    await (await import("node:fs/promises")).readFile(archive),
  );
  assert.equal(skin.files.size, 4);
  const read = async (path) =>
    (await import("node:fs/promises")).readFile(path);
  const ready = async () => page.waitForFunction(() => !document.body.inert);
  const upload = async (name, buffer) => {
    await page.setInputFiles("#file", {
      name,
      mimeType: "application/octet-stream",
      buffer,
    });
    await ready();
  };
  const msg = async (regex) =>
    assert.match(await page.textContent("#message"), regex);
  const value = async (id, v) =>
    page.locator("#" + id).evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event("input"));
      el.dispatchEvent(new Event("change"));
    }, v);
  await click("open");
  const custom = skin.withFile("note.txt", Buffer.from("abc"));
  await upload("Pilote.smskin", custom.toBuffer());
  assert.equal(await page.inputValue("#name"), "Pilote");
  await value("name", "Pilote bleu");
  const saved = await read(await download("save"));
  await click("fileTab");
  await click("new");
  await ready();
  await upload("essai.skinproj", saved);
  assert.equal(await page.inputValue("#name"), "Pilote bleu");
  const repacked = SkinDocument.fromBuffer(
    await read(await download("export")),
  );
  assert.equal(repacked.files.get("note.txt").toString(), "abc");
  const clean = SkinDocument.fromBuffer(await read(await download("game")));
  assert.equal(clean.files.size, 4);
  assert.equal(clean.files.has("note.txt"), false);
  await click("erase");
  await page.keyboard.down("Alt");
  await page.locator("#atlas").click();
  await page.keyboard.up("Alt");
  assert.ok(await page.isVisible("#erase.on"));
  await click("pen");
  await click("helpTab");
  await click("help");
  await click("close");
  await click("solid");
  await click("more");
  await click("less");
  await click("pose");
  await click("light");
  await click("pose");
  await click("light");
  await click("helmet");
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.click(box.x + 20, y);
  await page.mouse.move(x, y);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(x + 18, y + 12);
  await page.mouse.up({ button: "right" });
  await click("reset");
  await click("helmet");
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 4, y + 2);
  await page.mouse.move(box.x + 24, y);
  await page.mouse.move(x, y + 14);
  await page.mouse.up();
  await click("head");
  await page.mouse.click(x, y);
  assert.match(await page.textContent("#info"), /Corps/);
  await click("hand");
  await click("line");
  await page.locator("#model").click();
  await msg(/2D/);
  await click("uv");
  await page.waitForFunction(
    () => !document.getElementById("message").textContent,
  );
  await page.screenshot({ path: ".tmp/mixte.png" });
  await click("flat");
  await click("emit");
  await click("head");
  await click("diff");
  await click("main");
  const atlas = page.locator("#atlas");
  const pixel = () =>
    atlas.evaluate((c) => [
      ...c.getContext("2d").getImageData(128, 128, 1, 1).data,
    ]);
  const png = await read(await download("png"));
  await upload("layer.png", png);
  assert.equal(await page.locator("#layers>div").count(), 2);
  await click("rename");
  await page.fill("#layerName", "Épaulette");
  await page.press("#layerName", "Enter");
  assert.equal(JSON.parse(await state()).stacks[0].at(-1).label, "Épaulette");
  await click("undo");
  await ready();
  assert.equal(JSON.parse(await state()).stacks[0].at(-1).label, undefined);
  await click("redo");
  await ready();
  assert.equal(
    await page.locator("#layers span").first().textContent(),
    "Épaulette",
  );
  await click("rename");
  assert.equal(await page.inputValue("#layerName"), "Épaulette");
  await click("cancel");
  await click("rename");
  await page.fill("#layerName", "");
  await page.press("#layerName", "Enter");
  assert.equal(JSON.parse(await state()).stacks[0].at(-1).label, undefined);
  await click("duplicate");
  await click("down");
  await click("up");
  await click("delete");
  await page.locator("#layers span").last().click();
  await value("opacity", 51);
  await click("add");
  await click("eye1");
  await click("pen");
  await atlas.click();
  await msg(/masqué/);
  await click("eye1");
  await click("eye2");
  await page.locator("#palette button").first().click();
  await value("color", "#000000");
  await value("hex", "00FF00");
  await value("hex", "INVALID");
  assert.equal(await page.inputValue("#color"), "#00ff00");
  await click("hue");
  await click("spectrum");
  await value("hex", "#124578");
  await click("addColor");
  assert.equal(await page.locator("#palette button").count(), 19);
  await click("addColor");
  assert.equal(await page.locator("#palette button").count(), 18);
  await click("addColor");
  await value("size", "8");
  await value("alpha", "100");
  await value("hex", "#ee2200");
  await click("fill");
  await atlas.click();
  assert.deepEqual(await pixel(), [238, 34, 0, 255]);
  await atlas.click();
  await click("erase");
  await atlas.click();
  assert.notDeepEqual(await pixel(), [238, 34, 0, 255]);
  await click("sample");
  await atlas.click();
  assert.ok(await page.locator("#pen.on").count());
  await page.mouse.click(box.x + 10, y);
  const dragTool = async (id) => {
    await click(id);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.keyboard.press("r");
    await page.dispatchEvent("#paper", "pointerdown", { button: 0 });
    await page.mouse.move(x + 60, y + 40, { steps: 2 });
    await page.mouse.up();
  };
  await value("hex", "#1453ce");
  for (const id of ["pen", "line", "rect", "hand"]) await dragTool(id);
  for (let i = 0; i < 6; i++) await click("more");
  assert.equal(await page.isVisible("#pixels"), true);
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -100);
  await page.mouse.wheel(0, 100);
  await page.keyboard.press("r");
  await page.keyboard.press("e");
  await page.keyboard.press("Control+z");
  await ready();
  await page.keyboard.press("Control+y");
  await ready();
  await page.keyboard.press("Control+s");
  await click("fileTab");
  await click("new");
  await ready();
  const pristine = await state();
  const invalid = async (edit) => {
    const p = JSON.parse(pristine);
    edit(p);
    await upload("mal.skinproj", Buffer.from(JSON.stringify(p)));
    await msg(/invalide/);
    assert.equal(await state(), pristine);
  };
  await invalid((p) => (p.name = false));
  await invalid((p) => (p.stacks[0] = []));
  await invalid((p) => (p.stacks[0][0].opacity = 110));
  await upload("mal.png", Buffer.alloc(32));
  await msg(/PNG attendu/);
  await upload("bad.smskin", Buffer.from("invalid"));
  await msg(/impossible/);
  await page.evaluate(() => {
    const f = document.querySelector("#file"),
      dt = new DataTransfer();
    dt.items.add(new File([new Uint8Array(25 * 1024 * 1024)], "big.smskin"));
    f.files = dt.files;
    f.dispatchEvent(new Event("change"));
  });
  await ready();
  await msg(/volumineux/);
  const full = JSON.parse(pristine);
  full.stacks[0] = Array(32).fill(full.stacks[0][0]);
  full.stacks[1] = Array(32).fill(full.stacks[1][0]);
  await upload("full.skinproj", Buffer.from(JSON.stringify(full)));
  await click("toolsTab");
  await click("wardrobe");
  await click("applyUniform");
  await msg(/32/);
  await click("wardrobe");
  await click("selectTab");
  await click("marquee");
  await page.locator("#atlas").click();
  for (const id of ["duplicateArea", "makeEmission"]) {
    await click(id);
    await msg(/32/);
  }
  await click("deselect");
  await click("paintTab");
  await click("pen");
  await upload("excess.png", png);
  await msg(/32/);
  await click("fileTab");
  await click("new");
  await ready();
  await controls(page);
  console.log("controls OK");
  await details(page);
  console.log("details OK");
  await advanced(page);
  console.log("advanced OK");
  await page.evaluate(() => {
    const native = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = () => "bad";
    document.getElementById("validate").click();
    HTMLCanvasElement.prototype.toDataURL = native;
  });
  await msg(/Format invalide/);
  await model(page);
  console.log("model OK");
  await studio(page);
  console.log("studio OK");
  await precision(page);
  console.log("precision OK");
  await rulers(page);
  console.log("rulers OK");
  await docking(page);
  console.log("docking OK");
  await mapping(page);
  console.log("mapping OK");
  await stageTools(page);
  console.log("lighting and navigation OK");
  await shipTests(page);
  console.log("personal blueprint OK");
  await savedScenes(page);
  console.log("scenes OK");
  await cast(page);
  console.log("pose and video OK");
  await click("paintTab");
  await gestures(page);
  console.log("gestures OK");
  await graphics(page);
  await layerTools(page);
  await seams(page);
  await items(page);
  await brushes(page);
  console.log("brushes OK");
  await colors(page);
  console.log("colors OK");
  await folders(page);
  console.log("folders OK");
  await commands(page);
  console.log("commands OK");
  await documents(page);
  console.log("documents OK");
  await workspace(page);
  console.log("workspace OK");
  await regions(page);
  console.log("regions OK");
  assert.equal(
    await page.evaluate(async () =>
      (await import("/raster.js")).verifyRaster(),
    ),
    "raster checks passed",
  );
  await page.evaluate(() => {
    for (let i = 0; i < 42; i++) {
      const name = document.querySelector("#name");
      name.value = "Test " + i;
      name.dispatchEvent(new Event("change"));
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await click("studioToggle");
  await click("sceneTab");
  await page.locator("#tabs label").first().click();
  assert.ok(await page.isVisible("#spectrum"));
  await click("optionsTab");
  assert.ok(await page.isVisible("#scenePane"));
  await click("studioToggle");
  await page.setViewportSize({ width: 1440, height: 900 });
  await click("paintTab");
  await page.selectOption("#locale", "de");
  const total = coverage.createCoverageMap(
    await page.evaluate(() => window.__coverage__),
  );
  await page.evaluate(() => {
    localStorage.setItem(
      "skin-Brush",
      JSON.stringify([
        [
          "Legacy",
          {
            tool: "pen",
            bold: false,
            values: [
              "13",
              "100",
              "square",
              "90",
              "100",
              "0",
              "off",
              "guild",
              "",
              "serif",
              "grain",
              "25",
              "0",
              "6",
            ],
          },
        ],
      ]),
    );
  });
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes("webgl")) return null;
      return native.apply(this, [type, ...args]);
    };
  });
  await page.reload();
  await page.waitForSelector("body.ready");
  assert.ok(await page.isVisible('#palette button[title="#124578"]'));
  assert.equal(await page.inputValue("#name"), "Test 41");
  assert.ok(await page.isDisabled("#solid"));
  await click("helpTab");
  await click("support");
  assert.equal(
    JSON.parse(await page.textContent("#supportPreview")).mode,
    "2D",
  );
  await click("supportClose");
  assert.equal(await page.inputValue("#locale"), "de");
  await click("paintTab");
  await click("brushBank");
  const priorMatrix = await page.inputValue("#matrix");
  await click("loadBrush");
  assert.equal(await page.inputValue("#size"), "13");
  assert.equal(await page.inputValue("#matrix"), priorMatrix);
  await click("brushBank");
  await click("fileTab");
  await click("newTab");
  await ready();
  await click("compareTabs");
  assert.ok(await page.isHidden("#poseA"));
  assert.ok(await page.isVisible("#mapB"));
  await click("pairClose");
  await click("toolsTab");
  await click("wardrobe");
  const flatSheet = page.waitForEvent("download");
  await click("collectionSheet");
  assert.match((await flatSheet).suggestedFilename(), /collection.png/);
  await click("wardrobe");
  await click("prefsTab");
  await click("pin");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("Bibliothek"),
  );
  total.merge(await page.evaluate(() => window.__coverage__));
  await page.evaluate(() => localStorage.setItem("skin-v1", "!"));
  await page.addInitScript(() => {
    const read = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key) {
      if (key === "skin-Brush") return "corrupt";
      if (key === "skin-palette" || key === "skin-layout") return "broken";
      if (key === "starmade-skincreator.locale") throw Error("blocked");
      return read.call(this, key);
    };
    Object.defineProperty(navigator, "language", { value: "it-IT" });
  });
  await page.addInitScript(
    () =>
      (Storage.prototype.setItem = () => {
        throw Error("quota");
      }),
  );
  await page.reload();
  await page.waitForSelector("body.ready");
  assert.equal(await state(), "!");
  assert.equal(await page.inputValue("#locale"), "en");
  await page.selectOption("#locale", "fr");
  await value("hex", "#ac12da");
  await click("addColor");
  await msg(/Palette/);
  await page.evaluate(() => {
    document.querySelector("#brushName").value = "Test";
    document.querySelector("#saveBrush").click();
  });
  await msg(/indisponible/);
  await value("name", "Test quota");
  assert.match(await page.textContent("#status"), /plein/);
  await click("prefsTab");
  await click("swap");
  await msg(/indisponible/);
  await page.evaluate(() => {
    indexedDB.open = () => {
      const req = {};
      setTimeout(() => req.onerror(), 0);
      return req;
    };
  });
  await click("pin");
  await page.waitForTimeout(100);
  await msg(/indisponible/);
  await click("versions");
  await page.waitForSelector("#shelf", { state: "hidden" });
  await msg(/indisponible/);
  await click("fileTab");
  await click("home");
  await page.waitForFunction(() =>
    document.querySelector("#message").textContent.includes("indisponible"),
  );
  await msg(/indisponible/);
  await click("homeClose");
  total.merge(await page.evaluate(() => window.__coverage__));
  assert.deepEqual(errors, []);
  await page.close();
  for (const suite of [
    shelves,
    variants,
    inputs,
    accessibility,
    assistance,
    projected,
    backdrop,
    darkness,
  ]) {
    const fresh = await browser.newPage({
      hasTouch: suite === inputs,
      locale: "fr",
      viewport: { width: 1440, height: 900 },
    });
    fresh.on("pageerror", (error) => errors.push(error));
    try {
      await fresh.goto(server.resolvedUrls.local[0]);
      await fresh.waitForSelector("body.ready");
      await suite(fresh);
      total.merge(await fresh.evaluate(() => window.__coverage__));
      console.log(suite.name, "OK");
    } finally {
      await fresh.close();
    }
  }
  await sessions(browser, server.resolvedUrls.local[0], total);
  console.log("sessions OK");
  assert.deepEqual(errors, []);
  report(total.toJSON());
} finally {
  await browser.close();
  await server.close();
}
