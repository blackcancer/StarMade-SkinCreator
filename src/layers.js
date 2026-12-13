import { clone, context, surface } from "./paint.js";
import { extract } from "./selection.js";
import { layer } from "./project.js";
import { t } from "./locale.js";

export function flatten(out, layers) {
  const c = context(out);
  c.clearRect(0, 0, out.width, out.height);
  c.save();
  for (const l of layers) {
    if (l.visible && !l.groupHidden) {
      c.globalAlpha = l.opacity / 100;
      c.globalCompositeOperation = l.blend || "source-over";
      c.drawImage(l.mask ? extract(l.canvas, l.mask) : l.canvas, 0, 0);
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
  const members = () => stack().filter((l) => l.group === active().group);
  const targets = () => stack().filter((l) => l === active() || checked.has(l));
  function locked(layers) {
    if (layers.some((l) => l.locked)) {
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
  $("groupLayers").onclick = () => {
    const group = 1 + Math.max(...stack().map((l) => l.group || 0));
    for (const l of targets()) {
      l.group = group;
      l.groupHidden = false;
    }
    checked.clear();
    commit();
  };
  $("groupEye").onclick = () => {
    const hidden = !active().groupHidden;
    for (const l of members()) l.groupHidden = hidden;
    commit();
  };
  $("ungroup").onclick = () => {
    for (const l of members()) {
      delete l.group;
      delete l.groupHidden;
    }
    commit();
  };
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
    $("delete").disabled = !!l.locked || stack().length === 1;
    $("removeMask").disabled = l.locked || !l.mask;
    $("groupEye").disabled = $("ungroup").disabled = !l.group;
    $("merge").disabled = $("groupLayers").disabled = targets().length < 2;
    $("blend").value = l.blend || "source-over";
    for (const [id, on] of Object.entries({
      lockLayer: l.locked,
      lockAlpha: l.alphaLock,
      mask: masking,
      groupEye: l.groupHidden,
    }))
      $(id).classList.toggle("on", !!on);
    $("maskTip").hidden = !masking;
  }
  return {
    sync,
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
        l.group && "G" + l.group,
        l.locked && "🔒",
        l.alphaLock && "α",
        l.mask && "◩",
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
