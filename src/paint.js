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
  const seed = point.y * n + point.x,
    seen = new Uint8Array(n * n);
  const pending = global ? Array.from(seen.keys()) : [seed];
  while (pending.length) {
    const p = pending.pop();
    if (seen[p]) continue;
    seen[p] = 1;
    let difference = 0;
    for (let k = 0; k < 4; k++)
      difference = Math.max(
        difference,
        Math.abs(pixels[seed * 4 + k] - pixels[p * 4 + k]),
      );
    if (difference > tolerance) continue;
    const x = p % n,
      y = Math.floor(p / n);
    out.fillRect(x, y, 1, 1);
    if (global) continue;
    if (x > 0) pending.push(p - 1);
    if (x < n - 1) pending.push(p + 1);
    if (y > 0) pending.push(p - n);
    if (y < n - 1) pending.push(p + n);
  }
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
  const masks = [selection, protection]
    .filter(Boolean)
    .map((m) => context(m).getImageData(0, 0, n, n).data);
  for (let i = 3; i < old.length; i += 4) {
    if (masks.some((m) => m[i] < 128) || (alphaLock && result.data[i] === 0)) {
      result.data.set(old.subarray(i - 3, i + 1), i - 3);
    } else if (alphaLock) result.data[i] = old[i];
  }
  c.putImageData(result, 0, 0);
}
export const paths = {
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
  if (o.tool === "pattern") {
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
function filtered(base, o) {
  const c = clone(base),
    ctx = context(c),
    img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const delta =
      o.tool === "noise"
        ? (Math.random() * 2 - 1) * o.strength
        : o.tool === "darken"
          ? -o.strength
          : o.strength;
    for (let k = i; k < i + 3; k++)
      d[k] = o.tool === "gray" ? lum : d[k] + delta;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}
export const shapes = [
  "rect",
  "line",
  "ellipse",
  "circle",
  "polygon",
  "linear",
  "radial",
];
function geometry(pen, start, point, o, stamp) {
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
    gradient.addColorStop(1, o.secondary);
    pen.fillStyle = gradient;
    pen.fillRect(0, 0, pen.canvas.width, pen.canvas.height);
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
    const rx = o.tool === "ellipse" ? dx : length,
      ry = o.tool === "ellipse" ? dy : length;
    function vertex(i) {
      const angle = (Math.PI * 2 * i) / sides + Math.atan2(dy, dx);
      return {
        x: Math.round(start.x + Math.cos(angle) * rx),
        y: Math.round(start.y + Math.sin(angle) * ry),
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
    brush = tip(o);
  const effect = ["gray", "noise", "lighten", "darken"].includes(o.tool)
    ? filtered(base, o)
    : null;
  const r = Math.floor(o.size / 2);
  function stamp(x, y) {
    pen.drawImage(brush, x - r, y - r);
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
  return (points) => {
    for (const [slot, point] of points.entries()) {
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
    if (o.tool === "erase") ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(ink, 0, 0);
    ctx.restore();
    constrain(canvas, base, o);
  };
}
