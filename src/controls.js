const $ = (id) => document.getElementById(id);
function display(range) {
  const pct = (100 * (range.value - range.min)) / (range.max - range.min);
  range.style.setProperty("--progress", pct + "%");
  const field = $(range.id + "Field");
  if (field) {
    field.value = range.value;
    field.disabled = range.disabled;
  }
}
export function controls() {
  for (const range of document.querySelectorAll('input[type="range"]')) {
    range.addEventListener("input", () => display(range));
    display(range);
  }
  for (const id of [
    "size",
    "alpha",
    "opacity",
    "power",
    "exposure",
    "radiance",
    "halo",
    "attenuation",
  ]) {
    const range = $(id),
      field = $(id + "Field");
    field.min = range.min;
    field.max = range.max;
    field.onfocus = () => field.select();
    field.onchange = () => {
      if (field.value === "") return display(range);
      // The range applies its own bounds and step before the edit is committed.
      range.value = field.value;
      range.dispatchEvent(new Event("input"));
      range.dispatchEvent(new Event("change"));
    };
    field.onkeydown = (e) => {
      if (e.key === "Escape") display(range);
      if (["Enter", "Escape"].includes(e.key)) field.blur();
    };
  }
  for (const toggle of document.querySelectorAll(".fold")) {
    toggle.onclick = () =>
      toggle.setAttribute(
        "aria-expanded",
        toggle.getAttribute("aria-expanded") !== "true",
      );
  }
  return () => display($("opacity"));
}
