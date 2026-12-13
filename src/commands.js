import { collection } from "./presets.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
const normalize = (s) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
export function commandTools(alert) {
  const { items, persist } = collection("skin-commands", alert);
  const defaults = [
    "pen",
    "erase",
    "pick",
    "fill",
    "line",
    "rect",
    "hand",
    "reset",
  ];
  const favorites = new Set(items.get("pinned"));
  const slots = items.get("slots") || [...defaults];
  const menu = $("commandDialog"),
    query = $("commandQuery"),
    list = $("commandList");
  const title = (button) =>
    (button.dataset.tipLabel || button.title || button.textContent).trim();
  function entry(id, dialog) {
    const b = document.createElement("button"),
      target = $(id);
    b.dataset.id = id;
    b.textContent = b.title = title(target);
    b.disabled = target.disabled;
    b.onclick = () => {
      dialog?.close();
      target.click();
    };
    return b;
  }
  function pins() {
    $("pinned").replaceChildren(...Array.from(favorites, (id) => entry(id)));
  }
  function store() {
    items.set("pinned", [...favorites]);
    items.set("slots", slots);
    persist();
    pins();
  }
  function results() {
    list.replaceChildren();
    const q = normalize(query.value.trim());
    for (const cmd of document.querySelectorAll(
      "nav button[id],main button[id]",
    )) {
      const label = title(cmd);
      if (
        !label ||
        !normalize(label).includes(q) ||
        cmd.closest("#layers,#pinned,#tiles,#factions") ||
        ["stopPresent", "commandButton"].includes(cmd.id)
      )
        continue;
      const id = cmd.id,
        row = document.createElement("div"),
        pin = document.createElement("button"),
        slot = document.createElement("select");
      row.dataset.id = id;
      pin.title = t("Épingler");
      pin.textContent = favorites.has(id) ? "★" : "☆";
      pin.onclick = () => {
        if (favorites.has(id)) favorites.delete(id);
        else favorites.add(id);
        store();
        results();
      };
      slot.title = t("Menu radial");
      slot.add(new Option("—", ""));
      slots.forEach((value, i) =>
        slot.add(new Option(i + 1, i, false, value === id)),
      );
      slot.onchange = () => {
        const prev = slots.indexOf(id);
        if (prev >= 0)
          slots[prev] = slot.value === "" ? null : slots[+slot.value];
        if (slot.value !== "") slots[+slot.value] = id;
        store();
        results();
      };
      row.append(entry(id, menu), slot, pin);
      list.append(row);
    }
  }
  $("commandButton").onclick = () => {
    query.value = "";
    results();
    menu.showModal();
    query.focus();
  };
  $("closeCommands").onclick = () => menu.close();
  query.oninput = results;
  query.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      list.querySelector("button[data-id]:enabled")?.click();
    }
  };
  const radial = $("radial");
  $("radialButton").onclick = () => {
    radial.replaceChildren(
      ...slots.flatMap((id, i) => {
        if (!id) return [];
        const b = entry(id, radial);
        b.style.left = 50 + 35 * Math.sin((i * Math.PI) / 4) + "%";
        b.style.top = 50 - 35 * Math.cos((i * Math.PI) / 4) + "%";
        return b;
      }),
    );
    radial.showModal();
  };
  $("focusMode").onclick = () => document.body.classList.toggle("focused");
  const context = $("contextList");
  for (const dialog of [context, radial])
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
  function show(x, y, ids) {
    context.replaceChildren(...ids.map((id) => entry(id, context)));
    context.showModal();
    const scale = +document.body.style.zoom;
    context.style.left =
      Math.max(
        0,
        Math.min(x / scale, innerWidth / scale - context.offsetWidth),
      ) + "px";
    context.style.top =
      Math.max(
        0,
        Math.min(y / scale, innerHeight / scale - context.offsetHeight),
      ) + "px";
  }
  $("layers").oncontextmenu = (e) => {
    e.preventDefault();
    const row = e.target.closest("#layers>div");
    if (row) {
      row.click();
      show(e.clientX, e.clientY, [
        "rename",
        "duplicate",
        "lockLayer",
        "lockAlpha",
        "delete",
      ]);
    }
  };
  $("locale").addEventListener("change", pins);
  pins();
  return {
    pins,
    texture(x, y, selection) {
      show(
        x,
        y,
        selection
          ? [
              "copyArea",
              "cutArea",
              "duplicateArea",
              "freeTransform",
              "invertArea",
              "deselect",
            ]
          : ["areaAll", "pasteArea", "pick", "openColors", "png"],
      );
    },
  };
}
