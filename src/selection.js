import { surface, clone, context, constrain } from "./paint.js";

export function selectionPath(n, tool, start) {
  const path = new Path2D();
  path.moveTo(start.x, start.y);
  return (point) => {
    const mask = surface(n),
      c = context(mask);
    if (tool === "marquee")
      c.fillRect(
        Math.min(point.x, start.x),
        Math.min(point.y, start.y),
        Math.abs(point.x - start.x) + 1,
        Math.abs(point.y - start.y) + 1,
      );
    else {
      path.lineTo(point.x, point.y);
      c.fill(path);
    }
    return mask;
  };
}
export function bounds(mask) {
  const n = mask.width,
    data = context(mask).getImageData(0, 0, n, n).data;
  let left = n,
    top = n,
    right = -1,
    bottom = -1;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      if (data[4 * (y * n + x) + 3] >= 128) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
      }
    }
  if (right >= 0)
    return { left, top, width: right - left + 1, height: bottom - top + 1 };
}
export function extract(canvas, mask) {
  const result = clone(canvas),
    c = context(result);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(mask, 0, 0);
  return result;
}
function transform(source, size, box, op, params) {
  const result = surface(size),
    c = context(result);
  const x = box.left + box.width / 2,
    y = box.top + box.height / 2;
  c.imageSmoothingEnabled = false;
  c.translate(x, y);
  if (op === "moveArea") c.translate(params.dx, params.dy);
  if (op === "resizeArea") c.scale(params.scale, params.scale);
  if (op === "rotateArea") c.rotate(Math.PI / 2);
  if (op === "flipX") c.scale(-1, 1);
  if (op === "flipY") c.scale(1, -1);
  c.drawImage(source, -x, -y);
  return result;
}
export function selectionEditor(overlay, update) {
  let mask, clipboard, area;
  const controls = [
    "freeTransform",
    "expandArea",
    "shrinkArea",
    "saveArea",
    "outlineInside",
    "outlineOutside",
    "invertArea",
    "copyArea",
    "cutArea",
    "duplicateArea",
    "moveArea",
    "resizeArea",
    "rotateArea",
    "flipX",
    "flipY",
    "deselect",
    "makeEmission",
  ];
  function set(next) {
    mask = next;
    overlay.width = overlay.height = next?.width || 1;
    area = next && bounds(next);
    if (area) {
      const c = context(overlay);
      c.drawImage(next, 0, 0);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = "#49cfff42";
      c.fillRect(0, 0, next.width, next.width);
      c.globalCompositeOperation = "source-over";
      c.setLineDash([2, 2]);
      c.strokeStyle = "white";
      c.strokeRect(
        area.left + 0.5,
        area.top + 0.5,
        area.width - 1,
        area.height - 1,
      );
    } else mask = null;
    document.getElementById("regionSize").textContent = area
      ? area.width + " × " + area.height
      : "";
    if (!area) document.getElementById("freeTransform").classList.remove("on");
    overlay.dispatchEvent(new Event("selectionchange"));
    for (const key of controls) document.getElementById(key).disabled = !mask;
    document.getElementById("pasteArea").disabled = !clipboard;
  }
  set(null);
  return {
    set,
    get: () => mask,
    area: () => area,

    operate(op, canvas, params) {
      const n = canvas.width,
        base = clone(canvas),
        c = context(canvas);
      const source =
        op === "pasteArea" ? clipboard : { image: extract(base, mask), mask };
      if (op === "copyArea" || op === "cutArea") {
        clipboard = source;
        set(mask);
        if (op === "copyArea") return;
      }
      if (!["pasteArea", "duplicateArea"].includes(op)) {
        c.save();
        c.globalCompositeOperation = "destination-out";
        c.drawImage(mask, 0, 0);
        c.restore();
      }
      if (op !== "cutArea") {
        const area = bounds(source.mask);
        // Keep a pasted crop on the canvas when copying between body and helmet.
        if (op === "pasteArea") {
          params.dx = Math.min(0, n - area.left - area.width);
          params.dy = Math.min(0, n - area.top - area.height);
          op = "moveArea";
        }
        const moved = transform(source.mask, n, area, op, params);
        if (!bounds(moved)) {
          c.clearRect(0, 0, n, n);
          c.drawImage(base, 0, 0);
          return;
        }
        c.drawImage(transform(source.image, n, area, op, params), 0, 0);
        for (const other of params.layers || []) {
          if (other.canvas === canvas) continue;
          const original = clone(other.canvas),
            dest = context(other.canvas);
          dest.save();
          dest.globalCompositeOperation = "destination-out";
          dest.drawImage(mask, 0, 0);
          dest.restore();
          dest.drawImage(
            transform(extract(original, mask), n, area, op, params),
            0,
            0,
          );
          constrain(other.canvas, original, {
            ...params,
            alphaLock: other.alphaLock,
          });
        }
        set(moved);
      }
      constrain(canvas, base, params);
      update();
    },
  };
}
