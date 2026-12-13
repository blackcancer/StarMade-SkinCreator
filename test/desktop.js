import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import {
  SkinDocument,
  SKIN_TEXTURE_FILES,
} from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";

const roles = Object.keys(SKIN_TEXTURE_FILES);
const hash = (data) => createHash("sha256").update(data).digest("hex");
// The unversioned shape is the one written by src/project.js in 62a9de3.
function legacy() {
  const stacks = [256, 256, 128, 128].map((size, i) => {
    const image = new PNG({ width: size, height: size });
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const n = (y * size + x) * 4;
        if (x < 8 && y < 12) continue;
        image.data.set([30 + i * 35, 40 + (x % 32), 90 + (y % 80), 255], n);
      }
    const canvas =
      "data:image/png;base64," + PNG.sync.write(image).toString("base64");
    return [{ visible: true, opacity: 100, canvas }];
  });
  stacks[0].unshift({ ...stacks[1][0], visible: false, opacity: 35 });
  return { name: "Pilote 0.1", archive: "", stacks };
}
const original = legacy();
const fromUrl = (url) =>
  PNG.sync.read(Buffer.from(url.split(",")[1], "base64"));
const expected = original.stacks.map((stack) => fromUrl(stack.at(-1).canvas));
// Hide the right half of the emission map without altering the source pixels.
async function maskedEmission(edited, upload, download) {
  const copy = structuredClone(edited);
  copy.name = "Masque";
  const mask = new PNG({ width: 256, height: 256 });
  for (let y = 0; y < 256; y++)
    mask.data.fill(255, y * 256 * 4, (y * 256 + 128) * 4);
  const layer = copy.stacks[1][0];
  layer.mask =
    "data:image/png;base64," + PNG.sync.write(mask).toString("base64");
  await upload("mask.skinproj", Buffer.from(JSON.stringify(copy)));
  const saved = JSON.parse(await download("save"));
  assert.equal(saved.name, copy.name);
  const restored = saved.stacks[1][0];
  assert.ok(fromUrl(restored.canvas).data.equals(expected[1].data));
  assert.ok(fromUrl(restored.mask).data.equals(mask.data));
  const result = SkinDocument.fromBuffer(await download("game"));
  const pixels = PNG.sync.read(result.texture("mainEmission")).data;
  const target = Buffer.from(expected[1].data);
  for (let y = 0; y < 256; y++)
    target.fill(0, (y * 256 + 128) * 4, (y + 1) * 256 * 4);
  assert.ok(pixels.equals(target), "emission mask");
  return hash(pixels);
}

const results = [];
const args = ["--enable-unsafe-swiftshader"];
const targets = {
  chrome: [
    chromium,
    process.env.CHROME_BIN
      ? { executablePath: process.env.CHROME_BIN, args }
      : { channel: "chrome", args },
    /Google Chrome/,
  ],
  edge: [
    chromium,
    process.env.EDGE_BIN
      ? { executablePath: process.env.EDGE_BIN, args }
      : { channel: "msedge", args },
    /Microsoft Edge/,
  ],
  firefox: [firefox, {}, /Firefox/],
  webkit: [webkit, { executablePath: webkit.executablePath() }, /AppleWebKit/],
};

