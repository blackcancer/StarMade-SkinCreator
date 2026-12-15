import { appendHistory } from "./session.js";
import { register } from "./offline.js";
import { manager } from "./storage.js";
import { scenes } from "./scenes.js";
import { movies } from "./cast.js";
import { editable, itemTools } from "./items.js";
import { seamImage } from "./seams.js";
import { graphics } from "./graphics.js";
import { drafting } from "./rulers.js";
import { divider, magnifier } from "./precision.js";
import { documents } from "./documents.js";
import { commandTools } from "./commands.js";
import { hidden } from "./folders.js";
import { colorLab } from "./colors.js";
import { brushes } from "./presets.js";
import { regionTools, combine } from "./regions.js";
import { region } from "./paint.js";
import { installGuide } from "./manual.js";
import { ribbon } from "./ribbon.js";
import { controls } from "./controls.js";
import { workspace } from "./workspace.js";
import { library } from "./library.js";
import { interiorTools } from "./interiors.js";
import { sceneTools } from "./scene-tools.js";
import { bridge } from "./anatomy.js";
let translateScene;
import { selectionEditor, selectionPath, extract } from "./selection.js";
import { layerControls, flatten } from "./layers.js";
import { installLocale, t, InputError } from "./locale.js";
import { sceneView } from "./view.js";
import { polyline } from "./polyline.js";
import { surface, clone, shapes, stroke, paths } from "./paint.js";
import {
  createIcons,
  ImageDown,
  Scissors,
  Clipboard,
  History,
  Wand,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Play,
  Check,
  Languages,
  Stamp,
  Replace,
  Shapes,
  Grid3x3,
  Blend,
  CircleDot,
  Moon,
  DropletOff,
  SlidersHorizontal,
  Maximize,
  BookOpen,
  Brush,
  Lasso,
  Layers,
  Settings,
  Lock,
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
  Circle,
  Pentagon,
  Hand,
  Eye,
  EyeOff,
} from "lucide";
const icons = {
  ImageDown,
  Scissors,
  Clipboard,
  History,
  Wand,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  Play,
  Check,
  Languages,
  Stamp,
  Replace,
  Shapes,
  Grid3x3,
  Blend,
  CircleDot,
  Moon,
  DropletOff,
  SlidersHorizontal,
  Maximize,
  BookOpen,
  Brush,
  Lasso,
  Layers,
  Settings,
  Lock,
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
  Circle,
  Pentagon,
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
  validate,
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
let offlineLabel;
const media = graphics();
installLocale(() => {
  media.labels();
  if (offlineLabel) $("offlineState").textContent = t(offlineLabel);
  clearTimeout(timer);
  $("message").textContent = "";
  report(status);
  panel();
  updateTools();
  updateHint();
  shortcutLabels();
  translateScene?.();
  motif.onchange();
  guide();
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
const items = itemTools({
  active,
  stack,
  select: (i) => (selected = i),
  commit,
  preview,
  alert: message,
  state: () => ({ view, index }),
});
const selection = selectionEditor($("selection"), commit);
const layerUI = layerControls({
  stack,
  active,
  pick: (i) => (selected = i),
  commit,
  selection,
  alert: message,
});
const protection = () => ($("guard").checked ? view.uv[index >> 1].mask : null);
const number = (id) => Math.min(+$(id).max, Math.max(+$(id).min, +$(id).value));
const regions = regionTools({
  selection,
  active,
  project: () => project,
  index: () => index,
  commit,
  preview,
  linked: layerUI.linked,
  locked: layerUI.locked,
  protection,
  flat: () => {
    if (mode === "solid") switchMode("split");
  },
});
$("selection").addEventListener("selectionchange", regions.position);
const solos = new WeakMap();
function compose(i) {
  flatten(maps[i], project.stacks[i]);
}
function seams() {
  const show = $("showSeams").checked;
  $("fixSeams").hidden = $("seamMap").hidden = !show;
  if (show) seamImage(active().canvas, view.uv[index >> 1].seams, $("seamMap"));
}
$("showSeams").onchange = () => {
  if (mode === "solid") switchMode("split");
  seams();
};
$("fixSeams").onclick = () => {
  if (layerUI.locked([active()])) return;
  seamImage(active().canvas, view.uv[index >> 1].seams, null, {
    ...options(),
    alphaLock: active().alphaLock,
  });
  commit();
};
function preview({ singleMap } = {}) {
  seams();
  clearImprint();
  compose(index);
  if (!singleMap) compose(index ^ 1);
  copy($("atlas"), maps[index]);
  const refs = stack().filter((l) => l.reference && l.visible && !hidden(l));
  const overlay = $("referenceMap");
  overlay.hidden = !refs.length;
  if (refs.length) {
    overlay.width = overlay.height = sizes[index];
    flatten(
      overlay,
      refs.map((l) => ({ ...l, reference: false, clip: false })),
    );
  }
  view?.refresh(singleMap ? index : undefined);
}
function panel() {
  seams();
  regions.list();
  path.reset();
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
        if (e.altKey) {
          const solo = solos.get(stack());
          if (solo?.target === l) {
            for (const [item, visible] of solo.saved) item.visible = visible;
            solos.delete(stack());
          } else {
            solos.set(stack(), {
              target: l,
              saved: solo?.saved || stack().map((item) => [item, item.visible]),
            });
            for (const item of stack()) item.visible = item === l;
          }
        } else {
          solos.delete(stack());
          l.visible = !l.visible;
        }
        commit();
      },
    );
    layerUI.decorate(row, l, i);
    $("layers").prepend(row);
  });
  $("up").disabled = selected === stack().length - 1;
  $("down").disabled = selected === 0;
  $("delete").disabled = stack().length === 1;
  $("add").disabled = $("duplicate").disabled = stack().length >= 32;
  $("opacity").value = active().opacity;
  layerUI.sync();
  items.sync();
  lab.update($("add").disabled);
  docs.sync();
  commands.pins();
  syncControls();
  $("compare").disabled = $("history").disabled = !history.length;
  $("undo").disabled = !history.length;
  $("redo").disabled = !future.length;
  decorate();
}
manager(download, message);
const schedule = library({
  download,
  read: () => ({
    current,
    history,
    index,
    map: maps[index],
    name: project.name,
    thumbnail: () => (view ? view.thumbnail() : maps[index].toDataURL()),
  }),
  restore: async (text, pos) => {
    document.body.inert = true;
    try {
      const p = await decode(text);
      if (pos === null) {
        remember();
        future = [];
      } else {
        future.push(current, ...history.splice(pos).slice(1).reverse());
      }
      load(p);
    } finally {
      document.body.inert = false;
    }
  },
  alert: message,
});
function persist() {
  schedule();
  if (docs.conflict()) return;
  $("validation").textContent = "";
  try {
    if (!docs.canReplace()) throw Error();
    localStorage.setItem(key, current);
    docs.stored(current);
    report("Enregistré localement");
  } catch {
    report("Stockage plein · téléchargez le projet");
  }
}
function remember() {
  appendHistory(history, current);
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
  selection.set(null);
  source = null;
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
  if (l.mask) l.mask = clone(l.mask);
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
function checkedExport(id) {
  try {
    const strict = id === "game";
    const data = pack(strict ? "" : project.archive, maps);
    const extras = validate(data, strict);
    $("validation").textContent =
      t("Archive vérifiée") +
      " · 2 × 256² + 2 × 128² PNG" +
      (extras ? " · " + t("Fichiers annexes") + " " + extras : "");
    if (id !== "validate") download(data, ".smskin");
  } catch {
    message(t("Format invalide"));
  }
}
for (const id of ["game", "export", "validate"])
  action(id, () => checkedExport(id));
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
      docs.detach();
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
  $("drop").hidden =
    !!e.dataTransfer?.types.includes("text/plain") &&
    !e.dataTransfer.types.includes("Files");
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
  media.paint();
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
    b.classList.toggle("on", b.dataset.color === hex);
}
function swatch(hex) {
  const b = document.createElement("button");
  b.title = b.dataset.color = hex;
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
  ["polyline", "waypoints", "Polyligne", "p"],
  ["ellipse", "circle", "Ellipse", "o"],
  ["circle", "circle", "Cercle", "c"],
  ["polygon", "pentagon", "Polygone", "y"],
  ["rect", "square", "Rectangle", "u"],
  ["hand", "hand", "Déplacer", "h"],
];
const resetKey = ["reset", null, "Recentrer", "r"];
const bindings = [...tools, resetKey];
const {
  shortcuts: shortcutLabels,
  cameras,
  toolbar,
} = workspace(bindings, updateTools, message);
const openGuide = installGuide(() => [
  ...bindings.map(([, , name, key]) => [key.toUpperCase(), name]),

  ["Ctrl+A", "Tout sélectionner"],
  ["Ctrl+I", "Inverser"],
  ["Ctrl+D", "Désélectionner"],
  ["Ctrl+Z", "Annuler"],
  ["Ctrl+Y", "Rétablir (Ctrl+Y)"],
  ["Ctrl+S", "Enregistrer"],
  ["F1", "Aide"],
]);
const selectionTools = ["marquee", "wand", "lasso"];
const tabs = [
  "paintTab",
  "selectTab",
  "layersTabButton",
  "sceneTab",
  "prefsTab",
];
function showPane(tab) {
  const i = tabs.indexOf(tab);
  const layout = document.querySelector("main");
  if (matchMedia("(max-width:800px)").matches)
    layout.classList.add("mobileStudio");
  else if (layout.classList.contains("showingPanel")) $("showStudio").click();
  else if (layout.classList.contains("collapsed")) $("studioToggle").click();
  $("studio").scrollTop = 0;
  $("tolerance").parentElement.hidden =
    tab !== "selectTab" && !["fill", "replace", "wand"].includes(tool);
  $(tab === "selectTab" ? "wandTolerance" : "paintTolerance").append(
    $("tolerance").parentElement,
  );
  if (tab === "paintTab" && selectionTools.includes(tool)) select("pen");
  for (const [j, el] of [
    ...$("studio").querySelectorAll(":scope > section"),
  ].entries()) {
    el.hidden = i !== j;
  }
}
for (const tab of tabs) action(tab, () => showPane(tab));
action("toolsTab", () => showPane("prefsTab"));
for (const id of selectionTools) action(id, () => select(id));
action("deselect", () => {
  selection.set(null);
  select("pen");
});
for (const id of [
  "copyArea",
  "cutArea",
  "pasteArea",
  "moveArea",
  "resizeArea",
  "rotateArea",
  "flipX",
  "flipY",
  "duplicateArea",
]) {
  action(id, () => {
    const l = active();
    if (id === "duplicateArea") {
      if (stack().length >= 32) return message(t("Maximum 32 calques"));
      const c = extract(l.canvas, selection.get());
      stack().splice(++selected, 0, layer(c));
      commit();
      return;
    }
    const layers = [
      "moveArea",
      "resizeArea",
      "rotateArea",
      "flipX",
      "flipY",
    ].includes(id)
      ? layerUI.linked()
      : [l];
    if (id !== "copyArea" && layerUI.locked(layers)) return;
    selection.operate(id, l.canvas, {
      layers,
      alphaLock: l.alphaLock,
      protection: protection(),
      scale: number("scaleArea") / 100,
      dx: number("offsetX"),
      dy: number("offsetY"),
    });
  });
}
action("makeEmission", () => {
  const target = index | 1,
    em = project.stacks[target];
  if (em.length >= 32) return message(t("Maximum 32 calques"));
  em.push(layer(extract(maps[index & 2], selection.get())));
  if (target === index) selected = em.length - 1;
  commit();
  message(t("Émission") + " ✓");
});
const quickTools = document.querySelectorAll("#quickTools button");
for (const el of quickTools) el.onclick = () => select(el.dataset.tool);
const motif = $("motif");
for (const [i, opt] of [...motif.options].entries()) {
  const b = document.createElement("button");
  b.id = "stamp-" + opt.value;
  const tile = surface(40),
    pen = ctx(tile);
  pen.scale(2, 2);
  pen.fillStyle = "#a9d8ff";
  pen.fill(new Path2D(paths[opt.value]), "evenodd");
  b.append(tile, opt.cloneNode(true).firstChild);
  b.onclick = () => {
    motif.value = opt.value;
    motif.onchange();
  };
  $(i < 6 ? "tiles" : "factions").append(b);
}
motif.onchange = () => {
  for (const opt of motif.options) {
    const b = $("stamp-" + opt.value);
    b.lastChild.textContent = opt.textContent;
    toggle(b.id, opt.selected);
  }
};
motif.onchange();
$("brushTool").onchange = () => select($("brushTool").value);
$("brushShape").onchange = () =>
  ($("customTip").hidden = $("brushShape").value !== "custom");
