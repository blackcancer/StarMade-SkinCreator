import { organize } from "./organization.js";
import { defaultEffects, styled } from "./effects.js";
import { folders, hidden } from "./folders.js";
import { adjust } from "./colors.js";
import { clone, context, surface } from "./paint.js";
import { extract } from "./selection.js";
import { layer } from "./project.js";
import { t } from "./locale.js";

export function flatten(out, layers) {
  const c = context(out);
  c.clearRect(0, 0, out.width, out.height);
  c.save();
  let base = null;
  for (const l of layers) {
    if (l.reference) continue;
    if (!l.clip && !l.adjust) base = null;
    if (l.visible && !hidden(l)) {
      if (l.adjust) {
        adjust(out, l);
        continue;
      }
      c.globalAlpha = l.opacity / 100;
      c.globalCompositeOperation = l.blend || "source-over";
      let image = l.mask ? extract(l.canvas, l.mask) : l.canvas;
      if (l.clip) {
        if (!base) continue;
        image = extract(image, base);
      } else base = image;
      c.drawImage(l.fx ? styled(image, l.fx) : image, 0, 0);
    }
  }
  c.restore();
}
export function layerControls({
  stack,
  active,
  pick,
  commit,
  selection,
  alert,
}) {
  const $ = (id) => document.getElementById(id);
  let masking = null,
    source;
  const checked = new Set();
  const targets = () => stack().filter((l) => l === active() || checked.has(l));
  function locked(layers) {
    if (
      layers.some((l) => l.locked || ((l.adjust || l.item) && l !== masking))
    ) {
      alert(t("Calque verrouillé"));
      return true;
    }
    return false;
  }
  $("lockLayer").onclick = () => {
    active().locked = !active().locked;
    commit();
  };
  $("lockAlpha").onclick = () => {
    active().alphaLock = !active().alphaLock;
    commit();
  };
  $("blend").onchange = () => {
    active().blend = $("blend").value;
    commit();
  };
  const controls = Object.keys(defaultEffects);
  for (const name of controls) {
    const el = $("fx-" + name);
    el.onchange = () => {
      const l = active();
      const value =
        el.type === "checkbox"
          ? el.checked
          : el.type === "range"
            ? +el.value
            : el.value;
      l.fx = { ...defaultEffects, ...l.fx, [name]: value };
      commit();
    };
  }
  $("resetEffects").onclick = () => {
    delete active().fx;
    commit();
  };
  $("clipLayer").onchange = () => {
    active().clip = $("clipLayer").checked;
    commit();
  };
  $("mask").onclick = () => {
    const l = active();
    if (!l.mask) {
      const m = selection.get();
      if (m) l.mask = clone(m);
      else {
        l.mask = surface(l.canvas.width);
        context(l.mask).fillRect(0, 0, l.canvas.width, l.canvas.height);
      }
    }
    masking = masking === l ? null : l;
    commit();
  };
  $("removeMask").onclick = () => {
    delete active().mask;
    masking = null;
    commit();
  };
  const organization = organize(stack, active, targets, commit);
  const tree = folders(stack, active, targets, checked, pick, commit);
  $("merge").onclick = () => {
    const layers = targets();
    if (locked(layers)) return;
    const out = surface(active().canvas.width);
    flatten(out, layers);
    const pos = stack().indexOf(layers.at(-1)) - layers.length + 1;
    const keep = stack().filter((l) => !layers.includes(l));
    keep.splice(pos, 0, layer(out));
    stack().splice(0, stack().length, ...keep);
    checked.clear();
    pick(pos);
    commit();
  };
  function sync() {
    const l = active();
    for (const item of checked)
      if (!stack().includes(item)) checked.delete(item);
    if (l !== masking) masking = null;
    for (const id of [
      "lockAlpha",
      "mask",
      "removeMask",
      "blend",
      "opacity",
      "rename",
    ])
      $(id).disabled = !!l.locked;
    const params = l.fx || defaultEffects;
    for (const name of controls) {
      const el = $("fx-" + name);
      if (el.type === "checkbox") el.checked = params[name];
      else el.value = params[name];
      if (el.type === "range") el.dispatchEvent(new Event("input"));
    }
    $("effectFields").disabled = !!(l.locked || l.adjust);
    $("clipLayer").checked = !!l.clip;
    $("clipLayer").disabled = !!(
      l.locked ||
      l.adjust ||
      (!l.clip && l === stack()[0])
    );
    $("delete").disabled = !!l.locked || stack().length === 1;
    $("removeMask").disabled = l.locked || !l.mask;
    tree();
    organization.sync();
    $("merge").disabled = $("groupLayers").disabled = targets().length < 2;
    if (targets().some((item) => item.reference)) $("merge").disabled = true;
    $("blend").disabled = !!(l.adjust || l.locked);
    $("blend").value = l.blend || "source-over";
    for (const [id, on] of Object.entries({
      lockLayer: l.locked,
      lockAlpha: l.alphaLock,
      mask: masking,
    }))
      $(id).classList.toggle("on", !!on);
    $("maskTip").hidden = !masking;
  }
  return {
    sync,
    linked: organization.linked,
    masking: () => !!masking,
    locked,
    decorate(row, l, i) {
      const check = document.createElement("input");
      check.type = "checkbox";
      check.checked = checked.has(l);
      check.title = t("Sélection multiple");
      check.onclick = (e) => {
        e.stopPropagation();
        if (check.checked) checked.add(l);
        else checked.delete(l);
        sync();
      };
      row.prepend(check);
      const flags = document.createElement("small");
      flags.textContent = [
        l.folders?.map((f) => f.id).join("/"),
        l.group && "G" + l.group,
        l.locked && "🔒",
        l.alphaLock && "α",
        l.mask && "◩",
        l.item && "◇",
        l.link && "↔",
        l.reference && "◈",
        l.clip && "↳",
        l.fx && "fx",
      ]
        .filter(Boolean)
        .join(" ");
      row.append(flags);
      row.draggable = true;
      row.ondragstart = (e) => {
        source = l;
        e.dataTransfer.setData("text/plain", String(i));
      };
      row.ondragover = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };
      row.ondragend = () => {
        source = null;
      };
      row.ondrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (stack().includes(source)) {
          stack().splice(stack().indexOf(source), 1);
          stack().splice(i, 0, source);
          pick(i);
          source = null;
          commit();
        }
      };
    },
  };
}
