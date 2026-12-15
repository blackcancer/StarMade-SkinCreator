import { attach, collection } from "../src/collection.js";
import { offline, register } from "../src/offline.js";
import { readShip } from "../src/rooms.js";
import os, { inflateSync } from "../src/zip.js";
import { zlibSync } from "fflate";
import { seamGroups } from "../src/seams.js";
import { validItem } from "../src/items.js";
import { tagValid } from "../src/organization.js";
import { defaultEffects, validEffects } from "../src/effects.js";
import { defaults, validAdjustment } from "../src/colors.js";
import { zipSync, unzipSync } from "fflate";
import {
  Vector2,
  Vector3,
  Line3,
  PlaneGeometry,
  SkinnedMesh,
  Sphere,
} from "three";
import { articulated } from "../src/pose.js";
import { grow } from "../src/regions.js";
import { bounds, selectionEditor } from "../src/selection.js";
import { bridge } from "../src/anatomy.js";
import {
  context,
  stroke,
  surface,
  region,
  constrain,
  clone,
} from "../src/paint.js";
import { flatten } from "../src/layers.js";
import { layer, encode, decode, pack, validate } from "../src/project.js";

function check(value, label) {
  if (!value) throw new Error(label);
}
function pixel(canvas, x, y) {
  return context(canvas).getImageData(x, y, 1, 1).data;
}
function paint(canvas, x, y, w, h, color) {
  const c = context(canvas);
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

async function checkCollection() {
  const files = { "sample.smskin": new Uint8Array([0, 44, 55]) };
  let stopped = false;
  const scope = {
    postMessage(data, transfer) {
      check(
        transfer[0] === data.buffer,
        "Worker should transfer compressed bytes",
      );
      this.message = data;
    },
  };
  attach(scope);
  scope.onmessage({ data: files });
  class Failing {
    postMessage() {
      this.onerror(new Error("worker unavailable"));
    }
    terminate() {
      stopped = true;
    }
  }
  for (const buffer of [
    scope.message,
    await collection(files, null),
    await collection(files, Failing),
  ]) {
    check(
      unzipSync(buffer)["sample.smskin"].join() === "0,44,55",
      "ZIP fallback preserves files",
    );
  }
  check(stopped, "Failed worker released");
}

async function checkOffline() {
  await checkCollection();
  const hooks = {},
    stored = [],
    removed = [];
  let ready = false;
  const cache = {
    addAll: async (files) => stored.push(...files),
    match: async (req) => (req.url.endsWith("logo") ? "cached" : null),
  };
  const origin = "https://local.invalid";
  offline(
    {
      location: { origin },
      clients: {
        claim() {
          ready = true;
        },
      },
      caches: {
        open: async () => cache,
        keys: async () => [
          "skincreator-shell-old",
          "third-party",
          "skincreator-shell-new",
        ],
        delete: async (key) => removed.push(key),
      },
      fetch: async () => "fresh",
      addEventListener(key, handler) {
        hooks[key] = handler;
      },
    },
    Array.from({ length: 15 }, (_, i) => String(i)),
    "new",
  );
  let pending;
  const waitUntil = (task) => (pending = task);
  hooks.install({ waitUntil });
  await pending;
  check(stored.length === 15, "Whole application cached");
  hooks.activate({ waitUntil });
  await pending;
  check(
    ready && removed.join() === "skincreator-shell-old",
    "Cache rotation limited to this application",
  );
  for (const [method, url, expected] of [
    ["GET", origin + "/logo", "cached"],
    ["GET", origin + "/news", "fresh"],
    ["POST", origin + "/logo", null],
    ["GET", "https://else.invalid/logo", null],
  ]) {
    pending = null;
    hooks.fetch({ request: { method, url }, respondWith: waitUntil });
    check((await pending) === expected, "Request scope");
  }
  const button = {},
    labels = [];
  const display = (msg) => labels.push(msg);
  const installing = new EventTarget();
  installing.state = "installed";
  await register(
    { register: async () => ({ installing }), ready: Promise.resolve() },
    button,
    display,
  );
  const setup = button.onclick();
  await Promise.resolve();
  installing.dispatchEvent(new Event("statechange"));
  installing.state = "activated";
  installing.dispatchEvent(new Event("statechange"));
  await setup;
  check(labels.pop().endsWith("prêt"), "Successful activation");
  await register(null, button, display);
  check(button.disabled, "Service workers unavailable");
  await register(
    { controller: {}, register: async () => ({}), ready: Promise.resolve() },
    button,
    display,
  );
  await button.onclick();
  check(
    labels.length === 2 && labels.at(-1).endsWith("prêt"),
    "Offline mode available",
  );
  await register(
    {
      register: async () => {
        throw Error();
      },
    },
    button,
    display,
  );
  await button.onclick();
  check(
    !button.disabled && labels.at(-1).includes("indisponible"),
    "Offline mode failure",
  );
}

function checkPoseCache() {
  const mesh = new SkinnedMesh(new PlaneGeometry());
  mesh.userData.faces = [{ area: 2 }, { area: 2 }];
  let evaluations = 0,
    move = 0;
  mesh.applyBoneTransform = (i, out) => out;
  const original = mesh.getVertexPosition.bind(mesh);
  mesh.getVertexPosition = (i, out) => {
    evaluations++;
    original(i, out).y += move;
    return out;
  };
  const pose = articulated([mesh], 1);
  const position = () => mesh.getVertexPosition(0, new Vector3());
  const first = position();
  check(
    first.equals(position()) && evaluations === 1,
    "Pose shared by repeated picks",
  );
  mesh.boundingSphere = new Sphere();
  move = 2;
  pose.invalidate();
  check(
    position().y === first.y + 2 && evaluations === 2,
    "Pick follows a changed pose",
  );
  pose.updateBounds();
  check(mesh.boundingSphere === null, "Clear stale pick bounds");
  mesh.computeBoundingSphere();
  const bounds = mesh.boundingSphere;
  pose.updateBounds();
  check(mesh.boundingSphere === bounds, "Keep current pick bounds");
  pose.separate(1);
  check(
    Math.abs(position().x - first.x - 0.23) < 1e-6,
    "Spread updates cached vertices",
  );
  mesh.geometry.dispose();
  mesh.material.dispose();
}

export async function verifyRaster() {
  checkPoseCache();
  await checkOffline();
  let exceeds = false;
  try {
    readShip("huge.smd3", new Uint8Array(25 * 1024 * 1024), {});
  } catch {
    exceeds = true;
  }
  check(exceeds, "Oversized blueprint");
  check(
    os.endianness() === "LE" && os.endianness(new Uint8Array([0, 1])) === "BE",
    "Byte order of SMD3 words",
  );
  const compressed = zlibSync(new Uint8Array([1, 2, 3, 4, 5]));
  check(
    inflateSync(compressed, { maxOutputLength: 5 })[4] === 5 &&
      inflateSync(compressed, { maxOutputLength: 3 }).length === 4,
    "Legacy SMD3 compressed size bound",
  );
  const n = 32,
    canvas = surface(n),
    base = layer(canvas);
  check(!tagValid("black") && tagValid("red"), "Layer tag validation");
  const stamp = {
    kind: "stamp",
    x: 4,
    y: 3,
    width: 16,
    height: 16,
    rotation: 0,
    sides: 5,
    font: "serif",
    bold: false,
    text: "",
    motif: "guild",
    color: "#ababab",
    image: canvas.toDataURL(),
  };
  check(validItem(stamp, n), "Stamp validation");
  for (const image of [
    null,
    "https://invalid.invalid",
    "data:image/png;base64,AAAA",
    surface(257).toDataURL(),
  ])
    check(!validItem({ ...stamp, image }, n), "Bad stamp");
  for (const projection of [
    [1, 2],
    [-1, 0, 0],
    [n * n, 0, 0],
    [0, 256, 1],
  ])
    check(!validItem({ ...stamp, projection }, n), "Bad projection");
  const opt = {
    tool: "pen",
    shape: "square",
    size: 1,
    color: "#ff0000",
    alpha: 1,
  };
  {
    const source = surface(n),
      dest = surface(n);
    paint(source, 8, 8, 16, 16, "#ffffff");
    const l = layer(source),
      original = source.toDataURL();
    const settings = {
      ...defaultEffects,
      amount: 100,
      radius: 2,
      color: "#ff0000",
    };
    const style = (fx) => {
      l.fx = { ...settings, ...fx };
      flatten(dest, [l]);
    };
    style({ outline: "outer" });
    check(
      pixel(dest, 6, 8)[0] === 255 &&
        !pixel(dest, 6, 8)[1] &&
        pixel(dest, 8, 8)[1] === 255,
      "Outer border",
    );
    style({ outline: "inner" });
    check(
      !pixel(dest, 7, 8)[3] &&
        !pixel(dest, 8, 8)[1] &&
        pixel(dest, 11, 11)[1] === 255,
      "Inner border",
    );
    style({ shadow: true });
    check(pixel(dest, 24, 24)[3] > 0 && !pixel(dest, 24, 24)[0], "Drop shadow");
    style({ reflection: true });
    check(
      pixel(dest, 10, 26)[3] > 0 &&
        pixel(dest, 10, 26)[3] < 255 &&
        !pixel(dest, 10, 30)[3],
      "Fading reflection",
    );
    style({ glow: true });
    check(
      pixel(dest, 7, 15)[3] > pixel(dest, 5, 15)[3] &&
        pixel(dest, 7, 15)[0] > 0,
      "Glow falloff",
    );
    style({ tint: true });
    check(
      !pixel(dest, 12, 12)[1] && pixel(dest, 12, 12)[0] === 255,
      "Color overlay",
    );
    check(original === source.toDataURL(), "Nondestructive styles");
    delete l.fx;
    const top = layer(surface(n));
    paint(top.canvas, 0, 0, n, n, "red");
    top.clip = true;
    flatten(dest, [l, top]);
    check(
      !pixel(dest, 4, 4)[3] &&
        pixel(dest, 10, 10)[0] === 255 &&
        !pixel(dest, 10, 10)[1],
      "Clip to lower layer",
    );
    l.visible = false;
    flatten(dest, [l, top]);
    check(!pixel(dest, 10, 10)[3], "Hidden clipping base");
    l.visible = true;
    l.mask = surface(n);
    paint(l.mask, 10, 10, 2, 2, "white");
    flatten(dest, [l, top]);
    check(
      !pixel(dest, 8, 8)[3] && pixel(dest, 10, 10)[0] === 255,
      "Clipping follows mask",
    );
    check(
      validEffects(settings) &&
        !validEffects({ ...settings, radius: 150 }) &&
        !validEffects({ ...settings, color: "xxx" }) &&
        !validEffects({ ...settings, tint: 1 }),
      "Validated layer styles",
    );
  }
  {
    const prints = new Set();
    for (const material of ["scratch", "wear", "rust", "dust", "stitch"]) {
      const apply = () => {
        const c = surface(n),
          point = { x: 16, y: 16 };
        stroke(
          c,
          {
            ...opt,
            tool: "noise",
            size: 32,
            strength: 100,
            color: "#858585",
            material,
          },
          point,
        )([point]);
        return c;
      };
      const a = apply(),
        b = apply();
      check(
        a.toDataURL() === b.toDataURL(),
        "Texture anchored to the atlas " + material,
      );
      prints.add(a.toDataURL());
      const rgba = context(a).getImageData(0, 0, n, n).data;
      check(
        new Set(rgba.filter((v, i) => i % 4 === 0)).size > 1,
        "Pattern detail " + material,
      );
      if (material === "rust")
        check(
          rgba.some((v, i) => i % 4 === 0 && v > rgba[i + 2] + 12),
          "Oxide tint",
        );
    }
    check(prints.size === 5, "Distinct procedural brushes");
    for (const matrix of [2, 4, 8]) {
      const draw = (level) => {
        const c = surface(n),
          point = { x: 16, y: 16 };
        stroke(
          c,
          {
            ...opt,
            size: 32,
            tool: "dither",
            matrix,
            level,
            secondary: "#0000ff",
          },
          point,
        )([point]);
        const data = context(c).getImageData(0, 0, n, n).data;
        check(
          data.every((v, i) => i % 4 !== 3 || v === 255),
          "Dither opaque pixels",
        );
        return data.filter((v, i) => i % 4 === 0 && v === 255).length;
      };
      check(draw(25) === 256 && draw(75) === 768, "Dither density " + matrix);
    }
    for (const tool of ["linear", "radial"]) {
      const c = surface(n),
        point = { x: 0, y: 16 };
      stroke(
        c,
        {
          ...opt,
          tool,
          secondary: "#0000ff",
          stops: [
            { at: 0.5, color: "#00ff00" },
            { at: 0.25, color: "#ffffff" },
          ],
        },
        point,
      )([{ x: 30, y: 16 }]);
      const simple = surface(n);
      stroke(
        simple,
        { ...opt, tool, secondary: "#0000ff" },
        point,
      )([{ x: 30, y: 16 }]);
      const mid = pixel(simple, 15, 16);
      check(
        mid[0] > 100 && mid[2] > 100 && mid[1] === 0,
        "Two-color gradient " + tool,
      );
      const green = pixel(c, 15, 16),
        white = pixel(c, 7, 16);
      check(
        green[1] > 235 &&
          green[0] < 20 &&
          green[2] < 20 &&
          white[0] > 230 &&
          white[1] > 230 &&
          white[2] > 230,
        "Gradient stops " + tool,
      );
    }
  }
  {
    const from = { x: 14, y: 14 },
      to = { x: 20, y: 16, shift: true, center: true };
    const square = surface(n);
    stroke(square, { ...opt, tool: "rect" }, from)([to]);
    check(
      pixel(square, 8, 8)[3] &&
        pixel(square, 20, 20)[3] &&
        !pixel(square, 14, 14)[3],
      "Alt + Shift rectangle",
    );
    const reverse = surface(n);
    stroke(
      reverse,
      { ...opt, tool: "rect" },
      from,
    )([{ x: 12, y: 8, shift: true }]);
    check(
      pixel(reverse, 8, 8)[3] &&
        pixel(reverse, 14, 14)[3] &&
        !pixel(reverse, 12, 10)[3],
      "Square drawn toward upper left",
    );
    const print = surface(n);
    stroke(
      print,
      { ...opt, tool: "stamp", image: new Image(), size: 12 },
      from,
    )([from]);
    check(
      !context(print).getImageData(0, 0, n, n).data.some(Boolean),
      "Unloaded stamp leaves the texture untouched",
    );
    stroke(
      print,
      {
        ...opt,
        tool: "text",
        text: "A",
        font: "sans-serif",
        bold: false,
        size: 16,
      },
      from,
    )([from]);
    check(
      context(print)
        .getImageData(0, 0, n, n)
        .data.some((v, i) => i % 4 === 3 && v > 0),
      "Regular lettering paints the texture",
    );
    for (const [x, y, px, py] of [
      [22, 15, 22, 14],
      [18, 10, 18, 10],
      [14, 20, 14, 20],
    ]) {
      const c = surface(n);
      stroke(c, { ...opt, tool: "line" }, from)([{ x, y, shift: true }]);
      check(pixel(c, px, py)[3], "45 degree line");
    }
    const ellipse = surface(n);
    stroke(
      ellipse,
      { ...opt, tool: "ellipse" },
      from,
    )([{ x: 20, y: 17, center: true }]);
    check(
      pixel(ellipse, 8, 14)[3] && pixel(ellipse, 14, 11)[3],
      "Centered oval",
    );
    const curve = surface(n);
    stroke(
      curve,
      {
        ...opt,
        tool: "bezier",
        vertices: [
          { x: 2, y: 22 },
          { x: 2, y: 2 },
          { x: 22, y: 2 },
          { x: 22, y: 22 },
        ],
      },
      from,
    )([from]);
    check(pixel(curve, 12, 7)[3] && !pixel(curve, 12, 22)[3], "Cubic midpoint");
    for (const pressure of ["size", "alpha", "both"]) {
      const c = surface(n);
      stroke(c, { ...opt, size: 8, pressure }, from)([{ ...from, force: 0.5 }]);
      check(
        pixel(c, 14, 14)[3] === (pressure === "size" ? 255 : 128),
        "Stylus alpha",
      );
      check(!!pixel(c, 10, 14)[3] === (pressure === "alpha"), "Stylus radius");
    }
  }
  const point = { x: 2, y: 8 };
  const thin = surface(n);
  stroke(
    thin,
    { ...opt, shape: "custom", size: 2, ratio: 15, hardness: 100 },
    point,
  )([point]);
  check(pixel(thin, 2, 8)[3] === 255, "Thin custom tip at even size");
  const editor = selectionEditor(surface(n), () => {});
  const rect = surface(n),
    zone = surface(n);
  paint(rect, 4, 8, 6, 2, "#ff0000");
  paint(rect, 4, 8, 1, 1, "#0000ff");
  paint(zone, 4, 8, 6, 2, "#000");
  editor.set(zone);
  const transform = (op) =>
    editor.operate(op, rect, { dx: 2, dy: 3, scale: 2 });
  transform("flipX");
  check(pixel(rect, 9, 8)[2] === 255, "Horizontal mirror");
  transform("flipY");
  check(pixel(rect, 9, 9)[2] === 255, "Vertical mirror");
  transform("rotateArea");
  check(
    bounds(editor.get()).width === 2 && bounds(editor.get()).height === 6,
    "Quarter turn",
  );
  transform("resizeArea");
  const scaled = bounds(editor.get());
  check(scaled.width === 4 && scaled.height === 12, "Resize");
  transform("moveArea");
  const moved = bounds(editor.get());
  check(
    moved.left === scaled.left + 2 && moved.top === scaled.top + 3,
    "Translation",
  );
  // The UI can send multiple 3D samples per pointer event. Composite only
  // after the last sample, preserving both independent mirror paths.
  const batched = surface(n),
    direct = surface(n);
  const batch = stroke(batched, opt, point),
    single = stroke(direct, opt, point);
  const firstPair = [point, { x: 29, y: 12 }];
  const nextPair = [
    { x: 7, y: 8, join: true },
    { x: 22, y: 12, join: true },
  ];
  batch(firstPair, true);
  check(!bounds(batched), "Intermediate samples stay on the scratch mask");
  batch(nextPair);
  single(firstPair);
  single(nextPair);
  check(
    batched.toDataURL() === direct.toDataURL(),
    "Stroke batching preserves pixels",
  );
  const probe = surface(9);
  const field = context(probe).createImageData(9, 9);
  for (let i = 0; i < 81; i++) field.data[4 * i + 3] = (i * 73 + 47) % 256;
  context(probe).putImageData(field, 0, 0);
  for (const expand of [true, false])
    for (const radius of [1, 3, 9]) {
      const actual = context(grow(probe, radius, expand)).getImageData(
        0,
        0,
        9,
        9,
      ).data;
      for (let y = 0; y < 9; y++)
        for (let x = 0; x < 9; x++) {
          let expected = expand ? 0 : 255;
          for (let j = y - radius; j <= y + radius; j++)
            for (let i = x - radius; i <= x + radius; i++) {
              const a =
                i < 0 || j < 0 || i >= 9 || j >= 9
                  ? 0
                  : field.data[4 * (j * 9 + i) + 3];
              expected = (expand ? Math.max : Math.min)(expected, a);
            }
          check(
            actual[4 * (y * 9 + x) + 3] === expected,
            "Sliding mask extrema including edges",
          );
        }
    }
  const draw = stroke(canvas, opt, point);
  draw([point]);
  const a = { adjacent: new Map() },
    b = { adjacent: new Map() };
  const v = (u, w) => new Vector2(u, w);
  const from = { face: a, uv: v(0.125, 0.25) },
    to = { face: b, uv: v(0.75, 0.25) };
  const line = new Line3(new Vector3(), new Vector3(0, 1, 0));
  const rev = new Line3(line.end, line.start);
  const edge = { start: v(0.25, 0), end: v(0.25, 0.5), line };
  a.adjacent.set(b, edge);
  b.adjacent.set(a, { start: v(0.75, 0.5), end: v(0.75, 0), line: rev });
  b.adjacent.set(a, { ...edge });
  check(!seamGroups([a, b], n).length, "Same winding on a continuous UV edge");
  b.adjacent.set(a, { start: v(0.75, 0.5), end: v(0.75, 0), line: rev });
  const seam = bridge(from, to, n);
  check(seam[0].x === 8 && seam[1].x === 24, "UV correspondence");
  draw([{ x: 27, y: 8, seam }]);
  for (let x = 2; x <= 27; x++)
    check(
      pixel(canvas, x, 8)[3] === (x <= 8 || x >= 24 ? 255 : 0),
      "No UV chord " + x,
    );
  b.adjacent.set(a, { start: edge.end, end: edge.start, line: rev });
  check(!bridge(from, to, n), "Contiguous UVs");
  b.adjacent.set(a, { start: v(0.8, 0), end: edge.start, line });
  check(bridge(from, to, n)[0].x === 8, "Partially shared UV edge");
  edge.end = edge.start;
  check(Number.isFinite(bridge(from, to, n)[1].x), "Degenerate UV projection");
  check(!bridge(to, { face: {} }, n), "Unrelated triangles");
  const top = layer(surface(n)),
    out = surface(n);
  paint(canvas, 0, 0, n, n, "#808080");
  paint(top.canvas, 0, 0, n, n, "#808080");
  for (const [blend, red] of Object.entries({
    multiply: 64,
    lighter: 255,
    overlay: 128,
    screen: 192,
    "source-over": 128,
  })) {
    top.blend = blend;
    flatten(out, [base, top]);
    check(Math.abs(pixel(out, 4, 4)[0] - red) <= 1, "Blend " + blend);
  }
  paint(top.canvas, 0, 0, n, n, "#0000ff");
  top.mask = surface(n);
  paint(top.mask, 0, 0, 16, 16, "#000");
  flatten(out, [base, top]);
  check(
    pixel(out, 0, 0)[2] === 255 && pixel(out, 20, 20)[2] === 128,
    "Layer mask",
  );
  top.groupHidden = true;
  flatten(out, [base, top]);
  check(pixel(out, 0, 0)[2] === 128, "Group visibility");
  const mod = {
    ...top,
    groupHidden: false,
    adjust: { ...defaults, brightness: 0.0, gamma: 200 },
  };
  flatten(out, [base, mod]);
  check(
    pixel(out, 4, 4)[0] === 181 && pixel(out, 20, 20)[0] === 128,
    "Masked gamma",
  );
  mod.adjust = { palette: ["#ff0000", "#000000"] };
  flatten(out, [base, mod]);
  check(
    pixel(out, 4, 4)[0] === 255 && pixel(out, 4, 4)[1] === 0,
    "Nearest palette entry",
  );
  flatten(out, [mod]);
  check(pixel(out, 4, 4)[3] === 0, "Transparent adjustment");
  for (const a of [
    null,
    {},
    { ...defaults, gamma: 0 },
    { ...defaults, gamma: 900 },
    { palette: [] },
    { palette: Array(257).fill("#123456") },
  ])
    check(!validAdjustment(a), "Reject invalid filter");
  const alpha = clone(canvas);
  context(alpha).clearRect(0, 0, n, n);
  constrain(alpha, canvas, { alphaLock: true });
  check(pixel(alpha, 2, 2)[3] === 255, "Locked alpha against erase");
  const ref = surface(n);
  paint(ref, 0, 0, 10, 10, "#aa0000");
  paint(ref, 12, 0, 10, 10, "#aa0100");
  for (const [tolerance, global, expected] of [
    [0, true, 0],
    [1, false, 0],
    [1, true, 255],
  ]) {
    check(
      pixel(region(ref, point, tolerance, global), 12, 2)[3] === expected,
      "Tolerance and connectivity",
    );
  }
  const boundary = surface(4);
  paint(boundary, 3, 0, 1, 1, "#112233");
  paint(boundary, 0, 1, 1, 1, "#112233");
  paint(boundary, 2, 1, 1, 1, "#112233");
  paint(boundary, 3, 1, 1, 1, "#11223380");
  const connected = region(boundary, { x: 3, y: 0 }, 0, false);
  check(
    pixel(connected, 3, 0)[3] === 255 &&
      !pixel(connected, 0, 1)[3] &&
      !pixel(connected, 2, 1)[3] &&
      !pixel(connected, 3, 1)[3],
    "Fill respects row boundaries, diagonals and alpha",
  );
  const all = context(
    region(boundary, { x: 3, y: 3 }, 255, false),
  ).getImageData(0, 0, 4, 4);
  check(
    all.data.every((v, i) => v === (i % 4 === 3 ? 255 : 0)),
    "Full flood reaches all four corners",
  );
  const graded = surface(n);
  paint(graded, 0, 0, n, n, "#00000080");
  const correction = {
    ...mod,
    mask: graded,
    adjust: { palette: ["#ff8080", "#018080"] },
  };
  flatten(out, [base, correction]);
  check(
    pixel(out, 10, 10)[0] === 192,
    "Palette ties keep the first colour and blend with mask alpha",
  );
  const canvases = [256, 256, 128, 128].map(surface);
  const first = layer(canvases[0]);
  first.group = 1;
  first.mask = surface(256);
  first.locked = true;
  const doc = {
    stacks: [[first], ...canvases.slice(1).map((c) => [layer(c)])],
    archive: "",
    name: "QA",
  };
  const saved = encode(doc);
  // Firefox can append a different 16-byte deBG field on each launch.
  const source = canvases[0].toDataURL();
  const png = atob(source.split(",")[1]);
  const withChunk = (chunk) =>
    "data:image/png;base64," +
    btoa(png.slice(0, -12) + atob(chunk) + png.slice(-12));
  for (const [chunk, debug] of [
    ["AAAAEGRlQkcwMTIzNDU2Nzg5QUJDREVGjTDp8w==", true],
    ["AAAAEHRlU1QwMTIzNDU2Nzg5QUJDREVG6Mxq1g==", false],
  ]) {
    const url = withChunk(chunk);
    const canvas = { toDataURL: () => url };
    const result = JSON.parse(
      encode({
        ...doc,
        stacks: [[{ ...first, canvas, mask: canvas }], ...doc.stacks.slice(1)],
        areas: [{ name: "A", map: 0, mask: canvas }],
      }),
    );
    for (const data of [
      result.stacks[0][0].canvas,
      result.stacks[0][0].mask,
      result.areas[0].mask,
    ])
      check(
        data === (debug ? source : url),
        "Stable PNG snapshots preserve all but Firefox diagnostic data",
      );
  }
  check(encode(await decode(saved)) === saved, "Project round trip");
  for (const adjust of [defaults, { palette: ["#123456"] }]) {
    const value = encode({
      ...doc,
      stacks: [[{ ...first, adjust }], ...doc.stacks.slice(1)],
    });
    check(encode(await decode(value)) === value, "Filter round trip");
  }
  const legacy = JSON.parse(saved);
  const linked = encode({
    ...doc,
    stacks: [[{ ...first, link: 2 }], ...doc.stacks.slice(1)],
  });
  check(encode(await decode(linked)) === linked, "Link round trip");
  delete legacy.version;
  delete legacy.areas;
  check(
    encode(await decode(JSON.stringify(legacy))) === saved,
    "Migrate unversioned .skinproj",
  );
  for (const fields of [
    { version: 3 },
    ...[-1, 1.5, Number.MAX_SAFE_INTEGER].map((link) => ({
      stacks: [[{ ...legacy.stacks[0][0], link }], ...legacy.stacks.slice(1)],
    })),
    { areas: null },
    { areas: Array(65).fill(null) },
    { areas: [{ name: 0 }] },
    { areas: [{ name: "a", map: 0.5 }] },
    { areas: [{ name: "a", map: 9 }] },
    { areas: [{ name: "a", map: 0, mask: 4 }] },
  ]) {
    let error;
    try {
      await decode(JSON.stringify({ ...legacy, ...fields }));
    } catch (e) {
      error = e;
    }
    check(error, "Invalid project metadata rejected");
  }
  let rejected = false;
  try {
    validate(pack("", [surface(128), ...canvases.slice(1)]), true);
  } catch {
    rejected = true;
  }
  check(rejected, "Wrong body size");
  const alt = unzipSync(pack("", canvases));
  alt["other_main_diff.png"] = alt["skin_main_diff.png"];
  delete alt["skin_main_diff.png"];
  check(
    validate(zipSync(alt), false) === 0,
    "import compatible noncanonical name",
  );
  let nonstandard = false;
  try {
    validate(zipSync(alt), true);
  } catch {
    nonstandard = true;
  }
  check(nonstandard, "standard name required");
  return "raster checks passed";
}