action("sampleClone", () => $("sampleClone").classList.add("on"));
function updateTools() {
  $("reset").title = t("Recentrer (R)").replace(
    "(R)",
    "(" + resetKey[3].toUpperCase() + ")",
  );
  const id = tool;
  for (const name of selectionTools) toggle(name, id === name);
  $("brushTool").value = id;
  for (const el of quickTools) {
    el.classList.toggle("on", el.dataset.tool === id);
    el.setAttribute("aria-pressed", el.dataset.tool === id);
  }
  $("gradientSettings").hidden = !["linear", "radial"].includes(id);
  $("ditherSettings").hidden = id !== "dither";
  $("secondary").parentElement.hidden =
    $("gradientSettings").hidden && $("ditherSettings").hidden;
  $("strength").parentElement.hidden = !["lighten", "darken", "noise"].includes(
    id,
  );
  $("tolerance").parentElement.hidden =
    $("selectPane").hidden && !["fill", "replace", "wand"].includes(id);
  $("textureNoise").hidden = id !== "noise";
  $("stamps").hidden = $("patterns").hidden = id !== "pattern";
  $("corners").hidden = id !== "polygon";
  $("stampOptions").hidden = id !== "stamp";
  $("placeItem").hidden = !editable.includes(id);
  $("typeOptions").hidden = id !== "text";
  $("cloneOptions").hidden = id !== "clone";
  $("toolName").textContent =
    $("brushTool").selectedOptions[0]?.textContent || $(id).textContent;
  for (const [name, , label, key] of tools) {
    $(name).title = t(label) + " (" + key.toUpperCase() + ")";
    toggle(name, id === name);
    if (id === name) $("toolName").textContent = t(label);
  }
  $("currentTool").textContent = $("toolName").textContent;
}
const flatOnly = (id) => shapes.includes(id) || selectionTools.includes(id);
function select(id) {
  clearImprint();
  path.reset();
  tool = id;
  $("placeItem").classList.remove("on");
  updateTools();
  view?.hand(id === "hand");
  $("model").style.cursor = $("paper").style.cursor =
    id === "hand" ? "grab" : "crosshair";
  if (flatOnly(id) && mode === "solid") switchMode("split");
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
toolbar();
action("sample", () => select("pick"));
ribbon();
const commands = commandTools(message);
const syncControls = controls();
brushes(message, select);
const lab = colorLab({
  color,
  alert: message,
  current: () => maps[index],
  download,
  active,
  preview,
  commit,
  add: (adjust) => {
    const item = layer(surface(sizes[index]));
    item.adjust = adjust;
    item.label = t(adjust.palette ? "Palettes" : "Calque de réglage");
    stack().splice(++selected, 0, item);
    commit();
  },
});
divider();
const grid = drafting();
$("rulers").onchange = () => {
  if (mode === "solid") switchMode("split");
  grid.draw(index);
};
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
  grid.draw(index);
  $("footerScale").textContent = $("scale").value;
}
function guide() {
  const g = $("guide");
  g.width = g.height = 1024;
  const wire = $("uv").classList.contains("on"),
    shade = $("unused").checked,
    names = $("labels").checked;
  $("sheet").classList.toggle("guides", wire || shade || names);
  if (view) view.uv[index >> 1].guide(ctx(g), wire, shade, names);
}
function switchMode(id) {
  path.reset();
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

  guide();
});
for (const id of ["unused", "labels"])
  $(id).onchange = () => {
    if (mode === "solid") switchMode("split");
    guide();
  };
