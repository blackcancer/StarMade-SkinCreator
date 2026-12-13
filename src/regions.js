import { clone, context, surface, constrain } from "./paint.js";
import { bounds, extract } from "./selection.js";
const $ = (id) => document.getElementById(id);

export function difference(outer, inner) {
  const result = clone(outer);
  const c = context(result);
  c.globalCompositeOperation = "destination-out";
  c.drawImage(inner, 0, 0);
  return result;
}
function solid(n) {
  const mask = surface(n);
  context(mask).fillRect(0, 0, n, n);
  return mask;
}

// Two one-dimensional passes keep the cost linear in brush radius.
// Outside the texture is always empty, including during erosion.
export function grow(mask, radius, expand) {
  const n = mask.width;
  let pixels = context(mask).getImageData(0, 0, n, n);
  for (const horizontal of [true, false]) {
    const result = new ImageData(n, n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        let v = expand ? 0 : 255;
        for (let d = -radius; d <= radius; d++) {
          const a = horizontal ? x + d : x,
            b = horizontal ? y : y + d;
          const alpha =
            a < 0 || b < 0 || a >= n || b >= n
              ? 0
              : pixels.data[4 * (b * n + a) + 3];
          v = expand ? Math.max(alpha, v) : Math.min(alpha, v);
        }
        result.data[4 * (y * n + x) + 3] = v;
      }
    pixels = result;
  }
  const result = surface(n);
  context(result).putImageData(pixels, 0, 0);
  return result;
}
export function combine(original, part, mode) {
  if (mode === "subtract") return difference(original, part);
  if (mode === "add") {
    const next = clone(original);
    context(next).drawImage(part, 0, 0);
    return next;
  }
  return part;
}
export function regionTools({
  selection,
  active,
  project,
  index,
  commit,
  preview,
  linked,
  locked,
  protection,
  flat,
}) {
  const library = $("savedAreas"),
    name = $("areaName"),
    box = $("transformBox");
  const getProject = () => project().areas;
  const set = selection.set;
  const radius = () =>
    Math.min(32, Math.max(1, Math.round(+$("borderWidth").value)));
  function list() {
    const previous = library.value;
    library.replaceChildren();
    for (const entry of getProject())
      if (entry.map === index())
        library.add(
          new Option(entry.name, entry.name, false, entry.name === previous),
        );
    $("recallArea").disabled = $("deleteArea").disabled = !library.length;
  }
  $("areaAll").onclick = () => set(solid(active().canvas.width));
  $("invertArea").onclick = () =>
    set(difference(solid(active().canvas.width), selection.get()));
  for (const id of ["expandArea", "shrinkArea"])
    $(id).onclick = () =>
      set(grow(selection.get(), radius(), id === "expandArea"));
  for (const id of ["outlineInside", "outlineOutside"])
    $(id).onclick = () => {
      const l = active();
      if (locked([l])) return;
      const mask = selection.get(),
        outside = id === "outlineOutside";
      const changed = grow(mask, radius(), outside);
      const ring = outside
        ? difference(changed, mask)
        : difference(mask, changed);
      const paint = context(ring);
      paint.globalCompositeOperation = "source-in";
      paint.fillStyle = $("color").value;
      paint.fillRect(0, 0, mask.width, mask.width);
      const base = clone(l.canvas),
        c = context(l.canvas);
      c.save();
      c.globalAlpha = +$("alpha").value / 100;
      c.drawImage(ring, 0, 0);
      c.restore();
      constrain(l.canvas, base, {
        alphaLock: l.alphaLock,
        protection: protection(),
      });
      commit();
    };
  const find = (key) =>
    getProject().findIndex(
      (entry) => entry.map === index() && entry.name === key,
    );
  $("saveArea").onclick = () => {
    const key = name.value.trim();
    if (!key) {
      name.focus();
      return;
    }
    const pos = find(key);
    if (pos === -1 && getProject().length >= 64) {
      name.setCustomValidity($("areaLimit").textContent);
      name.reportValidity();
      return;
    }
    const entry = { map: index(), name: key, mask: clone(selection.get()) };
    if (pos < 0) getProject().push(entry);
    else getProject()[pos] = entry;
    commit();
    library.value = key;
  };
  name.oninput = () => name.setCustomValidity("");
  $("recallArea").onclick = () => {
    const entry = getProject()[find(library.value)];
    set(clone(entry.mask));
    name.value = entry.name;
  };
  $("deleteArea").onclick = () => {
    getProject().splice(find(library.value), 1);
    commit();
  };
  let gesture;
  function position() {
    const enabled = $("freeTransform").classList.contains("on");
    const area = selection.area();
    box.hidden = !enabled || !area;
    if (!box.hidden) {
      const n = active().canvas.width;
      for (const key of ["left", "top", "width", "height"])
        box.style[key] = (area[key] * 100) / n + "%";
    }
  }
  $("freeTransform").onclick = () => {
    if ($("freeTransform").classList.toggle("on")) flat();
    position();
  };
  box.onpointerdown = (e) => {
    e.stopPropagation();
    const layers = linked();
    if (locked(layers)) return;
    const area = selection.area(),
      mask = selection.get();
    const step = $("atlas").getBoundingClientRect().width / mask.width;
    const rect = box.getBoundingClientRect();
    const angle = (event) =>
      Math.atan2(
        event.clientY - rect.top - rect.height / 2,
        event.clientX - rect.left - rect.width / 2,
      );
    const sources = layers.map(({ canvas, alphaLock }) => {
      const base = clone(canvas);
      return {
        base,
        canvas,
        alphaLock,
        c: context(canvas),
        ink: extract(base, mask),
        background: difference(base, mask),
      };
    });
    const handle = e.target.id;
    function restore() {
      for (const { canvas, c, base } of sources) {
        c.clearRect(0, 0, canvas.width, canvas.height);
        c.drawImage(base, 0, 0);
      }
      set(mask);
      preview();
    }
    gesture = {
      restore,
      move(event) {
        const dx = Math.round((event.clientX - e.clientX) / step),
          dy = Math.round((event.clientY - e.clientY) / step);
        const matrix = new DOMMatrix();
        const cx = area.left + area.width / 2,
          cy = area.top + area.height / 2;
        if (handle === "turnHandle") {
          const degrees = ((angle(event) - angle(e)) * 180) / Math.PI;
          matrix
            .translateSelf(cx, cy)
            .rotateSelf(
              event.shiftKey ? Math.round(degrees / 15) * 15 : degrees,
            )
            .translateSelf(-cx, -cy);
        } else if (handle === "transformBox") matrix.translateSelf(dx, dy);
        else {
          const west = handle.endsWith("W"),
            north = handle.startsWith("scaleN");
          const x = area.left + (west ? area.width : 0),
            y = area.top + (north ? area.height : 0);
          const sx = Math.max(1, area.width + (west ? -dx : dx)) / area.width;
          const sy =
            Math.max(1, area.height + (north ? -dy : dy)) / area.height;
          matrix
            .translateSelf(x, y)
            .scaleSelf(sx, event.shiftKey ? sx : sy)
            .translateSelf(-x, -y);
        }
        function apply(dest, image) {
          dest.save();
          dest.imageSmoothingEnabled = false;
          dest.setTransform(matrix);
          dest.drawImage(image, 0, 0);
          dest.restore();
        }
        const moved = surface(mask.width);
        apply(context(moved), mask);
        if (!bounds(moved)) return restore();
        for (const { canvas, c, base, ink, background, alphaLock } of sources) {
          c.clearRect(0, 0, canvas.width, canvas.height);
          c.drawImage(background, 0, 0);
          apply(c, ink);
          constrain(canvas, base, {
            alphaLock,
            protection: protection(),
          });
        }
        set(moved);
        preview();
      },
    };
    box.setPointerCapture(e.pointerId);
  };
  box.onpointermove = (e) => {
    e.stopPropagation();
    gesture?.move(e);
  };
  box.onlostpointercapture = () => {
    if (gesture) {
      gesture = null;
      commit();
    }
  };
  function cancel() {
    gesture?.restore();
    gesture = null;
  }
  box.onpointercancel = cancel;
  return { list, position, cancel, busy: () => !!gesture };
}
