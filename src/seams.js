import { clone, context, constrain } from "./paint.js";
// A corner can meet more than two islands. Group corresponding texels once,
// so the repair is independent of triangle traversal order.
export function seamGroups(faces, n) {
  const parent = new Map();
  function root(id) {
    while (parent.has(id)) id = parent.get(id);
    return id;
  }
  const keys = new Set();
  function sample(edge, t) {
    const center = edge.f.tex
      .reduce((a, b) => a.add(b), edge.start.clone().set(0, 0))
      .divideScalar(3);
    const p = edge.start.clone().lerp(edge.end, t).multiplyScalar(n);
    p.addScaledVector(center.multiplyScalar(n).sub(p).normalize(), 0.34);
    return (
      Math.min(n - 1, Math.max(0, Math.floor(p.x))) +
      n * Math.min(n - 1, Math.max(0, Math.floor(p.y)))
    );
  }
  const seen = new Set();
  for (const face of faces) {
    seen.add(face);
    for (const [other, a] of face.adjacent) {
      if (seen.has(other)) continue;
      const b = other.adjacent.get(face);
      const reverse = a.line.start.distanceTo(b.line.start) > 0.0001;
      if (
        a.start.equals(reverse ? b.end : b.start) &&
        a.end.equals(reverse ? b.start : b.end)
      )
        continue;
      const count = Math.ceil(
        n * Math.max(a.start.distanceTo(a.end), b.start.distanceTo(b.end)),
      );
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count;
        const x = sample(a, t),
          y = sample(b, reverse ? 1 - t : t);
        const rx = root(x),
          ry = root(y);
        if (rx !== ry) {
          parent.set(rx, ry);
          keys.add(x);
          keys.add(y);
        }
      }
    }
  }
  const groups = new Map();
  for (const i of keys) {
    const id = root(i);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(i);
  }
  return [...groups.values()];
}
export function seamImage(input, groups, overlay, limits) {
  const n = input.width,
    c = context(input);
  const pixels = c.getImageData(0, 0, n, n),
    d = pixels.data;
  const repairing = !overlay;
  const marks = c.createImageData(n, n);
  for (const group of groups) {
    const sum = [0, 0, 0, 0];
    let diff = 0;
    for (const i of group)
      for (let k = 0; k < 4; k++) {
        const v = d[i * 4 + k];
        sum[k] += v;
        diff = Math.max(diff, Math.abs(v - d[group[0] * 4 + k]));
      }
    if (diff < 12) continue;
    for (const i of group) {
      if (repairing)
        for (let k = 0; k < 4; k++) d[i * 4 + k] = sum[k] / group.length;
      else marks.data.set([255, 74, 134, 230], i * 4);
    }
  }
  if (repairing) {
    const original = clone(input);
    c.putImageData(pixels, 0, 0);
    constrain(input, original, limits);
  } else {
    overlay.width = overlay.height = n;
    context(overlay).putImageData(marks, 0, 0);
  }
}
