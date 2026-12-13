import { defaults, validAdjustment } from "../src/colors.js";
import { zipSync, unzipSync } from "fflate";
import { Vector2, Vector3, Line3 } from "three";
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

export async function verifyRaster() {
  const n = 32,
    canvas = surface(n),
    base = layer(canvas);
  const opt = {
    tool: "pen",
    shape: "square",
    size: 1,
    color: "#ff0000",
    alpha: 1,
  };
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
  check(encode(await decode(saved)) === saved, "Project round trip");
  for (const adjust of [defaults, { palette: ["#123456"] }]) {
    const value = encode({
      ...doc,
      stacks: [[{ ...first, adjust }], ...doc.stacks.slice(1)],
    });
    check(encode(await decode(value)) === value, "Filter round trip");
  }
  const legacy = JSON.parse(saved);
  delete legacy.version;
  delete legacy.areas;
  check(
    encode(await decode(JSON.stringify(legacy))) === saved,
    "Migrate unversioned .skinproj",
  );
  for (const fields of [
    { version: 3 },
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
