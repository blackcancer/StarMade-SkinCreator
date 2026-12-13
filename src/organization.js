import { hidden } from "./folders.js";
const $ = (id) => document.getElementById(id);
const tags = {
  red: "#f87171",
  yellow: "#fbbf24",
  green: "#34d399",
  blue: "#60a5fa",
};
export function tagValid(tag) {
  return tag === undefined || Object.hasOwn(tags, tag);
}
export function organize(stack, active, targets, commit) {
  const inputs = [
    "filterName",
    "filterColor",
    "filterType",
    "filterVisible",
  ].map($);
  const [name, color, kind, visible] = inputs;
  function apply() {
    const list = stack();
    for (const [index, row] of [...$("layers").children].reverse().entries()) {
      const l = list[index];
      const type = l.reference
        ? "reference"
        : l.adjust
          ? "adjust"
          : l.item
            ? "item"
            : "paint";
      const visibility = l.visible && !hidden(l) ? "visible" : "hidden";
      row.hidden =
        !row
          .querySelector("span")
          .textContent.toLowerCase()
          .includes(name.value.trim().toLowerCase()) ||
        !!(
          (color.value && color.value !== l.tag) ||
          (kind.value && kind.value !== type) ||
          (visible.value && visible.value !== visibility)
        );
      row.style.borderLeftColor = tags[l.tag] || "";
    }
  }
  for (const input of inputs) input.oninput = apply;
  $("resetFilters").onclick = () => {
    for (const input of inputs) input.value = "";
    apply();
  };
  $("referenceLayer").onchange = () => {
    active().reference = $("referenceLayer").checked;
    if (active().reference && $("solid").classList.contains("on"))
      $("split").click();
    commit();
  };
  $("tagColor").onchange = () => {
    active().tag = $("tagColor").value || undefined;
    commit();
  };
  function linked() {
    const link = active().link;
    return link ? stack().filter((l) => l.link === link) : [active()];
  }
  $("linkLayers").onclick = () => {
    const next = 1 + Math.max(0, ...stack().map((l) => l.link || 0));
    for (const l of targets()) l.link = next;
    commit();
  };
  $("unlinkLayers").onclick = () => {
    for (const l of linked()) delete l.link;
    commit();
  };
  function sync() {
    apply();
    const l = active();
    $("tagColor").value = l.tag || "";
    $("referenceLayer").checked = !!l.reference;
    $("referenceLayer").disabled = !!(l.adjust || l.locked);
    $("linkLayers").disabled =
      targets().length < 2 ||
      targets().some((item) => item.adjust || item.item);
    $("unlinkLayers").disabled = !l.link;
  }
  return { linked, sync };
}
