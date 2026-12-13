import { installLocale, installGuide, t, InputError } from "./locale.js";
import { sceneView } from "./view.js";
import { surface, fill, stroke } from "./paint.js";
import {
  createIcons,
  Gamepad2,
  FilePlus2,
  FolderOpen,
  Save,
  Download,
  Undo2,
  Redo2,
  CircleHelp,
  Box,
  Columns2,
  Grid2x2,
  HardHat,
  Sun,
  Waypoints,
  Scan,
  Minus,
  Plus,
  Pipette,
  PersonStanding,
  Copy,
  ChevronUp,
  ChevronDown,
  Trash2,
  X,
  Pencil,
  Eraser,
  PaintBucket,
  Slash,
  Square,
  Hand,
  Eye,
  EyeOff,
} from "lucide";
const icons = {
  Gamepad2,
  FilePlus2,
  FolderOpen,
  Save,
  Download,
  Undo2,
  Redo2,
  CircleHelp,
  Box,
  Columns2,
  Grid2x2,
  HardHat,
  Sun,
  Waypoints,
  Scan,
  Minus,
  Plus,
  Pipette,
  PersonStanding,
  Copy,
  ChevronUp,
  ChevronDown,
  Trash2,
  X,
  Pencil,
  Eraser,
  PaintBucket,
  Slash,
  Square,
  Hand,
  Eye,
  EyeOff,
};
const $ = (id) => document.getElementById(id);
import {
  sizes,
  roles,
  layer,
  encode,
  decode,
  fresh,
  openFile,
  pack,
} from "./project.js";
import { Color } from "three";
const maps = sizes.map(surface);
let project,
  view,
  index = 0,
  selected = 0,
  tool = "pen",
  mode = "solid";
let current,
  history = [],
  future = [],
  timer;