action("reset", () => {
  zoom = 1;
  dx = dy = 0;
  if (!$("lockCamera").checked) view?.reset();
  fit();
});
function magnify(factor, anchor = [0, 0]) {
  if (mode === "solid") {
    if ($("lockCamera").checked) return;
    const { camera, controls } = view;
    camera.position
      .sub(controls.target)
      .multiplyScalar(1 / factor)
      .add(controls.target);
    controls.update();
  } else {
    const old = zoom;
    zoom = Math.max(0.4, Math.min(32, zoom * factor));
    dx = anchor[0] + ((dx - anchor[0]) * zoom) / old;
    dy = anchor[1] + ((dy - anchor[1]) * zoom) / old;
    fit();
  }
}
action("less", () => magnify(0.8));
action("more", () => magnify(1.25));
$("paper").onwheel = (e) => {
  e.preventDefault();
  const r = $("paper").getBoundingClientRect();
  magnify(e.deltaY < 0 ? 1.25 : 0.8, [
    e.clientX - r.left - r.width / 2,
    e.clientY - r.top - r.height / 2,
  ]);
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
  } else hit = view.pick(...relative($("model"), e), $("mirror").checked);
  if (!hit) return;
  const [part, u, v, samples] = hit,
    i = part * 2 + (index % 2),
    n = sizes[i];
  const point = {
    i,
    samples,
    x: clamp(Math.floor(u * n), n - 1),
    y: clamp(Math.floor(v * n), n - 1),
  };
  return flat ? grid.snap(point, view) : point;
}
function pathPoints(p, last) {
  if (!p.samples) return [p];
  const n = sizes[p.i];
  return p.samples.map((sample, i) => {
    const prior = last?.samples[i];
    return {
      x: clamp(Math.floor(sample.uv.x * n), n - 1),
      y: clamp(Math.floor(sample.uv.y * n), n - 1),
      join: p.join,
      seam: prior && bridge(prior, sample, n),
    };
  });
}
let drag, source, temporaryTool;
function gesturePoints(p, last, e) {
  const points = pathPoints(p, last);
  for (const q of points) {
    if (e.pointerType === "pen" && e.pressure > 0) q.force = e.pressure;
    if (["rect", "ellipse", "line"].includes(tool)) {
      q.shift = e.shiftKey;
      q.center = e.altKey;
    }
  }
  return points;
}
function options() {
  return {
    tool,
    image: $("stampPreview"),
    text: $("lettering").value,
    font: $("typeface").value,
    bold: $("boldText").checked,
    pressure: $("pressure").value,
    size: number("size"),
    alpha: number("alpha") / 100,
    color: $("color").value,
    secondary: $("secondary").value,
    tolerance: number("tolerance"),
    shape: $("brushShape").value,
    ratio: number("ratio"),
    hardness: number("hardness"),
    sides: number("sides"),
    strength: number("strength"),
    material: $("material").value,
    matrix: +$("matrix").value,
    level: +$("level").value,
    stops: media.values(),
    motif: motif.value,
    selection: selection.get(),
    protection: protection(),
    source,
  };
}
const path = polyline(options, (vertices) => {
  const first = vertices[0];
  const draw = startPaint(first, vertices);
  if (!draw) return;
  draw([first]);
  commit();
});
function startPaint(p, vertices) {
  const l = active(),
    destinations = [l];
  if ($("dual").checked && !layerUI.masking())
    destinations.push(project.stacks[index ^ 1].at(-1));
  if (layerUI.locked(destinations)) return;
  if (destinations.some((d) => !d.visible || hidden(d))) {
    message(t("Calque masqué"));
    return;
  }
  lab.use($("color").value);
  const brushes = destinations.map((target) => {
    const o = options();
    o.vertices = vertices;
    if (layerUI.masking()) {
      if (shapes.includes(tool)) o.hideMask = true;
      else o.tool = tool === "erase" ? "pen" : "erase";
      return stroke(l.mask, o, p);
    }
    o.alphaLock = target.alphaLock;
    return stroke(target.canvas, o, p);
  });
  function draw(points, defer) {
    for (const brush of brushes) brush(points, defer);
  }
  draw.singleMap = brushes.length === 1;
  return draw;
}

