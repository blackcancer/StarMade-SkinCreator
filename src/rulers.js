const $ = (id) => document.getElementById(id);
const masks = new WeakMap();
function edge(mask, x, y, radius) {
  const n = mask.width;
  if (!masks.has(mask))
    masks.set(mask, mask.getContext("2d").getImageData(0, 0, n, n).data);
  const data = masks.get(mask);
  const filled = (i, j) => data[(j * n + i) * 4 + 3] > 0;
  let best = radius ** 2,
    point = { x, y };
  for (let j = Math.max(1, y - radius); j <= Math.min(n - 2, y + radius); j++)
    for (
      let i = Math.max(1, x - radius);
      i <= Math.min(n - 2, x + radius);
      i++
    ) {
      const d = (i - x) ** 2 + (j - y) ** 2;
      if (
        d <= best &&
        filled(i, j) &&
        !(
          filled(i + 1, j) &&
          filled(i - 1, j) &&
          filled(i, j + 1) &&
          filled(i, j - 1)
        )
      ) {
        point = { x: i, y: j };
        best = d;
      }
    }
  return point;
}
export function drafting() {
  const paper = $("paper"),
    atlas = $("atlas"),
    overlay = $("rulerLines");
  const axes = [$("rulerX"), $("rulerY")];
  const guides = Array.from({ length: 4 }, () => [[], []]);
  let index = 0;
  function draw(i) {
    index = i;
    const show = $("rulers").checked;
    for (const bar of axes) bar.hidden = !show;
    overlay.hidden = !show;
    if (!show) return;
    overlay.width = paper.clientWidth;
    overlay.height = paper.clientHeight;
    const lines = overlay.getContext("2d");
    const sheet = atlas.getBoundingClientRect(),
      origin = paper.getBoundingClientRect();
    const scale = paper.offsetWidth / origin.width;
    const step = (sheet.width * scale) / atlas.width;
    const gap = 2 ** Math.max(0, Math.ceil(Math.log2(36 / step)));
    const offset = [sheet.left - origin.left, sheet.top - origin.top];
    axes.forEach((bar, axis) => {
      bar.width = axis ? 20 : overlay.width;
      bar.height = axis ? overlay.height : 20;
      const c = bar.getContext("2d");
      c.fillStyle = "#a9bfd5";
      const pos = (v) => Math.round(offset[axis] * scale + step * v);
      for (let v = 0; v <= atlas.width; v += gap) {
        const p = pos(v);
        if (axis) {
          c.fillRect(15, p, 5, 1);
          c.fillText(v, 1, p - 2);
        } else {
          c.fillRect(p, 15, 1, 5);
          c.fillText(v, p + 2, 11);
        }
      }
      for (const v of guides[i][axis]) {
        const p = pos(v + 0.5);
        c.fillStyle = lines.fillStyle = "#56ebff";
        if (axis) {
          c.fillRect(0, p - 2, 20, 5);
          lines.fillRect(0, p, overlay.width, 1);
        } else {
          c.fillRect(p - 2, 0, 5, 20);
          lines.fillRect(p, 0, 1, overlay.height);
        }
      }
    });
  }
  axes.forEach((bar, axis) => {
    const pixel = (e) => {
      const rect = atlas.getBoundingClientRect();
      return Math.floor(
        ((axis ? e.clientY - rect.top : e.clientX - rect.left) * atlas.width) /
          rect.width,
      );
    };
    let target;
    bar.onpointerdown = (e) => {
      e.stopPropagation();
      bar.setPointerCapture(e.pointerId);
      const list = guides[index][axis],
        v = pixel(e);
      target = list.findIndex((a) => Math.abs(a - v) <= 2);
      if (target < 0) target = list.length;
      bar.onpointermove(e);
    };
    bar.onpointermove = (e) => {
      e.stopPropagation();
      if (!bar.hasPointerCapture(e.pointerId)) return;
      const list = guides[index][axis],
        v = pixel(e);
      if (v < 0 || v >= atlas.width) list.splice(target, 1);
      else list[target] = v;
      draw(index);
    };
  });
  $("clearGuides").onclick = () => {
    guides[index] = [[], []];
    draw(index);
  };
  function snap(point, view) {
    const grid = +$("snapGrid").value,
      n = atlas.width;
    const radius = Math.min(
      8,
      Math.ceil((6 * n) / atlas.getBoundingClientRect().width),
    );
    const nearest = (v, axis) => {
      let result = Math.min(n - 1, Math.round(v / grid) * grid),
        distance = radius;
      const lines = $("snapGuide").checked ? [...guides[index][axis]] : [];
      if ($("snapCenter").checked) lines.push(n / 2);
      for (const line of lines)
        if (Math.abs(line - v) <= distance) {
          result = line;
          distance = Math.abs(line - v);
        }
      return result;
    };
    point.x = nearest(point.x, 0);
    point.y = nearest(point.y, 1);
    if ($("snapUV").checked)
      Object.assign(
        point,
        edge(view.uv[index >> 1].mask, point.x, point.y, radius),
      );
    return point;
  }
  return { draw, snap };
}