async function run(name) {
  const [engine, options, brand] = targets[name];
  const dir = await mkdtemp(resolve(".tmp", "desktop-" + name + "-"));
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  const url = server.resolvedUrls.local[0];
  const errors = [];
  let context,
    stopped = false;
  async function launch() {
    context = await engine.launchPersistentContext(dir, {
      ...options,
      headless: engine === webkit,
      locale: "fr-FR",
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
    });
    const page = context.pages()[0] || (await context.newPage());
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(url);
    await page.waitForSelector("body.ready");
    await page.waitForFunction(() => !document.body.inert);
    assert.ok(await page.isEnabled("#solid"));
    return page;
  }
  try {
    let page = await launch();
    const version = await page.textContent(".version");
    const agent = await page.evaluate(() => navigator.userAgent);
    const identity =
      engine === firefox || engine === webkit
        ? agent
        : await page.evaluate(async () =>
            (
              await navigator.userAgentData.getHighEntropyValues([
                "fullVersionList",
              ])
            ).fullVersionList
              .map((item) => item.brand + " " + item.version)
              .join(", "),
          );
    assert.match(identity, brand);
    assert.equal(
      version,
      "v" + JSON.parse(await readFile("package.json", "utf8")).version,
    );
    console.log(name, identity, version);
    const click = (id) => page.click("#" + id);
    const project = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem("skin-v1")));
    const ready = () => page.waitForFunction(() => !document.body.inert);
    const saved = () =>
      page.waitForFunction(
        () => document.querySelector("#sessionState").dataset.state === "saved",
      );
    const upload = async (filename, buffer) => {
      await page.setInputFiles("#file", {
        name: filename,
        mimeType: "application/octet-stream",
        buffer,
      });
      await ready();
    };
    const download = async (id) => {
      await click("fileTab");
      const file = page.waitForEvent("download");
      await click(id);
      return readFile(await (await file).path());
    };
    const runs = {};
    for (const mode of ["online", "offline"]) {
      await upload("legacy.skinproj", Buffer.from(JSON.stringify(original)));
      await saved();
      const migrated = await project();
      assert.equal(migrated.name, original.name);
      assert.equal(migrated.version, 2);
      assert.equal(migrated.stacks[0].length, 2);
      assert.equal(migrated.stacks[0][0].opacity, 35);
      assert.equal(migrated.stacks[0][0].visible, false);
      for (const [i, stack] of migrated.stacks.entries())
        assert.ok(
          fromUrl(stack.at(-1).canvas).data.equals(expected[i].data),
          roles[i],
        );
      if (mode === "offline") {
        await click("toolsTab");
        await click("installOffline");
        await page.waitForFunction(
          () => navigator.serviceWorker.controller,
          null,
          {
            timeout: 120000,
          },
        );
        await context.close();
        context = null;
        await server.close();
        stopped = true;
        await assert.rejects(
          fetch(url),
          (e) => e.cause?.code === "ECONNREFUSED",
        );
        console.log(name, "origin stopped");
        page = await launch();
        assert.equal(await page.textContent(".version"), version);
        assert.ok(
          await page.evaluate(() => !!navigator.serviceWorker.controller),
        );
      }
      assert.deepEqual(await project(), migrated);
      await click("solid");
      await click("reset");
      await click("paintTab");
      await click("pen");
      await click("model");
      const painted = await project();
      assert.ok(
        !fromUrl(painted.stacks[0][1].canvas).data.equals(expected[0].data),
        "3D paint",
      );
      await click("undo");
      await ready();
      assert.deepEqual(await project(), migrated);
      await click("redo");
      await ready();
      assert.deepEqual(await project(), painted);
      await click("flat");
      await click("reset");
      const atlas = page.locator("#atlas");
      const box = await atlas.boundingBox();
      await atlas.evaluate((el) =>
        el.addEventListener(
          "pointerdown",
          (e) => {
            el.dataset.testPoint = JSON.stringify([e.clientX, e.clientY]);
          },
          { once: true },
        ),
      );
      await click("atlas");
      const point = JSON.parse(await atlas.getAttribute("data-test-point"));
      const edited = await project();
      assert.ok(
        !fromUrl(edited.stacks[0][1].canvas).data.equals(
          fromUrl(painted.stacks[0][1].canvas).data,
        ),
        "2D paint",
      );
      // A centered DOM click can be rounded by the browser at a texel boundary.
      // Check the 4x4 footprint against the event and repeat at integer coordinates.
      const brush = (x, y) => {
        const image = Buffer.from(fromUrl(painted.stacks[0][1].canvas).data);
        const u = Math.floor(((x - box.x) * 256) / box.width);
        const v = Math.floor(((y - box.y) * 256) / box.height);
        for (let j = v - 2; j < v + 2; j++)
          for (let i = u - 2; i < u + 2; i++)
            image.writeUInt32BE(0x329dffff, 4 * (j * 256 + i));
        return image;
      };
      assert.ok(
        fromUrl(edited.stacks[0][1].canvas).data.equals(brush(...point)),
        "atlas event footprint",
      );
      await click("undo");
      await ready();
      assert.deepEqual(await project(), painted);
      const integerPoint = [
        Math.round(box.x + box.width / 2),
        Math.round(box.y + box.height / 2),
      ];
      await page.mouse.click(...integerPoint);
      const aligned = fromUrl((await project()).stacks[0][1].canvas).data;
      assert.ok(
        aligned.equals(brush(...integerPoint)),
        "integer click footprint",
      );
      // Restore the original edit for the file and reload checks.
      await click("undo");
      await ready();
      await click("atlas");
      assert.deepEqual(await project(), edited);
      await saved();
      await page.reload();
      await page.waitForSelector("body.ready");
      await ready();
      assert.deepEqual(await project(), edited);
      await click("paintTab");
      await page.hover("#ellipse");
      await page.waitForSelector("#manualTip");
      await page.keyboard.press("F1");
      await page.locator("#illustration").evaluate((el) => el.decode());
      assert.match(await page.textContent("#heading"), /géométriques/);
      await click("close");
      const file = await download("save");
      assert.deepEqual(JSON.parse(file), edited);
      await click("new");
      await ready();
      assert.notEqual((await project()).name, original.name);
      await upload("reopen.skinproj", file);
      assert.deepEqual(await project(), edited);
      const exported = await download("game");
      const skin = SkinDocument.fromBuffer(exported);
      assert.equal(skin.files.size, 4);
      const pixels = {};
      for (const [i, role] of roles.entries()) {
        const data = PNG.sync.read(skin.texture(role));
        assert.equal(data.width, expected[i].width);
        assert.equal(data.height, expected[i].height);
        const source = fromUrl(edited.stacks[i].at(-1).canvas);
        assert.ok(data.data.equals(source.data), role);
        assert.equal(data.data.equals(expected[i].data), i !== 0);
        assert.equal(data.data[3], 0);
        pixels[role] = hash(data.data);
      }
      await upload("pilote.smskin", exported);
      assert.equal((await project()).name, "pilote");
      const roundtrip = SkinDocument.fromBuffer(await download("game"));
      for (const role of roles)
        assert.equal(
          hash(PNG.sync.read(roundtrip.texture(role)).data),
          pixels[role],
        );
      const masked = await maskedEmission(edited, upload, download);
      assert.deepEqual(errors, []);
      runs[mode] = {
        pixels,
        masked,
        point,
        integerPoint,
        aligned: hash(aligned),
      };
      console.log(
        name,
        mode,
        "migration, edits, reload, guide, export and mask OK",
      );
    }
    assert.deepEqual(runs.online, runs.offline);
    results.push({
      name,
      identity,
      platform: process.platform,
      app: hash(await readFile("dist/app.js")),
      version,
      runs,
    });
  } finally {
    await context?.close();
    if (!stopped) await server.close();
    await rm(dir, { recursive: true, force: true });
  }
}
const names = process.argv.slice(2);
for (const name of names.length ? names : Object.keys(targets)) await run(name);
await writeFile(
  ".tmp/desktop-" + results.map((r) => r.name).join("-") + ".json",
  JSON.stringify(results, null, 2) + "\n",
);