const stack = () => project.stacks[index];
const active = () => stack()[selected];
const ctx = (c) => c.getContext("2d");
const key = "skin-v1";
const action = (id, fn) => ($(id).onclick = fn);
const toggle = (id, on) => $(id).classList.toggle("on", on);
const clamp = (v, max = 1) => Math.max(0, Math.min(v, max));
let status = "Initialisation";
function report(label) {
  status = label;
  $("status").textContent = t(label);
}
installLocale(() => {
  clearTimeout(timer);
  $("message").textContent = "";
  report(status);
  panel();
  updateTools();
  updateHint();
  showColor();
});
function message(text) {
  clearTimeout(timer);
  $("message").textContent = text;
  timer = setTimeout(() => ($("message").textContent = ""), 3500);
}
function decorate() {
  for (const el of document.querySelectorAll("[data-i]")) {
    el.insertAdjacentHTML(
      "afterbegin",
      '<span data-lucide="' + el.dataset.i + '"></span>',
    );
    el.removeAttribute("data-i");
  }
  createIcons({ icons });
}
function button(parent, id, icon, title, fn) {
  const b = document.createElement("button");
  b.title = title;
  b.id = id;
  b.dataset.i = icon;
  b.onclick = fn;
  parent.append(b);
  return b;
}
function copy(dest, src) {
  dest.width = dest.height = src.width;
  ctx(dest).drawImage(src, 0, 0);
}
function compose(i) {
  const c = ctx(maps[i]);
  c.clearRect(0, 0, sizes[i], sizes[i]);
  for (const l of project.stacks[i]) {
    if (l.visible) {
      c.globalAlpha = l.opacity / 100;
      c.drawImage(l.canvas, 0, 0);
    }
  }
}
function preview() {
  compose(index);
  copy($("atlas"), maps[index]);
  view?.refresh();
}
function panel() {
  for (const [id, on] of Object.entries({
    main: index < 2,
    head: index >= 2,
    diff: index % 2 === 0,
    emit: index % 2 === 1,
  }))
    toggle(id, on);
  copy($("diff").firstElementChild, maps[index & 2]);
  copy($("emit").firstElementChild, maps[index | 1]);
  $("info").textContent =
    t(index < 2 ? "Corps" : "Casque") +
    " · " +
    t(index % 2 ? "Émission" : "Diffuse") +
    "　" +
    sizes[index] +
    " × " +
    sizes[index] +
    " px";
  $("layers").replaceChildren();
  stack().forEach((l, i) => {
    const row = document.createElement("div");
    row.classList.toggle("on", i === selected);
    row.onclick = () => {
      selected = i;
      panel();
    };
    const thumb = surface(sizes[index]);
    copy(thumb, l.canvas);
    const label = document.createElement("span");
    label.textContent = l.label || (i ? t("Calque") + " " + i : t("Base"));
    row.append(thumb, label);
    button(
      row,
      "eye" + i,
      l.visible ? "eye" : "eye-off",
      t("Visibilité"),
      (e) => {
        e.stopPropagation();
        l.visible = !l.visible;
        commit();
      },
    );
    $("layers").prepend(row);
  });
  $("up").disabled = selected === stack().length - 1;
  $("down").disabled = selected === 0;
  $("delete").disabled = stack().length === 1;
  $("add").disabled = $("duplicate").disabled = stack().length >= 32;
  $("opacity").value = active().opacity;
  $("opacityOut").value = active().opacity + " %";
  $("undo").disabled = !history.length;
  $("redo").disabled = !future.length;
  decorate();
}
function persist() {
  try {
    localStorage.setItem(key, current);
    report("Enregistré localement");
  } catch {
    report("Stockage plein · téléchargez le projet");
  }
}
// Keep at most 40 undo steps and cap their total encoded size.
function remember() {
  history.push(current);
  let length = 0;
  for (let i = history.length - 1; i >= 0; i--) {
    length += history[i].length;
    if (history.length - i > 40 || length > 48 * 1024 * 1024) {
      history = history.slice(i + 1);
      break;
    }
  }
}
function commit() {
  const next = encode(project);
  if (current !== next) {
    remember();
    future = [];
    current = next;
    persist();
  }
  preview();
  panel();
}
function choose(i) {
  index = i;
  selected = stack().length - 1;
  preview();
  panel();
  guide();
  fit();
}
function load(p, write = true) {
  project = p;
  $("name").value = p.name;
  maps.forEach((_, i) => compose(i));
  current = encode(p);
  if (write) persist();
  choose(index);
}
async function travel(from, to) {
  document.body.inert = true;
  try {
    const p = await decode(from.at(-1));
    from.pop();
    to.push(current);
    load(p);
  } finally {
    document.body.inert = false;
  }
}
action("undo", () => travel(history, future));
action("redo", () => travel(future, history));
$("name").onchange = () => {
  project.name = $("name").value;
  commit();
};
function add(duplicate) {
  const canvas = surface(sizes[index]);
  if (duplicate) copy(canvas, active().canvas);
  const l = duplicate ? { ...active(), canvas } : layer(canvas);
  stack().splice(++selected, 0, l);
  commit();
}
action("add", () => add(false));
action("rename", () => {
  $("layerName").value = active().label || "";
  $("renameDialog").showModal();
  $("layerName").select();
});
action("cancel", () => $("renameDialog").close());
$("renameForm").onsubmit = () => {
  active().label = $("layerName").value.trim() || undefined;
  commit();
};
action("duplicate", () => add(true));
function move(d) {
  const [l] = stack().splice(selected, 1);
  selected += d;
  stack().splice(selected, 0, l);
  commit();
}
action("up", () => move(1));
action("down", () => move(-1));
action("delete", () => {
  stack().splice(selected, 1);
  selected = Math.max(0, selected - 1);
  commit();
});
$("opacity").oninput = (e) => {
  active().opacity = +e.target.value;
  $("opacityOut").value = active().opacity + " %";
  preview();
};
$("opacity").onchange = commit;
action("main", () => choose(index % 2));
action("head", () => choose(2 + (index % 2)));
action("diff", () => choose(index & 2));
action("emit", () => choose(index | 1));
function download(data, ext) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = project.name + ext;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
action("save", () => download(current, ".skinproj"));
action("png", () =>
  maps[index].toBlob((blob) => download(blob, "-" + roles[index] + ".png")),
);
action("game", () => download(pack("", maps), ".smskin"));
action("export", () => download(pack(project.archive, maps), ".smskin"));
action("open", () => $("file").click());
async function replace(file) {
  document.body.inert = true;
  try {
    if (file && /\.png$/i.test(file.name)) {
      if (stack().length >= 32) throw new InputError(t("Maximum 32 calques"));
      await openFile(file, project, index);
      selected = stack().length - 1;
      commit();
    } else {
      const p = file ? await openFile(file, project, index) : await fresh();
      remember();
      future = [];
      index = 0;
      load(p);
    }
  } catch (error) {
    message(
      t("Ouverture impossible") +
        " · " +
        (error instanceof InputError ? error.message : t("Format invalide")),
    );
  } finally {
    document.body.inert = false;
  }
}
$("file").onchange = (e) => {
  replace(e.target.files[0]);
  e.target.value = "";
};
action("new", () => replace());
document.ondragover = (e) => {
  e.preventDefault();
  $("drop").hidden = false;
};
document.ondragleave = () => {
  $("drop").hidden = true;
};
document.ondrop = (e) => {
  e.preventDefault();
  $("drop").hidden = true;
  const file = e.dataTransfer.files[0];
  if (
    file &&
    !document.body.inert &&
    !drag &&
    !document.querySelector("dialog[open]")
  )
    replace(file);
};
const palette =
  "ffffff c2cddd 8698b2 53617a 30394b 161d2a 090b10 815648 e9ae7f ff4b55 ff9441 ffdb55 73d86c 2bd5b2 30d5ff 329dff 966bff f05aba"
    .split(" ")
    .map((s) => "#" + s);