action("selectPart", () => {
  const area = +$("bodyArea").value;
  const part = area === 6 ? 1 : 0;
  if (part !== index >> 1) choose(part * 2 + (index % 2));
  selection.set(clone(view.uv[part].zone(area)));
  if (mode === "solid") switchMode("split");
});
$("model").ondblclick = (e) => {
  if (tool !== "hand" || $("lockCamera").checked) return;
  const hit = locate(false, e);
  if (hit) view.focus(hit.samples[0].face.area);
};
let hovered;
function clearImprint() {
  if (hovered !== undefined) {
    view.imprint(hovered, maps[hovered]);
    hovered = undefined;
    $("imprint").hidden = true;
  }
}
function hover(p, flat) {
  if (!view || !p || mode === "flat" || tool === "hand") return clearImprint();
  if (p.i !== hovered) clearImprint();
  const dots = $("imprint");
  dots.width = dots.height = sizes[p.i];
  const o = options();
  if (p.i !== index) {
    o.selection = null;
    o.protection = null;
  }
  if (!["pen", "pattern", "text", "stamp"].includes(tool)) {
    o.tool = "pen";
    o.color = "#5efcff";
  }
  const samples = flat ? [p] : pathPoints(p, null);
  stroke(dots, o, p)(samples);
  dots.hidden = p.i !== index;
  const temporary = clone(maps[p.i]);
  ctx(temporary).drawImage(dots, 0, 0);
  hovered = p.i;
  view.imprint(p.i, temporary);
}
for (const id of ["model", "paper"]) {
  const el = $(id),
    flat = id === "paper";
  el.onpointerleave = () => {
    clearImprint();
    $("lens").hidden = true;
    $("cursor").hidden = true;
    $("coords").textContent = "";
  };
  el.oncontextmenu = (e) => e.preventDefault();
  el.onpointerdown = (e) => {
    if (drag) return;
    if (temporaryTool) temporaryTool.used = true;
    clearImprint();
    if (
      tool === "clone" &&
      (e.button === 2 || $("sampleClone").classList.contains("on"))
    ) {
      source = locate(flat, e);
      $("sampleClone").classList.remove("on");
      return;
    }
    if (e.button !== 0 || tool === "hand") {
      if (flat) {
        drag = { pan: true, x: e.clientX, y: e.clientY };
        el.setPointerCapture(e.pointerId);
      }
      return;
    }
    const placing = $("placeItem").classList.contains("on");
    if (!flat && flatOnly(tool) && !placing) {
      message(t("Dessinez cette forme sur la texture 2D"));
      return;
    }
    const p = locate(flat, e);
    if (!p) return;
    if (p.i !== index) choose(p.i);
    if (placing) return items.place(p, flat, relative(el, e), options());
    if (
      tool === "pick" ||
      (e.altKey &&
        !selectionTools.includes(tool) &&
        !["rect", "ellipse", "line"].includes(tool))
    ) {
      const [r, g, b] = ctx(maps[index]).getImageData(p.x, p.y, 1, 1).data;
      color("#" + (0x1000000 + r * 65536 + g * 256 + b).toString(16).slice(1));
      if (!e.altKey) select("pen");
      return;
    }
    if (tool === "polyline" || tool === "bezier") {
      path.add(p);
      return;
    }
    if (selectionTools.includes(tool)) {
      const original = selection.get();
      const operation = e.altKey ? "subtract" : e.shiftKey ? "add" : "replace";
      const apply = (part) =>
        original ? combine(original, part, operation) : part;
      if (tool === "wand") {
        selection.set(
          apply(region(maps[index], p, number("tolerance"), false)),
        );
        return;
      }
      const trace = selectionPath(sizes[index], tool, p);
      drag = { area: (point) => apply(trace(point)) };
      el.setPointerCapture(e.pointerId);
      selection.set(drag.area(p));
      return;
    }
    if (tool === "stamp" && !$("stampPreview").naturalWidth) {
      message(t("Tampon PNG"));
      return;
    }
    if (tool === "text" && !$("lettering").value) {
      $("lettering").focus();
      return;
    }
    if (tool === "clone" && !source) {
      message(t("Définir la source"));
      return;
    }
    const draw = startPaint(p);
    if (!draw) return;
    draw(gesturePoints(p, null, e));
    if (["fill", "replace", "stamp", "text"].includes(tool)) {
      commit();
      return;
    }
    drag = {
      draw,
      last: p,
      x: e.clientX,
      y: e.clientY,
      lag: shapes.includes(tool) ? 0 : number("stabilize") / 100,
    };
    el.setPointerCapture(e.pointerId);
    preview({ singleMap: draw.singleMap });
  };
  el.onpointermove = (e) => {
    if (drag?.pan) {
      dx += e.movementX;
      dy += e.movementY;
      fit();
      return;
    }
    if (!flat && e.buttons === 2) return;
    if (drag?.lag && e.buttons) {
      const blend = (v, last) => v + (last - v) * drag.lag;
      e = {
        clientX: blend(e.clientX, drag.x),
        clientY: blend(e.clientY, drag.y),
        pointerType: e.pointerType,
        pressure: e.pressure,
      };
    }
    const p = locate(flat, e);
    magnifier(p, maps, e);
    if (
      !flat &&
      p &&
      p.i === index &&
      mode === "split" &&
      $("trackUV").checked
    ) {
      const size = parseFloat($("sheet").style.width);
      dx = (0.5 - (p.x + 0.5) / sizes[index]) * size;
      dy = (0.5 - (p.y + 0.5) / sizes[index]) * size;
      fit();
    }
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
    if (p) {
      const [r, g, b] = ctx(maps[p.i]).getImageData(p.x, p.y, 1, 1).data;
      $("coords").textContent =
        "X " +
        p.x +
        "　Y " +
        p.y +
        "　#" +
        (0x1000000 + r * 65536 + g * 256 + b).toString(16).slice(-6);
    } else $("coords").textContent = "";
    if (flat && p) path.hover(p);
    if (!drag) return hover(p, flat);
    if (drag.area) {
      if (p) selection.set(drag.area(p));
      return;
    }
    const stepX = e.clientX - drag.x,
      stepY = e.clientY - drag.y;
    const steps = flat
      ? 1
      : Math.max(1, Math.ceil(Math.hypot(stepX, stepY) / 3));
    const samples = [];
    for (let i = 1; i <= steps; i++) {
      const hit =
        i === steps
          ? p
          : locate(false, {
              clientX: drag.x + (stepX * i) / steps,
              clientY: drag.y + (stepY * i) / steps,
            });
      if (!hit || hit.i !== index) {
        drag.last = null;
        continue;
      }
      const last = drag.last;
      hit.join =
        flat || (last && Math.hypot(last.x - hit.x, last.y - hit.y) < 12);
      samples.push(gesturePoints(hit, last, e));
      drag.last = hit;
    }
    for (const [i, points] of samples.entries())
      drag.draw(points, i + 1 < samples.length);
    drag.x = e.clientX;
    drag.y = e.clientY;
    preview({ singleMap: drag.draw.singleMap });
  };
  el.onpointerup = (e) => {
    if (drag?.lag) el.onpointermove(e);
    if (
      drag?.pan &&
      e.button === 2 &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4
    )
      commands.texture(e.clientX, e.clientY, selection.get());
  };
  el.onlostpointercapture = () => {
    if (drag?.draw) commit();
    drag = null;
  };
}
document.onkeydown = (e) => {
  if (document.body.classList.contains("presenting")) {
    if (e.key === "Escape") $("stopPresent").click();
    return;
  }
  if (document.querySelector("dialog[open]") || document.body.inert) return;
  if (regions.busy()) {
    if (e.key === "Escape") regions.cancel();
    return;
  }
  if (e.key === "F1") {
    e.preventDefault();
    openGuide(e.target, tool);
    return;
  }
  if (drag || e.target.tagName === "INPUT" || e.target.tagName === "SELECT")
    return;
  if (e.defaultPrevented || path.key(e)) return;
  const delta = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (delta && selection.get()) {
    e.preventDefault();
    const l = active();
    const layers = layerUI.linked();
    if (!layerUI.locked(layers))
      selection.operate("moveArea", l.canvas, {
        layers,
        dx: delta[0],
        dy: delta[1],
        alphaLock: l.alphaLock,
        protection: protection(),
      });
    return;
  }
  const k = e.key.toLowerCase();
  if (e.ctrlKey || e.metaKey) {
    if (k === "k") {
      e.preventDefault();
      $("commandButton").click();
      return;
    }
    const areaCommand = {
      a: "areaAll",
      i: "invertArea",
      d: "deselect",
      t: "freeTransform",
    }[k];
    if (areaCommand) {
      e.preventDefault();
      $(areaCommand).click();
      return;
    }
    if (["z", "y", "s"].includes(k)) {
      e.preventDefault();
      $(k === "s" ? "save" : k === "y" || e.shiftKey ? "redo" : "undo").click();
    }
    return;
  }
  if (k === " " || k === tools.find((row) => row[0] === "erase")[3]) {
    e.preventDefault();
    if (!temporaryTool) {
      temporaryTool = { key: k, previous: tool, start: performance.now() };
      select(k === " " ? "hand" : "erase");
    }
    return;
  }
  if (
    k === "tab" &&
    (!e.target.closest("button") || e.target.closest("#tools"))
  ) {
    e.preventDefault();
    $("focusMode").click();
    return;
  }
  if (k === "q" && !bindings.some((row) => row[3] === k))
    $("radialButton").click();
  if (k === resetKey[3]) $("reset").click();
  for (const [id, , , shortcut] of tools) if (shortcut === k) select(id);
};
function releaseTool() {
  const held = temporaryTool;
  temporaryTool = null;
  if (
    held &&
    (held.key === " " || held.used || performance.now() - held.start > 300)
  )
    select(held.previous);
}
window.addEventListener("blur", releaseTool);
document.onkeyup = (e) => {
  if (e.key.toLowerCase() === temporaryTool?.key) releaseTool();
};
document.body.inert = true;
decorate();
try {
  view = await sceneView($("model"), maps);
  movies(view, download, message);
  scenes(view, interiorTools(view, message), message);
  translateScene = sceneTools(view, cameras, download);
  $("popView").onclick = () => {
    if (!view.detach()) message(t("Autorisez les fenêtres contextuelles"));
  };
  translateScene();
  dist = view.controls.getDistance();
  view.controls.addEventListener("change", fit);
  $("message").textContent = "";
} catch (error) {
  console.error(error);
  switchMode("flat");
  for (const id of [
    "mirror",
    "guard",
    "unused",
    "labels",
    "sceneTab",
    "trackUV",
    "popView",
    "snapUV",
    "showSeams",
  ])
    $(id).disabled = true;
  $("solid").disabled = $("split").disabled = $("uv").disabled = true;
  message(t("3D indisponible · édition 2D active"));
}
const docs = documents({
  commit,
  read: () => ({ project, current, history, future, index, selected }),
  activate(tab) {
    history = tab.history;
    future = tab.future;
    index = tab.index;
    const picked = tab.selected;
    load(tab.project);
    selected = picked;
    panel();
  },
  download,
  alert: message,
  view,
  selection,
  insert(item) {
    if (stack().length >= 32) return message(t("Maximum 32 calques"));
    stack().splice(++selected, 0, item);
    commit();
  },
});
new ResizeObserver(fit).observe($("paper"));
select("pen");
try {
  const saved = localStorage.getItem(key);
  if (!(await docs.restore(saved)))
    load(saved ? await decode(saved) : await fresh());
  docs.start();
  docs.sync();
} catch (error) {
  message(t("Brouillon illisible"));
  load(await fresh(), false);
  docs.start();
  report("Brouillon illisible · nouveau skin");
}
document.body.inert = false;
register(navigator.serviceWorker, $("installOffline"), (text) => {
  offlineLabel = text;
  $("offlineState").textContent = t(text);
});
document.body.classList.add("ready");
