import { Color, SRGBColorSpace } from "three";
import { context } from "./paint.js";
import { bank } from "./presets.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (values) =>
  "#" + values.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
const hsl = (h, s, l) =>
  "#" + new Color().setHSL(h, s, l, SRGBColorSpace).getHexString();
export const defaults = {
  toneHue: 0,
  saturation: 0,
  contrast: 0,
  brightness: 0,
  gamma: 100,
};
const valid = (color) => /^#[0-9a-f]{6}$/i.test(color);
export function paletteOK(list) {
  return (
    Array.isArray(list) &&
    list.length > 0 &&
    list.length <= 256 &&
    list.every(valid)
  );
}
export function validAdjustment(a) {
  return (
    a === undefined ||
    (!!a &&
      (paletteOK(a.palette) ||
        (Object.keys(defaults).every(
          (k) => Number.isFinite(a[k]) && Math.abs(a[k]) <= 300,
        ) &&
          a.gamma > 0 &&
          !a.palette)))
  );
}
export function adjust(canvas, layer) {
  const c = context(canvas),
    n = canvas.width,
    image = c.getImageData(0, 0, n, n),
    d = image.data;
  const mask = layer.mask && context(layer.mask).getImageData(0, 0, n, n).data;
  const a = layer.adjust,
    palette = a.palette?.map(rgb),
    lookup = new Map(),
    tone = new Color(),
    out = {};
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const weight = (layer.opacity / 100) * (mask ? mask[i + 3] / 255 : 1);
    // Cache the unblended colour only. Mask coverage varies per pixel.
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let result = lookup.get(key);
    if (!result) {
      if (palette) {
        let best = Infinity;
        for (const entry of palette) {
          const distance =
            (entry[0] - d[i]) ** 2 +
            (entry[1] - d[i + 1]) ** 2 +
            (entry[2] - d[i + 2]) ** 2;
          if (distance < best) {
            best = distance;
            result = entry;
          }
        }
      } else {
        tone.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255).getHSL(out);
        tone.setHSL(out.h + a.toneHue / 360, out.s + a.saturation / 100, out.l);
        result = [tone.r, tone.g, tone.b].map(
          (x) =>
            255 *
            Math.max(
              0,
              Math.min(
                1,
                (x - 0.5) * (1 + a.contrast / 100) + 0.5 + a.brightness / 100,
              ),
            ) **
              (100 / a.gamma),
        );
      }
      lookup.set(key, result);
    }
    for (let k = 0; k < 3; k++) d[i + k] += (result[k] - d[i + k]) * weight;
  }
  c.putImageData(image, 0, 0);
}
function dominant(canvas) {
  const d = context(canvas).getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  ).data;
  const counts = new Map();
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3]) {
      const code = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
      counts.set(code, (counts.get(code) || 0) + 1);
    }
  return [...counts]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16)
    .map(([code]) => "#" + code.toString(16).padStart(6, "0"));
}
export function colorLab({
  color,
  alert,
  current,
  download,
  add,
  active,
  preview,
  commit,
}) {
  const dialog = $("colorLab"),
    recent = [];
  let sample = [],
    limit = false;
  function swatches(id, colors) {
    $(id).replaceChildren(
      ...colors.map((code) => {
        const b = document.createElement("button");
        b.style.backgroundColor = b.title = code;
        b.setAttribute("aria-label", code);
        b.onclick = () => sync(code);
        return b;
      }),
    );
  }
  const rows = [
    ["red", "green", "blue"],
    ["angleV", "satV", "valueV"],
    ["angleH", "satH", "lightH"],
  ];
  function sync(code) {
    color(code);
    $("labHex").value = $("color").value;
    $("labColor").style.backgroundColor = code;
    const { h, s, l } = new Color(code).getHSL({}, SRGBColorSpace),
      v = l + s * Math.min(l, 1 - l);
    const fields = [
      rgb(code),
      [360 * h, 100 * (v ? 2 * (1 - l / v) : 0), 100 * v],
      [360 * h, 100 * s, 100 * l],
    ];
    rows.forEach((ids, i) =>
      ids.forEach((id, j) => ($(id).value = Math.round(fields[i][j]))),
    );
    swatches(
      "harmony",
      [0.5, 1 / 3, 2 / 3, -1 / 12, 1 / 12].map((offset) =>
        hsl(h + offset, s, l),
      ),
    );
    swatches(
      "shades",
      Array.from({ length: 9 }, (_, i) => hsl(h, s, (i + 1) / 10)),
    );
  }
  rows.forEach((ids, i) => {
    for (const id of ids)
      $(id).onchange = () => {
        const [x, y, z] = ids.map((key) =>
          Math.min(+$(key).max, Math.max(0, +$(key).value)),
        );
        if (i === 0) return sync(hex([x, y, z]));
        const s = y / 100,
          l = z / 100;
        if (i === 2) return sync(hsl(x / 360, s, l));
        const light = l * (1 - s / 2);
        sync(
          hsl(x / 360, (l - light) / (Math.min(light, 1 - light) || 1), light),
        );
      };
  });
  $("labHex").onchange = () =>
    sync(valid($("labHex").value) ? $("labHex").value : $("color").value);
  function show(list) {
    sample = list;
    swatches("paletteSample", list);
    for (const id of ["exportPalette", "mapColors", "savePalette"])
      $(id).disabled = !sample.length;
    $("mapColors").disabled = limit || !sample.length;
  }
  bank("Palette", alert, () => sample, show);
  $("openColors").onclick = () => {
    sync($("color").value);
    swatches("recentInk", recent);
    show(sample);
    dialog.showModal();
  };
  $("labClose").onclick = () => dialog.close();
  $("labAdd").onclick = () =>
    show([...new Set([$("color").value, ...sample])].slice(0, 256));
  $("extractColors").onclick = () => show(dominant(current()));
  $("exportPalette").onclick = () =>
    download(JSON.stringify(sample), ".palette.json");
  $("paletteFile").onchange = async (e) => {
    try {
      const list = JSON.parse(await e.target.files[0].text());
      if (!paletteOK(list)) throw Error();
      show(list);
      $("paletteError").textContent = "";
    } catch {
      $("paletteError").textContent = t("Palette invalide");
    }
    e.target.value = "";
  };
  $("mapColors").onclick = () => {
    dialog.close();
    add({ palette: sample });
  };
  $("addCorrection").onclick = () => add({ ...defaults });
  $("resetCorrection").onclick = () => {
    active().adjust = { ...defaults };
    commit();
  };
  for (const id of Object.keys(defaults)) {
    $(id).oninput = () => {
      active().adjust = { ...active().adjust, [id]: +$(id).value };
      $(id + "Value").textContent = $(id).value;
      preview();
    };
    $(id).onchange = commit;
  }
  return {
    use(code) {
      recent.splice(
        0,
        recent.length,
        ...[...new Set([code, ...recent])].slice(0, 16),
      );
    },
    update(full) {
      limit = full;
      $("mapColors").disabled = full || !sample.length;
      $("addCorrection").disabled = full;
      const l = active();
      $("corrections").hidden = !l.adjust || !!l.adjust.palette;
      $("corrections").disabled = !!l.locked;
      if (!$("corrections").hidden)
        for (const id of Object.keys(defaults)) {
          const field = $(id);
          field.value = l.adjust[id];
          field.style.setProperty(
            "--progress",
            (100 * (field.value - field.min)) / (field.max - field.min) + "%",
          );
          $(id + "Value").textContent = field.value;
        }
    },
  };
}