let hue = 0,
  sat = 0,
  val = 1;
function color(value) {
  const { r, g, b } = new Color(value).convertLinearToSRGB();
  val = Math.max(r, g, b);
  const d = val - Math.min(r, g, b);
  sat = d / (val || 1);
  if (d)
    hue =
      (((val === r
        ? (g - b) / d
        : val === g
          ? 2 + (b - r) / d
          : 4 + (r - g) / d) +
        6) %
        6) /
      6;
  showColor();
}
function showColor() {
  const component = (n) => {
    const k = (n + hue * 6) % 6;
    return Math.round(255 * val * (1 - sat * clamp(Math.min(k, 4 - k))))
      .toString(16)
      .padStart(2, "0");
  };
  const hex = "#" + [5, 3, 1].map(component).join("");
  $("color").value = $("hex").value = hex;
  $("addColor").disabled = palette.includes(hex);
  $("addColor").classList.toggle("remove", favorites.includes(hex));
  $("addColor").title = t(
    favorites.includes(hex) ? "Retirer de la palette" : "Ajouter à la palette",
  );
  $("hue").firstElementChild.style.left = hue * 100 + "%";
  $("spectrum").style.backgroundColor = "hsl(" + hue * 360 + " 100% 50%)";
  Object.assign($("spectrum").firstElementChild.style, {
    left: sat * 100 + "%",
    top: (1 - val) * 100 + "%",
  });
  for (const b of $("palette").children)
    b.classList.toggle("on", b.title === hex);
}
function swatch(hex) {
  const b = document.createElement("button");
  b.title = hex;
  b.style.backgroundColor = hex;
  b.onclick = () => color(hex);
  $("palette").append(b);
}
let favorites = [];
try {
  const saved = localStorage.getItem("skin-palette");
  if (saved)
    favorites = JSON.parse(saved).filter((v) => /^#[0-9a-f]{6}$/.test(v));
} catch {
  favorites = [];
}
function drawPalette() {
  $("palette").replaceChildren();
  [...palette, ...favorites].forEach(swatch);
}
drawPalette();
action("addColor", () => {
  const hex = $("color").value;
  favorites = favorites.includes(hex)
    ? favorites.filter((v) => v !== hex)
    : [...favorites, hex];
  try {
    localStorage.setItem("skin-palette", JSON.stringify(favorites));
  } catch {
    message(t("Palette temporaire · stockage indisponible"));
  }
  drawPalette();
  showColor();
});
$("color").oninput = (e) => color(e.target.value);
$("hex").onchange = (e) => {
  if (/^#?[0-9a-f]{6}$/i.test(e.target.value))
    color("#" + e.target.value.slice(-6));
  else showColor();
};
function relative(el, e) {
  const r = el.getBoundingClientRect();
  return [
    clamp((e.clientX - r.left) / r.width),
    clamp((e.clientY - r.top) / r.height),
  ];
}
for (const id of ["hue", "spectrum"]) {
  const el = $(id);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    el.onpointermove(e);
  };
  el.onpointermove = (e) => {
    if (!el.hasPointerCapture(e.pointerId)) return;
    const [x, y] = relative(el, e);
    if (id === "hue") hue = x;
    else {
      sat = x;
      val = 1 - y;
    }
    showColor();
  };
}
color("#329dff");
const tools = [
  ["pen", "pencil", "Crayon", "b"],
  ["erase", "eraser", "Gomme", "e"],
  ["fill", "paint-bucket", "Remplissage", "g"],
  ["pick", "pipette", "Pipette", "i"],
  ["line", "slash", "Ligne", "l"],
  ["rect", "square", "Rectangle", "u"],
  ["hand", "hand", "Déplacer", "h"],
];
installGuide([
  ...tools.map(([, , name, key]) => [key.toUpperCase(), name]),
  ["R", "Recentrer (R)"],
  ["Ctrl+S", "Projet"],
  ["F1", "Aide"],
]);
function updateTools() {
  const id = tool;
  for (const [name, , label, key] of tools) {
    $(name).title = t(label) + " (" + key.toUpperCase() + ")";
    toggle(name, id === name);
    if (id === name) $("toolName").textContent = t(label);
  }
}
function select(id) {
  tool = id;
  updateTools();
  view?.hand(id === "hand");
  $("model").style.cursor = $("paper").style.cursor =
    id === "hand" ? "grab" : "crosshair";
  if ((id === "rect" || id === "line") && mode === "solid") switchMode("split");
}
for (const [id, icon, label, shortcut] of tools) {
  if (["line", "hand"].includes(id))
    $("tools").append(document.createElement("hr"));
  button(
    $("tools"),
    id,
    icon,
    label + " (" + shortcut.toUpperCase() + ")",
    () => select(id),
  );
}
action("sample", () => select("pick"));
for (const id of ["size", "alpha"])
  $(id).oninput = () =>
    ($(id + "Out").value = $(id).value + (id === "size" ? " px" : " %"));
let zoom = 1,
  dx = 0,
  dy = 0,
  dist;
function fit() {
  const side =
    Math.max(
      16,
      Math.min(
        $("paper").clientWidth - 50,
        $("paper").clientHeight - Math.min(160, $("paper").clientHeight * 0.24),
      ),
    ) * zoom;
  Object.assign($("sheet").style, {
    width: side + "px",
    height: side + "px",
    transform: "translate(" + dx + "px," + dy + "px)",
  });
  const step = side / sizes[index];
  $("pixels").hidden = step < 7;
  $("pixels").style.backgroundSize = step + "px " + step + "px";
  $("scale").value =
    Math.round(
      100 * (mode === "solid" ? dist / view.controls.getDistance() : zoom),
    ) + " %";
}
function guide() {
  const g = $("guide");
  g.width = g.height = 1024;
  if (view && $("uv").classList.contains("on")) view.trace(ctx(g), index >> 1);
}
function switchMode(id) {
  mode = id;
  for (const m of ["solid", "split", "flat"]) toggle(m, id === m);
  $("stage").className = id;
  updateHint();
  fit();
}
function updateHint() {
  $("tip").textContent = t(
    mode === "solid"
      ? "Clic droit · Rotation　 /　 Molette · Zoom"
      : "Clic droit · Déplacer　 /　 Molette · Zoom",
  );
}
for (const id of ["solid", "split", "flat"]) action(id, () => switchMode(id));
action("uv", () => {
  $("uv").classList.toggle("on");
  $("sheet").classList.toggle("guides");
  guide();
});
action("pose", () => view.pose($("pose").classList.toggle("on")));
action("helmet", () => view.helmet($("helmet").classList.toggle("on")));
action("light", () => view.night($("light").classList.toggle("on")));
action("reset", () => {
  zoom = 1;
  dx = dy = 0;
  view?.reset();
  fit();
});
function magnify(factor) {
  if (mode === "solid") {
    const { camera, controls } = view;
    camera.position
      .sub(controls.target)
      .multiplyScalar(1 / factor)
      .add(controls.target);
    controls.update();
  } else {
    const old = zoom;
    zoom = Math.max(0.4, Math.min(32, zoom * factor));
    dx *= zoom / old;
    dy *= zoom / old;
    fit();
  }
}
action("less", () => magnify(0.8));
action("more", () => magnify(1.25));
$("paper").onwheel = (e) => {
  e.preventDefault();
  magnify(e.deltaY < 0 ? 1.25 : 0.8);
};
function locate(flat, e) {
  let hit;
  if (flat) {
    const el = $("atlas"),
      r = el.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX >= r.right ||
      e.clientY < r.top ||
      e.clientY >= r.bottom
    )
      return;
    hit = [index >> 1, ...relative(el, e)];
  } else hit = view.pick(...relative($("model"), e));
  if (!hit) return;
  const [part, u, v] = hit,
    i = part * 2 + (index % 2),
    n = sizes[i];
  return {
    i,
    x: clamp(Math.floor(u * n), n - 1),
    y: clamp(Math.floor(v * n), n - 1),
  };
}
let drag;
for (const id of ["model", "paper"]) {
  const el = $(id),
    flat = id === "paper";
  el.onpointerleave = () => {
    $("cursor").hidden = true;
    $("coords").textContent = "";
  };
  el.oncontextmenu = (e) => e.preventDefault();
  el.onpointerdown = (e) => {
    if (drag) return;
    if (e.button !== 0 || tool === "hand") {
      if (flat) {
        drag = { pan: true };
        el.setPointerCapture(e.pointerId);
      }
      return;
    }
    if (!flat && ["rect", "line"].includes(tool)) {
      message(t("Dessinez cette forme sur la texture 2D"));
      return;
    }
    const p = locate(flat, e);
    if (!p) return;
    if (p.i !== index) choose(p.i);
    if (tool === "pick" || e.altKey) {
      const [r, g, b] = ctx(maps[index]).getImageData(p.x, p.y, 1, 1).data;
      color("#" + (0x1000000 + r * 65536 + g * 256 + b).toString(16).slice(1));
      if (!e.altKey) select("pen");
      return;
    }
    if (!active().visible) {
      message(t("Calque masqué"));
      return;
    }
    const alpha = $("alpha").value / 100,
      hex = $("color").value;
    if (tool === "fill") {
      fill(ctx(active().canvas), p.x, p.y, hex, alpha);
      commit();
      return;
    }
    const draw = stroke(active().canvas, tool, +$("size").value, hex, alpha, p);
    drag = { draw, last: p };
    el.setPointerCapture(e.pointerId);
    draw(p, false);
    preview();
  };
  el.onpointermove = (e) => {
    if (drag?.pan) {
      dx += e.movementX;
      dy += e.movementY;
      fit();
      return;
    }
    if (!flat && e.buttons === 2) return;
    const p = locate(flat, e);
    const cursor = $("cursor");
    cursor.hidden = !p || p.i !== index || tool === "hand";
    if (!cursor.hidden) {
      const size = +$("size").value;
      const pct = (v) => (100 * v) / sizes[index] + "%";
      Object.assign(cursor.style, {
        left: pct(p.x - Math.floor(size / 2)),
        top: pct(p.y - Math.floor(size / 2)),
        width: pct(size),
        height: pct(size),
      });
    }
    $("coords").textContent = p ? "X " + p.x + "　Y " + p.y : "";
    if (!drag) return;
    if (!p || p.i !== index) {
      drag.last = null;
      return;
    }
    const last = drag.last;
    drag.draw(p, flat || (last && Math.hypot(last.x - p.x, last.y - p.y) < 12));
    drag.last = p;
    preview();
  };
  el.onlostpointercapture = () => {
    if (drag?.draw) commit();
    drag = null;
  };
}
document.onkeydown = (e) => {
  if (document.querySelector("dialog[open]") || document.body.inert) return;
  if (e.key === "F1") {
    e.preventDefault();
    $("help").click();
    return;
  }
  if (drag || e.target.tagName === "INPUT" || e.target.tagName === "SELECT")
    return;
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    if (["z", "y", "s"].includes(k)) {
      e.preventDefault();
      $(k === "s" ? "save" : k === "y" || e.shiftKey ? "redo" : "undo").click();
    }
    return;
  }
  if (k === "r") $("reset").click();
  for (const [id, , , shortcut] of tools) if (shortcut === k) select(id);
};
document.body.inert = true;
decorate();
try {
  view = await sceneView($("model"), maps);
  dist = view.controls.getDistance();
  view.controls.addEventListener("change", fit);
  $("message").textContent = "";
} catch (error) {
  console.error(error);
  switchMode("flat");
  $("solid").disabled = $("split").disabled = $("uv").disabled = true;
  message(t("3D indisponible · édition 2D active"));
}
new ResizeObserver(fit).observe($("paper"));
select("pen");
try {
  const saved = localStorage.getItem(key);
  load(saved ? await decode(saved) : await fresh());
} catch (error) {
  message(t("Brouillon illisible"));
  load(await fresh(), false);
  report("Brouillon illisible · nouveau skin");
}
document.body.inert = false;
document.body.classList.add("ready");
