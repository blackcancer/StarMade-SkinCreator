import { workshops, support } from "./support.js";
import { t } from "./locale.js";
import { topics } from "./guide.js";
import { instructions } from "./reference.js";
import { screens } from "./screens.js";
import { languages } from "./strings.js";

const $ = (id) => document.getElementById(id);
const normalize = (text) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const index = () => languages.indexOf($("locale").value);
const chapters = {
  split: "",
  home: "Accueil",
  fileTab: "Fichier",
  open: "",
  game: "",
  editTab: "Édition",
  viewTab: "Vue",
  magnifier: "Loupe",
  snapOptions: "Règles et guides",
  hand: "",
  flat: "",
  paintTab: "Peinture",
  pick: "Palette et pipette",
  openColors: "Palettes",
  brushBank: "Brosses enregistrées",
  tipEditor: "Éditeur de brosse",
  matrix: "Tramage",
  addStop: "Ajouter une étape",
  placeItem: "Placer un objet",
  showSeams: "Écarts aux coutures UV",
  fill: "",
  ellipse: "Formes géométriques",
  polyline: "Polyligne",
  cloneTool: "Tampon",
  gradientTool: "Dégradés",
  noiseTool: "Matières et effets",
  patternTool: "Motifs",
  selectTab: "Sélection",
  lasso: "Transformation",
  areaBank: "Sélections nommées",
  partsLibrary: "Composants",
  pen: "",
  layersTabButton: "Groupes, masques et fusion",
  effects: "Effets du calque",
  organize: "Organiser les calques",
  addCorrection: "Calque de réglage",
  emit: "",
  sceneTab: "Personnage",
  separation: "Vue éclatée",
  interiors: "Décor et placement",
  sceneBank: "Scènes enregistrées",
  lightSettings: "Réglages de lumière",
  explore: "Caméra libre",
  rig: "Pose et personnages",
  motion: "Vidéo WebM",
  cockpit: "Cockpit",
  hangar: "Hangar",
  corridor: "Couloir",
  engine: "Salle des machines",
  space: "Extérieur spatial",
  alert: "Alerte rouge",
  isanth: "Soute · Isanth",
  outpost: "Salle · Trade Outpost",
  lockCamera: "Verrouiller la caméra",
  cameraSlot: "Caméra",
  newTab: "Onglets et récupération",
  wardrobe: "Uniformes et variantes",
  toolsTab: "Bibliothèque et historique",
  library: "Bibliothèque",
  storagePanel: "Gérer le stockage",
  installOffline: "Activer le mode hors ligne",
  prefsTab: "Paramètres",
  commandButton: "Commandes",
  layouts: "Espaces de travail",
  auditSkin: "Diagnostic",
  tutorial: "Parcours guidés",
  support: "Rapport technique",
  shortcuts: "Raccourcis",
  reset: "",
};
const notes = new Map();
for (const [chapter, ids, ...lines] of instructions) {
  for (const id of ids.split(" ")) notes.set(id, { chapter, lines });
}
function label(el) {
  const wrapper = el.labels?.[0];
  const text =
    wrapper &&
    Array.from(wrapper.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent)
      .join(" ");
  return (
    el.title ||
    el.dataset.tipLabel ||
    el.getAttribute("aria-label") ||
    el.placeholder ||
    text ||
    el.textContent
  )
    .trim()
    .replace(/\s+/gu, " ");
}
function describe(target) {
  const control = target.closest(
    "button, input, select, #splitGrip, #ram, #hue, #spectrum, .dragbar>div, .grip, #layers>div",
  );
  if (!control) return;
  const id = control.dataset.command || control.id;
  const source = $(id) || control;
  const group = source.closest(
    "#palette,#stamps,#angles,#cube,#bindingList,#parts3d,#layers,#cards",
  );
  const detail = notes.get(id) || notes.get(group?.id);
  const caption = label(control) || t("Déplacer le panneau");
  const hint = detail?.lines[index()] || caption;
  return { control, caption, hint, chapter: detail?.chapter || "prefsTab" };
}
function tooltips() {
  const tip = $("manualTip");
  let active;
  function hide() {
    if (!active) return;
    const { control, description, title } = active;
    if (description) control.setAttribute("aria-describedby", description);
    else control.removeAttribute("aria-describedby");
    if (title) control.title = title;
    delete control.dataset.tipLabel;
    tip.hidden = true;
    active = null;
  }
  function show(event) {
    hide();
    if (event.buttons || event.pointerType === "touch" || $("guideDialog").open)
      return;
    const data = describe(event.target);
    if (!data) return;
    const { control, caption, hint } = data;
    const description = control.getAttribute("aria-describedby");
    active = { ...data, title: control.title, description };
    control.dataset.tipLabel = control.title;
    control.removeAttribute("title");
    control.setAttribute(
      "aria-describedby",
      [description, tip.id].filter(Boolean).join(" "),
    );
    const name = document.createElement("strong");
    name.textContent = caption;
    tip.replaceChildren(name);
    if (caption !== hint) tip.append(hint);
    (control.closest("dialog") || document.body).append(tip);
    tip.hidden = false;
    const rect = control.getBoundingClientRect();
    tip.style.left =
      Math.max(6, Math.min(rect.left, innerWidth - tip.offsetWidth - 6)) + "px";
    tip.style.top =
      (rect.bottom + 8 + tip.offsetHeight > innerHeight
        ? Math.max(6, rect.top - tip.offsetHeight - 8)
        : rect.bottom + 8) + "px";
  }
  for (const type of ["pointerover", "focusin"])
    document.addEventListener(type, show, true);
  for (const type of [
    "pointerout",
    "pointerdown",
    "click",
    "focusout",
    "scroll",
    "change",
    "close",
  ])
    document.addEventListener(type, hide, true);
  window.addEventListener("resize", hide);
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "F1") hide();
    },
    true,
  );
  return { hide, current: () => active };
}
function illustrate(id, title) {
  const lang = $("locale").value;
  const { width, height, labels, marks } = screens[lang][id];
  // A reused image can retain its previous bitmap while the new file decodes.
  const picture = new Image(width, height);
  picture.id = "illustration";
  $("illustration").replaceWith(picture);
  $("article").classList.toggle("portrait", height > width);
  picture.src = "manual/" + lang + "/" + id + ".png";
  picture.alt = title;
  $("pictureFrame").style.width = width + "px";
  const svg = $("markers");
  svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg.replaceChildren();
  $("legend").replaceChildren();
  function draw(tag, attrs) {
    const node = document.createElementNS(svg.namespaceURI, tag);
    for (const [key, value] of Object.entries(attrs))
      node.setAttribute(key, value);
    svg.append(node);
    return node;
  }
  marks.forEach(([x, y, w, h], i) => {
    const color = ["#60deff", "#ffcd70"][i],
      cx = x + w / 2,
      cy = i ? height + 17 : -17,
      end = i ? y + h + 5 : y - 5,
      sign = i ? -1 : 1;
    draw("rect", {
      x: x - 2,
      y: y - 2,
      width: w + 4,
      height: h + 4,
      rx: 4,
      stroke: color,
      "stroke-width": 2,
      fill: "none",
    });
    draw("path", {
      d: `M${cx} ${cy} V${end} l-5 ${-7 * sign} m5 ${7 * sign} l5 ${-7 * sign}`,
      stroke: color,
      "stroke-width": 2,
      fill: "none",
    });
    draw("circle", { cx, cy, r: 13, fill: color });
    draw("text", {
      x: cx,
      y: cy + 5,
      "text-anchor": "middle",
      fill: "#091321",
      "font-weight": "bold",
      "font-size": 15,
    }).textContent = i + 1;
    const item = document.createElement("span");
    item.textContent = t(labels[i]);
    $("legend").append(item);
  });
}
export function installGuide(shortcuts) {
  const dialog = $("guideDialog"),
    search = $("find"),
    tips = tooltips();
  let entries, matches, current;
  $("manualImage").onclick = () => {
    const view = $("pictureFrame").cloneNode(true);
    const caption = $("legend").cloneNode(true);
    for (const node of [view, caption, ...view.children])
      node.removeAttribute("id");
    view.style.width = parseFloat(view.style.width) * 1.65 + "px";
    $("zoomContent").replaceChildren(view, caption);
    $("manualZoom").showModal();
  };
  $("zoomClose").onclick = () => $("manualZoom").close();
  function show(entry) {
    current = entry;
    const { page, button } = entry;
    const { id, title, body } = page;
    const position = matches.indexOf(entry);
    $("prevTopic").disabled = position === 0;
    $("nextTopic").disabled = position === matches.length - 1;
    for (const item of entries)
      item.button.setAttribute("aria-current", item === entry);
    button.scrollIntoView({ block: "nearest" });
    $("heading").textContent = title;
    $("manualContext").hidden = !entry.reference;
    $("manualContext").textContent = entry.reference;
    illustrate(id, title);
    $("instructions").replaceChildren();
    for (const paragraph of body) {
      if (entry.reference.endsWith(paragraph)) continue;
      const p = document.createElement("p");
      p.textContent = paragraph;
      $("instructions").append(p);
    }
    $("keys").hidden = id !== "shortcuts";
    const go = $("try");
    const room = [
      "cockpit",
      "hangar",
      "corridor",
      "engine",
      "space",
      "alert",
      "isanth",
      "outpost",
    ].includes(id);
    const scene =
      room || id === "lockCamera" || id === "cameraSlot" || id === "separation";
    const target = scene ? $("sceneTab") : $(id);
    go.textContent = t(
      { game: "Export pour le jeu", open: "Ouvrir", reset: "Recentrer (R)" }[
        id
      ] || "Essayer",
    ).replace("(R)", "(" + $("key-reset").value.toUpperCase() + ")");
    go.disabled = target.disabled;
    go.onclick = () => {
      dialog.close();
      const pane = {
        tipEditor: "paintTab",
        matrix: "paintTab",
        addStop: "paintTab",
        placeItem: "paintTab",
        showSeams: "paintTab",
        organize: "layersTabButton",
        effects: "layersTabButton",
        interiors: "sceneTab",
        sceneBank: "sceneTab",
        lightSettings: "sceneTab",
        explore: "sceneTab",
        rig: "sceneTab",
        motion: "sceneTab",
        magnifier: "viewTab",
        snapOptions: "paintTab",
        layouts: "prefsTab",
        areaBank: "selectTab",
        newTab: "fileTab",
        wardrobe: "toolsTab",
        library: "toolsTab",
        storagePanel: "toolsTab",
        installOffline: "toolsTab",
        partsLibrary: "selectTab",
        brushBank: "paintTab",
        addCorrection: "layersTabButton",
        auditSkin: "toolsTab",
        shortcuts: "prefsTab",
        lasso: "selectTab",
        fill: "paintTab",
        patternTool: "paintTab",
        cloneTool: "paintTab",
        gradientTool: "paintTab",
        noiseTool: "paintTab",
        polyline: "paintTab",
        ellipse: "paintTab",
      }[id];
      if (pane) $(pane).click();
      const tool = {
        matrix: "dither",
        addStop: "linear",
        placeItem: "pattern",
      }[id];
      if (tool) {
        $("brushTool").value = tool;
        $("brushTool").onchange();
        target.focus();
      } else if (target.matches("summary")) {
        target.parentElement.open = true;
        target.scrollIntoView({ block: "center" });
      } else if (
        ["addCorrection", "magnifier", "newTab", "installOffline"].includes(id)
      )
        target.focus();
      else target.click();
      if (room) {
        $("solid").click();
        $("reset").click();
        $("lighting").value = id;
        $("lighting").onchange();
      } else if (scene) $(id).focus();
    };
    $("manualReader").scrollTop = 0;
  }
  function filter(initial) {
    const words = normalize(search.value).split(/\s+/);
    matches = entries.filter((item) => {
      item.button.hidden = !words.every((word) => item.text.includes(word));
      return !item.button.hidden;
    });
    $("divider").hidden = !matches.some(
      (item) => item.button.parentElement === $("references"),
    );
    $("empty").hidden = !!matches.length;
    $("article").hidden = $("manualPager").hidden = !matches.length;
    if (matches.length) {
      const selected =
        matches.find((item) => item.page.id === initial) ||
        matches.find((item) =>
          words.every((word) => item.label.includes(word)),
        ) ||
        matches[0];
      show(selected);
    }
  }
  function open(id, context = "") {
    $("routes").hidden = true;
    tips.hide();
    const i = index();
    entries = [];
    for (const node of ["topics", "references", "keys"])
      $(node).replaceChildren();
    for (const [key, name] of shortcuts()) {
      const item = document.createElement("div"),
        kbd = document.createElement("kbd");
      kbd.textContent = key;
      item.append(kbd, t(name));
      $("keys").append(item);
    }
    function add(parent, page, title, reference, keywords = "") {
      const button = document.createElement("button");
      button.textContent = title;
      button.dataset.topic = page.id;
      $(parent).append(button);
      const text = reference || page.body.join(" ");
      const entry = {
        button,
        page,
        reference,
        label: normalize(title + " " + keywords),
        text: normalize(title + " " + keywords + " " + text),
      };
      button.onclick = () => show(entry);
      entries.push(entry);
    }
    const pages = {};
    const fields = Array.from(document.querySelectorAll("select"));
    for (const [chapter, name] of Object.entries(chapters)) {
      const article = topics.find((row) => row[0] === chapter);
      const title = name ? t(name) : article[1][i];
      const body = article
        ? article[2][i]
            .replace("(P)", "(" + $("key-polyline").value.toUpperCase() + ")")
            .replace("(O)", "(" + $("key-ellipse").value.toUpperCase() + ")")
            .split("\n\n")
        : instructions
            .filter((row) => row[0] === chapter)
            .map((row) => row[2 + i]);
      pages[chapter] = { id: chapter, title, body };
      const options = fields.filter(
        (el) => el.id !== "brushTool" && notes.get(el.id)?.chapter === chapter,
      );
      const keywords = options
        .flatMap((el) => Array.from(el.options, (opt) => opt.textContent))
        .join(" ");
      add("topics", pages[chapter], title, "", keywords);
    }
    const seen = new Set();
    for (const [key, note] of notes) {
      const el = $(key);
      if (!el.matches("button,select,input,#splitGrip,#ram")) continue;
      const title = label(el);
      const signature = note.chapter + " " + title;
      if (seen.has(signature)) continue;
      seen.add(signature);
      add(
        "references",
        pages[note.chapter],
        title,
        title + " · " + note.lines[i],
      );
    }
    search.value = "";
    dialog.showModal();
    filter(id);
    if (context) {
      current.reference = context;
      show(current);
    }
    search.focus();
  }
  $("prevTopic").onclick = () => show(matches[matches.indexOf(current) - 1]);
  $("nextTopic").onclick = () => show(matches[matches.indexOf(current) + 1]);
  search.oninput = () => filter();
  $("close").onclick = () => dialog.close();
  workshops(open, (id) =>
    chapters[id]
      ? t(chapters[id])
      : topics.find((row) => row[0] === id)[1][index()],
  );
  support();
  $("help").onclick = () => open("split");
  $("referenceHelp").onclick = () => {
    open("split");
    $("references").firstElementChild.click();
    $("references").firstElementChild.scrollIntoView({ block: "start" });
  };
  $("keyHelp").onclick = () => open("shortcuts");
  return (target, tool) => {
    const info =
      tips.current() ||
      describe(target) ||
      describe($(tool) || document.querySelector('[data-tool="' + tool + '"]'));
    open(
      info.chapter,
      info.caption === info.hint ? info.hint : info.caption + " · " + info.hint,
    );
  };
}
