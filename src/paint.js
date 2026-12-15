export function surface(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}
export const context = (canvas) => canvas.getContext("2d");
export function clone(canvas) {
  const result = surface(canvas.width);
  context(result).drawImage(canvas, 0, 0);
  return result;
}
export function line(from, to, stamp) {
  const dx = to.x - from.x,
    dy = to.y - from.y,
    n = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= n; i++)
    stamp(Math.round(from.x + (dx * i) / n), Math.round(from.y + (dy * i) / n));
}
export function region(canvas, point, tolerance, global) {
  const n = canvas.width,
    mask = surface(n),
    out = context(mask);
  const pixels = context(canvas).getImageData(0, 0, n, n).data;
  const seed = 4 * (point.y * n + point.x);
  const image = out.createImageData(n, n);
  function matches(p) {
    for (let k = 0; k < 4; k++)
      if (Math.abs(pixels[seed + k] - pixels[4 * p + k]) > tolerance)
        return false;
    return true;
  }
  if (global) {
    for (let p = 0; p < n * n; p++) if (matches(p)) image.data[4 * p + 3] = 255;
  } else {
    // Mark on insertion so even a full texture fits in n² queue slots.
    const queue = new Uint32Array(n * n),
      seen = new Uint8Array(n * n);
    let count = 0;
    function enqueue(p) {
      if (seen[p]) return;
      seen[p] = 1;
      if (matches(p)) {
        queue[count++] = p;
        image.data[4 * p + 3] = 255;
      }
    }
    enqueue(seed / 4);
    for (let i = 0; i < count; i++) {
      const p = queue[i],
        x = p % n;
      if (x > 0) enqueue(p - 1);
      if (x < n - 1) enqueue(p + 1);
      if (p >= n) enqueue(p - n);
      if (p < n * (n - 1)) enqueue(p + n);
    }
  }
  out.putImageData(image, 0, 0);
  return mask;
}
// Restrict any raster operation (including cuts, transforms and effects) to
// selected texels, preserving the original alpha where requested.
export function constrain(canvas, base, { selection, protection, alphaLock }) {
  if (!selection && !protection && !alphaLock) return;
  const n = canvas.width,
    c = context(canvas),
    result = c.getImageData(0, 0, n, n);
  const old = context(base).getImageData(0, 0, n, n).data;
  const before = new Uint32Array(old.buffer),
    after = new Uint32Array(result.data.buffer);
  const masks = [selection, protection]
    .filter(Boolean)
    .map((m) => context(m).getImageData(0, 0, n, n).data);
  for (let i = 3; i < old.length; i += 4) {
    if (masks.some((m) => m[i] < 128) || (alphaLock && result.data[i] === 0)) {
      after[i >> 2] = before[i >> 2];
    } else if (alphaLock) result.data[i] = old[i];
  }
  c.putImageData(result, 0, 0);
}
export const paths = {
  fleet:
    "M10 0L13 10L20 14L20 17L11 14L10 20L9 14L0 17L0 14L7 10Z M0 3L6 6L5 9L0 6Z M20 3L14 6L15 9L20 6Z",
  guild:
    "M10 0L19 5V15L10 20L1 15V5Z M10 3L4 7V13L10 17L16 13V7Z M10 5L14 10L10 15L6 10Z",
  alliance:
    "M10 0L13 6H7Z M2 6L9 11L7 19L0 12Z M18 6L11 11L13 19L20 12Z M10 7L13 9L10 11L7 9Z",
  stripe: "M0 0H6L0 6Z M0 12L12 0H20L0 20Z M6 20L20 6V14L14 20Z",
  star: "M10 0L13 7L20 8L15 13L16 20L10 16L4 20L5 13L0 8L7 7Z",
  shield: "M1 1H19V12L10 20L1 12Z M5 5V10L10 15L15 10V5Z",
  wings:
    "M0 2L8 6V15L4 12V10L2 9V7L0 6Z M20 2L12 6V15L16 12V10L18 9V7L20 6Z M10 3L12 8L10 19L8 8Z",
  insignia:
    "M10 0L20 10L10 20L0 10Z M10 4L4 10L10 16L16 10Z M10 7L13 10L10 13L7 10Z",
  chevron: "M0 1L10 7L20 1V6L10 12L0 6Z M0 9L10 15L20 9V14L10 20L0 14Z",
};
function tip(o) {
  const c = surface(o.size),
    p = context(c),
    r = o.size / 2;
  p.fillStyle = o.color;
  if (o.tool === "text") {
    const font = (o.bold ? "bold " : "") + o.size + "px " + o.font;
    p.font = font;
    c.width = Math.max(
      1,
      Math.min(1024, Math.ceil(p.measureText(o.text).width) + 2),
    );
    p.font = font;
    p.fillStyle = o.color;
    p.textBaseline = "middle";
    p.fillText(o.text, 1, r, c.width - 2);
  } else if (o.tool === "stamp") {
    const scale =
      o.size / Math.max(1, o.image.naturalWidth, o.image.naturalHeight);
    const w = scale * o.image.naturalWidth,
      h = scale * o.image.naturalHeight;
    p.imageSmoothingEnabled = false;
    if (w) p.drawImage(o.image, r - w / 2, r - h / 2, w, h);
  } else if (o.tool === "pattern") {
    p.scale(o.size / 20, o.size / 20);
    p.fill(new Path2D(paths[o.motif]), "evenodd");
  } else if (o.shape === "square") p.fillRect(0, 0, o.size, o.size);
  else {
    // Pixel-centred sampling keeps hard brush edges crisp at any zoom.
    const custom = o.shape === "custom";
    const hard = custom ? o.hardness / 100 : 1;
    const ry = custom ? Math.min(r, Math.max(1, (r * o.ratio) / 100)) : r;
    for (let y = 0; y < o.size; y++)
      for (let x = 0; x < o.size; x++) {
        const d = Math.hypot((x + 0.5 - r) / r, (y + 0.5 - r) / ry);
        if (d < 1) {
          p.globalAlpha = d <= hard ? 1 : (1 - d) / (1 - hard);
          p.fillRect(x, y, 1, 1);
        }
      }
  }
  return c;
}
// Keep the grain continuous between brush dabs and across separate strokes.
function grain(x, y) {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return 2 * (v - Math.floor(v)) - 1;
}
function texture(x, y, material) {
  if (material === "metal")
    return (
      0.58 * grain(Math.floor(x / 12), y) +
      0.27 * grain(Math.floor(x / 4), y) +
      0.15 * grain(x, y)
    );
  if (material === "fabric")
    return (
      0.75 * Math.cos((Math.PI * x) / 2) * Math.cos((Math.PI * y) / 2) +
      0.25 * grain(x, y)
    );
  return Math.random() * 2 - 1;
}
function pigment(x, y, material, strength, d, i) {
  const random = grain(x, y),
    cloud = grain(x >> 2, y >> 2);
  let delta;
  switch (material) {
    case "scratch": {
      const stripe = (x + 3 * y) % 29;
      delta =
        (stripe === 0 ? -0.95 : stripe === 1 ? 0.55 : 0) *
        Math.max(0, grain(x >> 3, y >> 3) + 0.45);
      break;
    }
    case "wear":
      delta = Math.max(0, random + 0.4 * cloud - 0.35) * 0.86;
      break;
    case "rust": {
      const amount = Math.max(
        0,
        Math.min(1, ((random * 0.32 + cloud * 0.53 + 0.38) * strength) / 80),
      );
      for (const [k, target] of [162, 71, 26].entries())
        d[i + k] += (target + random * 18 - d[i + k]) * amount;
      return;
    }
    case "dust":
      delta = Math.max(0, random - 0.35) * 0.8 + cloud * 0.08;
      break;
    case "stitch":
      delta = x % 7 < 5 ? [1, -0.75, 0, 0, 0, 0, 0, 0][y % 8] : 0;
      break;
    default:
      delta = texture(x, y, material);
  }
  for (let k = i; k < i + 3; k++) d[k] += delta * strength;
}
// Bayer threshold from least significant coordinate bits to most significant.
function bayer(x, y, n) {
  let rank = 0;
  for (let step = 1; step < n; step *= 2) {
    rank = 4 * rank + 2 * (((x ^ y) & step) / step) + (y & step) / step;
  }
  return (rank + 0.5) / (n * n);
}
function dither(c, o) {
  const matrix = surface(o.matrix),
    ctx = context(matrix);
  for (let y = 0; y < o.matrix; y++)
    for (let x = 0; x < o.matrix; x++) {
      ctx.fillStyle =
        bayer(x, y, o.matrix) < o.level / 100 ? o.color : o.secondary;
      ctx.fillRect(x, y, 1, 1);
    }
  const out = context(c);
  out.fillStyle = out.createPattern(matrix, "repeat");
  out.fillRect(0, 0, c.width, c.height);
  return c;
}

