import { checkMarkers } from "./check-markers.js";
import { execFileSync } from "node:child_process";
import { build } from "esbuild";
import { preview } from "vite";
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { PNG } from "pngjs";
import {
  SkinDocument,
  SKIN_TEXTURE_FILES,
} from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
const live = process.argv.includes("--live");
const output = live ? ".tmp/validation/live/" : ".tmp/validation/";
await mkdir(output, { recursive: true });
const { outputFiles } = await build({
  entryPoints: ["test/witness.js"],
  write: false,
  bundle: true,
  format: "iife",
  globalName: "calibration",
  preserveSymlinks: true,
  alias: {
    "three/addons": "./node_modules/three/examples/jsm",
    three: "./node_modules/three",
  },
});
const server = live
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 0 } });
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader", "--no-proxy-server"],
});
try {
  const page = await browser.newPage({
    locale: "fr",
    viewport: { width: 1584, height: 926 },
  });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("requestfailed", (r) => console.warn(r.url(), r.failure()));
  const response = await page.goto(
    live ? "https://initsysrev.net:8007/" : server.resolvedUrls.local[0],
  );
  assert.equal(response.status(), 200);
  await page
    .waitForSelector("body.ready", { timeout: 180000 })
    .catch((error) => {
      console.error(errors);
      throw error;
    });
  console.log("Editor ready", page.url());
  await page.evaluate(outputFiles[0].text);
  const project = await page.evaluate(() => window.calibration.witness());
  await page.setInputFiles("#file", {
    name: "Signal-12.skinproj",
    mimeType: "application/octet-stream",
    buffer: Buffer.from(project),
  });
  await page.waitForFunction(
    () =>
      !document.body.inert &&
      document.querySelector("#name").value === "Signal-12",
  );
  await page.click("#fileTab");
  for (const [id, extension] of [
    ["save", "skinproj"],
    ["game", "smskin"],
  ]) {
    const pending = page.waitForEvent("download");
    await page.click("#" + id);
    await (await pending).saveAs(output + "Signal-12." + extension);
  }
  const doc = SkinDocument.fromBuffer(
    await readFile(output + "Signal-12.smskin"),
  );
  assert.equal(doc.files.size, 4);
  const { stacks } = JSON.parse(project);
  const example = SkinDocument.fromBuffer(
    await readFile("examples/Signal-12.smskin"),
  );
  const editable = JSON.parse(
    await readFile("examples/Signal-12.skinproj", "utf8"),
  );
  for (const [i, key] of Object.keys(SKIN_TEXTURE_FILES).entries()) {
    const data = PNG.sync.read(doc.texture(key));
    assert.deepEqual(PNG.sync.read(example.texture(key)).data, data.data);
    assert.deepEqual(
      PNG.sync.read(
        Buffer.from(editable.stacks[i][0].canvas.split(",")[1], "base64"),
      ).data,
      data.data,
    );
    assert.equal(data.width, i < 2 ? 256 : 128);
    assert.equal(data.height, data.width);
    assert.ok(
      data.data.equals(
        PNG.sync.read(Buffer.from(stacks[i][0].canvas.split(",")[1], "base64"))
          .data,
      ),
      key,
    );
  }
  await page.setInputFiles("#file", output + "Signal-12.smskin");
  await page.waitForFunction(
    () =>
      !document.body.inert &&
      !!JSON.parse(localStorage.getItem("skin-v1")).archive,
  );
  await page.click("#solid");
  await page.click("#sceneTab");
  if (!(await page.locator("#helmet.on").count())) await page.click("#helmet");
  for (const [view, id] of [
    ["front", "face0"],
    ["back", "face1"],
    ["bare", "helmet"],
  ]) {
    await page.click("#" + id);
    await page.mouse.move(0, 0);
    const capture = await page
      .locator("#model")
      .screenshot({ path: output + "signal-" + view + ".png" });
    checkMarkers(capture, view);
    console.log(view, "markers OK");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server?.close();
}

const input = output + "Signal-12.smskin";
const result = output + "Signal-12-native.smskin";
execFileSync("bash", ["test/game.sh", input, result], { stdio: "inherit" });
const source = SkinDocument.fromBuffer(await readFile(input));
const native = SkinDocument.fromBuffer(await readFile(result));
assert.equal(native.files.size, 4);
for (const key of Object.keys(SKIN_TEXTURE_FILES)) {
  assert.deepEqual(native.texture(key), source.texture(key));
  console.log(key, "byte-identical");
}
