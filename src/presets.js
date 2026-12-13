import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function collection(key, alert) {
  let items;
  try {
    items = new Map(JSON.parse(localStorage.getItem(key)));
  } catch {
    items = new Map();
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify([...items]));
    } catch {
      alert(t("Stockage indisponible"));
    }
  }
  return { items, persist };
}
export const banks = new Map();
export function bank(kind, alert, read, write) {
  const { items, persist } = collection("skin-" + kind, alert);
  const list = $("saved" + kind + (kind === "Brush" ? "es" : "s")),
    name = $(kind.toLowerCase() + "Name"),
    load = $("load" + kind),
    remove = $("remove" + kind);
  function sync() {
    list.replaceChildren();
    for (const key of items.keys()) list.add(new Option(key, key));
    load.disabled = remove.disabled = !list.length;
  }
  if (kind !== "Layout") banks.set(kind, { items, sync });
  sync();
  list.onchange = () => (name.value = list.value);
  $("save" + kind).onclick = () => {
    const key = name.value.trim();
    if (!key) return name.focus();
    items.set(key, read());
    sync();
    list.value = key;
    persist();
  };
  load.onclick = () => {
    name.value = list.value;
    return write(items.get(list.value));
  };
  remove.onclick = () => {
    items.delete(list.value);
    sync();
    persist();
  };
}
export function brushes(alert, select) {
  const preview = $("stampPreview"),
    file = $("stampFile");
  file.onchange = async () => {
    try {
      const data = await file.files[0].arrayBuffer();
      const v = new DataView(data);
      if (
        v.getUint32(0) !== 0x89504e47 ||
        Math.max(v.getUint32(16), v.getUint32(20)) > 2048
      )
        throw Error();
      const image = await createImageBitmap(new Blob([data]));
      const canvas = document.createElement("canvas"),
        ratio = Math.min(1, 256 / Math.max(image.width, image.height));
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));
      canvas
        .getContext("2d")
        .drawImage(image, 0, 0, canvas.width, canvas.height);
      image.close();
      preview.src = canvas.toDataURL();
      await preview.decode();
    } catch {
      alert(t("Tampon PNG invalide"));
    }
    file.value = "";
  };
  const fields = [
    "size",
    "alpha",
    "brushShape",
    "hardness",
    "ratio",
    "stabilize",
    "pressure",
    "motif",
    "lettering",
    "typeface",
    "material",
    "strength",
    "tolerance",
    "sides",
    "matrix",
    "level",
  ];
  bank(
    "Brush",
    alert,
    () => ({
      tool: $("brushTool").value,
      bold: $("boldText").checked,
      values: fields.map((id) => $(id).value),
      image: $("brushTool").value === "stamp" ? preview.src : "",
    }),
    async (preset) => {
      if (preset.image) {
        preview.src = preset.image;
        await preview.decode();
      }
      fields.forEach((id, i) => {
        const el = $(id);
        el.value = preset.values[i] ?? el.value;
        el.dispatchEvent(new Event("input"));
      });
      $("brushShape").onchange();
      $("motif").onchange();
      $("boldText").checked = preset.bold;
      select(preset.tool);
    },
  );
}