function filtered(base, o) {
  if (o.tool === "dither") return dither(surface(base.width), o);
  const c = clone(base),
    ctx = context(c),
    img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const tint = parseInt(o.color.slice(1), 16);
  for (let i = 0; i < d.length; i += 4) {
    if (o.tool === "noise") {
      if (!d[i + 3]) d.set([tint >> 16, (tint >> 8) & 255, tint & 255, 255], i);
      pigment(
        (i / 4) % c.width,
        Math.floor(i / 4 / c.width),
        o.material,
        o.strength,
        d,
        i,
      );
      continue;
    }
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const delta = o.tool === "darken" ? -o.strength : o.strength;
    for (let k = i; k < i + 3; k++)
      d[k] = o.tool === "gray" ? lum : d[k] + delta;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
export const shapes = [
  "rect",
  "line",
  "polyline",
  "bezier",
  "ellipse",
  "circle",
  "polygon",
  "linear",
  "radial",
];
function geometry(pen, start, point, o, stamp) {
  if (point.shift) {
    const x = point.x - start.x,
      y = point.y - start.y;
    if (o.tool === "line") {
      const a = (Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI) / 4;
      const len = Math.hypot(x, y);
      point = {
        ...point,
        x: start.x + Math.round(len * Math.cos(a)),
        y: start.y + Math.round(len * Math.sin(a)),
      };
    } else {
      const side = Math.max(Math.abs(x), Math.abs(y));
      point = {
        ...point,
        x: start.x + (x < 0 ? -side : side),
        y: start.y + (y < 0 ? -side : side),
      };
    }
  }
  if (point.center)
    start = { x: 2 * start.x - point.x, y: 2 * start.y - point.y };
  const dx = point.x - start.x,
    dy = point.y - start.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  if (o.tool === "linear" || o.tool === "radial") {
    const gradient =
      o.tool === "linear"
        ? pen.createLinearGradient(start.x, start.y, point.x, point.y)
        : pen.createRadialGradient(
            start.x,
            start.y,
            0,
            start.x,
            start.y,
            length,
          );
    gradient.addColorStop(0, o.color);
    for (const stop of o.stops || [])
      gradient.addColorStop(stop.at, stop.color);
    gradient.addColorStop(1, o.secondary);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
  } else if (o.tool === "bezier" && o.vertices.length === 4) {
    const [a, b, c, d] = o.vertices;
    const steps =
      Math.ceil(
        Math.hypot(b.x - a.x, b.y - a.y) +
          Math.hypot(c.x - b.x, c.y - b.y) +
          Math.hypot(d.x - c.x, d.y - c.y),
      ) + 1;
    let prev = a;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps,
        u = 1 - t;
      const at = (k) =>
        Math.round(
          u ** 3 * a[k] +
            3 * u * u * t * b[k] +
            3 * u * t * t * c[k] +
            t ** 3 * d[k],
        );
      const next = { x: at("x"), y: at("y") };
      line(prev, next, stamp);
      prev = next;
    }
  } else if (o.tool === "polyline" || o.tool === "bezier") {
    let prior = start;
    for (const vertex of o.vertices) {
      line(prior, vertex, stamp);
      prior = vertex;
    }
  } else if (o.tool === "line") line(start, point, stamp);
  else if (o.tool === "rect") {
    for (const corner of [
      { x: start.x, y: point.y },
      { x: point.x, y: start.y },
    ]) {
      line(start, corner, stamp);
      line(corner, point, stamp);
    }
  } else {
    const sides = o.tool === "polygon" ? o.sides : Math.ceil(length * 7);
    const oval = o.tool === "ellipse";
    const rx = oval ? dx / 2 : length,
      ry = oval ? dy / 2 : length;
    const center = oval ? { x: start.x + rx, y: start.y + ry } : start;
    function vertex(i) {
      const angle = (Math.PI * 2 * i) / sides + Math.atan2(dy, dx);
      return {
        x: Math.round(center.x + Math.cos(angle) * rx),
        y: Math.round(center.y + Math.sin(angle) * ry),
      };
    }
    for (let i = 0; i < sides; i++) line(vertex(i), vertex(i + 1), stamp);
  }
}
// Build the whole stroke on a scratch mask so overlapping dabs do not
// accumulate the user's opacity. A mirrored path keeps its own last point.
export function stroke(canvas, o, start) {
  const n = canvas.width,
    base = clone(canvas),
    mask = surface(n),
    ctx = context(canvas),
    pen = context(mask),
    defaultBrush = tip(o);
  let brush = defaultBrush;
  const effect = ["gray", "noise", "lighten", "darken", "dither"].includes(
    o.tool,
  )
    ? filtered(base, o)
    : null;
  let r = Math.floor(o.size / 2);
  function stamp(x, y) {
    pen.drawImage(brush, x - Math.floor(brush.width / 2), y - r);
  }
  function paint(point) {
    const path = region(base, point, o.tolerance, o.tool === "replace");
    const c = context(path);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = o.color;
    c.fillRect(0, 0, n, n);
    pen.drawImage(path, 0, 0);
  }
  const prev = [];
  return (points, defer = false) => {
    for (const [slot, point] of points.entries()) {
      if (point.force !== undefined) {
        const scale = ["size", "both"].includes(o.pressure) ? point.force : 1;
        pen.globalAlpha = ["alpha", "both"].includes(o.pressure)
          ? point.force
          : 1;
        brush = tip({ ...o, size: Math.max(1, Math.round(o.size * scale)) });
        r = Math.floor(brush.height / 2);
      }
      if (shapes.includes(o.tool)) {
        pen.clearRect(0, 0, n, n);
        geometry(pen, start, point, o, stamp);
      } else if (o.tool === "fill" || o.tool === "replace") paint(point);
      else if (point.seam) {
        line(prev[slot], point.seam[0], stamp);
        line(point.seam[1], point, stamp);
      } else if (prev[slot] && point.join) line(prev[slot], point, stamp);
      else stamp(point.x, point.y);
      prev[slot] = point;
    }
    // A pointer event may cover many ray hits. Only its final mask is visible.
    if (defer) return;
    let ink = mask;
    if (effect || o.tool === "clone") {
      ink = surface(n);
      const c = context(ink);
      if (effect) c.drawImage(effect, 0, 0);
      else c.drawImage(base, start.x - o.source.x, start.y - o.source.y);
      c.globalCompositeOperation = "destination-in";
      c.drawImage(mask, 0, 0);
    }
    ctx.clearRect(0, 0, n, n);
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.globalAlpha = o.alpha;
    if (o.tool === "erase" || o.hideMask)
      ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(ink, 0, 0);
    ctx.restore();
    constrain(canvas, base, o);
  };
}
