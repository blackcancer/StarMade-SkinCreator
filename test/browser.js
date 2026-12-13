import coverage from "istanbul-lib-coverage";
import { report } from "./report.js";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { preview } from "vite";
import assert from "node:assert/strict";
import { SkinDocument } from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
execFileSync("node", ["build.js", "--coverage"], { stdio: "inherit" });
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
  await click("new");
  await ready();
  await upload("essai.skinproj", saved);
  assert.equal(await page.inputValue("#name"), "Pilote bleu");
  const repacked = SkinDocument.fromBuffer(
    await read(await download("export")),
  );
  assert.equal(repacked.files.get("note.txt").toString(), "abc");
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
  await upload("full.skinproj", Buffer.from(JSON.stringify(full)));
  await upload("excess.png", png);
  await msg(/32/);
  await click("new");
  await ready();
  await page.evaluate(() => {
    for (let i = 0; i < 42; i++) {
      const name = document.querySelector("#name");
      name.value = "Test " + i;
      name.dispatchEvent(new Event("change"));
    }
  });
  const total = coverage.createCoverageMap(
    await page.evaluate(() => window.__coverage__),
  );
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes("webgl")) return null;
      return native.apply(this, [type, ...args]);
    };
  });
  await page.reload();
  await page.waitForSelector("body.ready");
  assert.equal(await page.inputValue("#name"), "Test 41");
  assert.ok(await page.isDisabled("#solid"));
  total.merge(await page.evaluate(() => window.__coverage__));
  await page.evaluate(() => localStorage.setItem("skin-v1", "!"));
  await page.addInitScript(
    () =>
      (Storage.prototype.setItem = () => {
        throw Error("quota");
      }),
  );
  await page.reload();
  await page.waitForSelector("body.ready");
  assert.equal(await state(), "!");
  await value("name", "Test quota");
  assert.match(await page.textContent("#status"), /plein/);
  total.merge(await page.evaluate(() => window.__coverage__));
  assert.deepEqual(errors, []);
  report(total.toJSON());
} finally {
  await browser.close();
  await server.close();
}
