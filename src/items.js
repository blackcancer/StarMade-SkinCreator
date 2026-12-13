import { surface, context, paths } from "./paint.js";
import { layer } from "./project.js";
import { flatten } from "./layers.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
const shapes = ["rect", "ellipse", "circle", "polygon"];
export const editable = [...shapes, "text", "stamp", "pattern"];
function validStamp(url) {
  if (
    typeof url !== "string" ||
    url.length > 500000 ||
    !url.startsWith("data:image/png;base64,")
  )
    return false;
  const bytes = Buffer.from(url.slice(22), "base64");
  return (
    bytes.length >= 24 &&
    bytes.readUInt32BE(0) === 0x89504e47 &&
    bytes.readUInt32BE(16) <= 256 &&
    bytes.readUInt32BE(20) <= 256
  );
}
export function validItem(item, n) {
  if (item === undefined) return true;
  return !!(
    item &&
    editable.includes(item.kind) &&
    ["x", "y", "width", "height", "rotation", "sides"].every(
      (k) => Number.isInteger(item[k]) && Math.abs(item[k]) <= 512,
    ) &&
    item.width >= 1 &&
    item.height >= 1 &&
    item.sides >= 3 &&
    item.sides <= 24 &&
    ["sans-serif", "serif", "monospace"].includes(item.font) &&
    typeof item.bold === "boolean" &&
    typeof item.text === "string" &&
    item.text.length <= 40 &&
    Object.hasOwn(paths, item.motif) &&
    /^#[0-9a-f]{6}$/i.test(item.color) &&
    (item.kind !== "stamp" || validStamp(item.image)) &&
    (item.projection === undefined ||
      (Array.isArray(item.projection) &&
        item.projection.length <= 3 * n * n &&
        item.projection.length % 3 === 0 &&
        item.projection.every(
          (v, i) => Number.isInteger(v) && v >= 0 && v < (i % 3 ? 256 : n * n),
        )))
  );
}
function render(item, n, image) {
  const { kind, x, y, width: w, height: h, rotation, color, projection } = item;
  const c = surface(projection ? 256 : n),
    pen = context(c);
  pen.imageSmoothingEnabled = false;
  pen.translate(x, y);
  pen.rotate((rotation * Math.PI) / 180);
  pen.fillStyle = color;
  if (kind === "text") {
    pen.font = (item.bold ? "bold " : "") + h + "px " + item.font;
    pen.textBaseline = "middle";
    pen.textAlign = "center";
    pen.fillText(item.text, 0, 0, w);
  } else if (kind === "stamp") pen.drawImage(image, -w / 2, -h / 2, w, h);
  else if (kind === "pattern") {
    pen.scale(w / 20, h / 20);
    pen.translate(-10, -10);
    pen.fill(new Path2D(paths[item.motif]), "evenodd");
  } else if (kind === "rect") pen.fillRect(-w / 2, -h / 2, w, h);
  else if (kind === "polygon") {
    for (let i = 0; i < item.sides; i++) {
      const angle = (2 * Math.PI * i) / item.sides;
      pen.lineTo((Math.sin(angle) * w) / 2, (-Math.cos(angle) * h) / 2);
    }
    pen.fill();
  } else {
    pen.ellipse(
      0,
      0,
      w / 2,
      (kind === "circle" ? w : h) / 2,
      0,
      0,
      2 * Math.PI,
    );
    pen.fill();
  }
  if (!projection) return c;
  const pixels = pen.getImageData(0, 0, 256, 256).data;
  const out = surface(n),
    dest = context(out),
    data = dest.createImageData(n, n);
  for (let i = 0; i < projection.length; i += 3) {
    const src = 4 * (projection[i + 1] + 256 * projection[i + 2]);
    data.data.set(pixels.subarray(src, src + 4), projection[i] * 4);
  }
  dest.putImageData(data, 0, 0);
  return out;
}
export function itemTools({
  stack,
  active,
  select,
  commit,
  preview,
  alert,
  state,
}) {
  const dialog = $("itemDialog");
  const fields = {
    x: "itemX",
    y: "itemY",
    width: "itemWidth",
    height: "itemHeight",
    rotation: "itemRotation",
    sides: "itemSides",
    color: "itemColor",
    text: "itemText",
    font: "itemFont",
    motif: "itemMotif",
  };
  function open(item, image, edit) {
    const list = stack(),
      n = active().canvas.width;
    const { view, index } = state();
    const draft = layer(surface(n));
    for (const [k, id] of Object.entries(fields)) $(id).value = item[k];
    $("itemBold").checked = item.bold;
    $("itemShape").value = item.kind;
    $("itemShape").parentElement.hidden = !shapes.includes(item.kind);
    $("itemMotif").parentElement.hidden = item.kind !== "pattern";
    $("textFields").hidden = item.kind !== "text";
    $("itemColor").parentElement.hidden = item.kind === "stamp";
    const value = { ...item };
    const insertion = list.indexOf(active()) + 1;
    const draw = () => {
      for (const [k, id] of Object.entries(fields)) {
        const field = $(id);
        value[k] =
          field.type === "number"
            ? Math.min(
                +field.max,
                Math.max(+field.min, Math.round(+field.value)),
              )
            : field.value;
      }
      value.bold = $("itemBold").checked;
      value.kind = $("itemShape").value || item.kind;
      $("itemSides").parentElement.hidden = value.kind !== "polygon";
      draft.canvas = render(value, n, image);
      const layers = edit
        ? list.map((l) => (l === active() ? { ...l, canvas: draft.canvas } : l))
        : [...list.slice(0, insertion), draft, ...list.slice(insertion)];
      const map = surface(n);
      flatten(map, layers);
      context($("atlas")).clearRect(0, 0, n, n);
      context($("atlas")).drawImage(map, 0, 0);
      view?.imprint(index, map);
      const thumb = $("itemPreview");
      thumb.width = thumb.height = n;
      context(thumb).drawImage(draft.canvas, 0, 0);
      $("applyItem").disabled = !draft.canvas
        .getContext("2d")
        .getImageData(0, 0, n, n)
        .data.some((v, i) => i % 4 === 3 && v > 0);
    };
    dialog.oninput = draw;
    dialog.oncancel = preview;
    $("discardItem").onclick = () => {
      dialog.close();
      preview();
    };
    $("applyItem").onclick = () => {
      dialog.close();
      if (edit) Object.assign(active(), { canvas: draft.canvas, item: value });
      else {
        draft.item = value;
        const i = insertion;
        list.splice(i, 0, draft);
        select(i);
      }
      commit();
    };
    dialog.showModal();
    draw();
  }
  $("placeItem").onclick = () => $("placeItem").classList.toggle("on");
  $("editItem").onclick = async () => {
    const { item } = active();
    let image;
    if (item.kind === "stamp") {
      image = new Image();
      image.src = item.image;
      try {
        await image.decode();
      } catch {
        return alert(t("Tampon PNG invalide"));
      }
    }
    open(item, image, true);
  };
  $("rasterItem").onclick = () => {
    delete active().item;
    commit();
  };
  return {
    sync() {
      $("editItem").disabled = $("rasterItem").disabled =
        !active().item || !!active().locked;
    },
    place(point, flat, position, o) {
      if (stack().length >= 32) return alert(t("Maximum 32 calques"));
      if (o.tool === "stamp" && !o.image.naturalWidth)
        return alert(t("Tampon PNG invalide"));
      $("placeItem").classList.remove("on");
      const { view, index } = state();
      const size = flat ? Math.max(o.size, 16) : 64;
      const item = {
        kind: o.tool,
        x: flat ? point.x : 128,
        y: flat ? point.y : 128,
        width: o.tool === "text" ? size * 3 : size,
        height: size,
        rotation: 0,
        color: o.color,
        font: o.font,
        bold: o.bold,
        text: o.text,
        motif: o.motif,
        sides: o.sides,
      };
      if (o.tool === "stamp") {
        item.image = o.image.src;
        const ratio = o.image.naturalWidth / o.image.naturalHeight;
        item.width = Math.max(1, Math.round(size * Math.min(1, ratio)));
        item.height = Math.max(1, Math.round(size * Math.min(1, 1 / ratio)));
      }
      if (!flat) item.projection = view.project(index >> 1, ...position);
      open(item, o.image, false);
    },
  };
}
