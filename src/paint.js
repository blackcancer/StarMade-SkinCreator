export function surface(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}
export function line(from, to, stamp) {
  const dx = to.x - from.x,
    dy = to.y - from.y;
  const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= n; i++)
    stamp(Math.round(from.x + (dx * i) / n), Math.round(from.y + (dy * i) / n));
}
export function fill(ctx, x, y, color, opacity) {
  const n = ctx.canvas.width;
  const image = ctx.getImageData(0, 0, n, n),
    pixels = new Uint32Array(image.data.buffer);
  const seed = y * n + x,
    original = pixels[seed];
  const pending = [seed],
    seen = new Uint8Array(n * n);
  const mask = surface(n),
    brush = mask.getContext("2d");
  brush.fillStyle = color;
  while (pending.length) {
    const p = pending.pop();
    if (seen[p] || pixels[p] !== original) continue;
    seen[p] = 1;
    const u = p % n,
      v = Math.floor(p / n);
    brush.fillRect(u, v, 1, 1);
    if (u > 0) pending.push(p - 1);
    if (u < n - 1) pending.push(p + 1);
    if (v > 0) pending.push(p - n);
    if (v < n - 1) pending.push(p + n);
  }
  ctx.globalAlpha = opacity;
  ctx.drawImage(mask, 0, 0);
  ctx.globalAlpha = 1;
}
// Composite a scratch mask over the pre-stroke pixels once, even at overlaps.
export function stroke(canvas, tool, size, color, alpha, start) {
  const n = canvas.width,
    base = surface(n),
    mask = surface(n),
    ctx = canvas.getContext("2d"),
    pen = mask.getContext("2d");
  base.getContext("2d").drawImage(canvas, 0, 0);
  pen.fillStyle = color;
  function stamp(x, y) {
    pen.fillRect(
      x - Math.floor(size / 2),
      y - Math.floor(size / 2),
      size,
      size,
    );
  }
  let prev = start;
  return (point, continuous) => {
    if (tool === "line" || tool === "rect") {
      pen.clearRect(0, 0, n, n);
      if (tool === "line") line(start, point, stamp);
      else {
        const a = { x: start.x, y: point.y },
          b = { x: point.x, y: start.y };
        for (const corner of [a, b]) {
          line(start, corner, stamp);
          line(corner, point, stamp);
        }
      }
    } else if (continuous) line(prev, point, stamp);
    else stamp(point.x, point.y);
    prev = point;
    ctx.clearRect(0, 0, n, n);
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (tool === "erase") ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(mask, 0, 0);
    ctx.restore();
  };
}
