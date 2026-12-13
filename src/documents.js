import { variants } from "./variants.js";
import { session } from "./session.js";
import { collection } from "./collection.js";
import { fresh, decode, pack, validate, layer, sizes } from "./project.js";
import { flatten } from "./layers.js";
import { context, surface } from "./paint.js";
import { extract } from "./selection.js";
import { bank } from "./presets.js";
import { t } from "./locale.js";
import { recent } from "./library.js";

const $ = (id) => document.getElementById(id);
function textures(project) {
  return project.stacks.map((stack, i) => {
    const canvas = surface(sizes[i]);
    flatten(canvas, stack);
    return canvas;
  });
}
function diagnostics(maps, view) {
  const body = $("auditRows");
  body.replaceChildren();
  for (const part of [0, 1]) {
    const n = sizes[part * 2],
      pixels = (c) => context(c).getImageData(0, 0, n, n).data;
    const mask = pixels(view.uv[part].mask);
    const a = pixels(maps[part * 2]),
      b = pixels(maps[part * 2 + 1]);
    let unused = 0,
      holes = 0,
      partial = 0,
      orphan = 0;
    for (let i = 0; i < a.length; i += 4) {
      const alpha = a[i + 3];
      if (!mask[i + 3]) unused += Number(alpha > 0);
      else if (!alpha) holes++;
      else if (alpha < 255) partial++;
      if (!alpha && b[i + 3] && b[i] + b[i + 1] + b[i + 2]) orphan++;
    }
    const row = body.insertRow();
    for (const item of [
      t(part ? "Casque" : "Corps"),
      unused,
      holes,
      partial,
      orphan,
    ])
      row.insertCell().textContent = item;
  }
  $("auditDialog").showModal();
}
export function documents({
  read,
  activate,
  download,
  alert,
  view,
  selection,
  commit,
  insert,
}) {
  const journal = session();
  const tabs = [{}],
    home = $("homeDialog");
  let active = tabs[0],
    change;
  function sync() {
    const { project, history, future, current, index, selected } = read();
    Object.assign(active, {
      project,
      history,
      future,
      current,
      index,
      selected,
    });
    let bytes = 0;
    for (const { project, history, future, current } of tabs) {
      for (const stack of project.stacks)
        for (const layer of stack) {
          bytes +=
            4 * layer.canvas.width * layer.canvas.height * (layer.mask ? 2 : 1);
        }
      for (const entry of [current, ...history, ...future])
        bytes += entry.length * 2;
    }
    $("ram").textContent = (bytes / 1048576).toFixed(1) + " MiB";
    $("documentTabs").replaceChildren(
      ...(tabs.length === 1 ? [] : tabs).map((tab) => {
        const button = document.createElement("button");
        button.textContent = tab.project.name;
        button.classList.toggle("on", tab === active);
        button.onclick = () => switchTo(tab);
        return button;
      }),
    );
    $("closeTab").disabled = $("compareTabs").disabled = tabs.length < 2;
    $("auditSkin").disabled = !view;
    $("propagate").disabled = !project.family;
    if (!change) journal.save(tabs, active);
  }
  function switchTo(tab) {
    Object.assign(active, read());
    active = tab;
    activate(tab);
  }
  function create(project) {
    const tab = {
      project,
      history: [],
      future: [],
      index: 0,
      selected: project.stacks[0].length - 1,
    };
    tabs.push(tab);
    switchTo(tab);
  }
  const error = () => alert(t("Stockage indisponible"));
  async function template(kind) {
    document.body.inert = true;
    try {
      const p = await fresh();
      if (kind === "clear") p.stacks = sizes.map((n) => [layer(surface(n))]);
      if (kind === "ice")
        for (const i of [0, 2]) {
          const filter = layer(surface(sizes[i]));
          filter.adjust = {
            toneHue: 25,
            saturation: 22,
            contrast: 15,
            brightness: 10,
            gamma: 90,
          };
          p.stacks[i].push(filter);
        }
      create(p);
    } finally {
      document.body.inert = false;
    }
  }
  $("newTab").onclick = () => template("base");
  $("createTemplate").onclick = () => {
    home.close();
    template($("template").value);
  };
  $("home").onclick = async () => {
    home.showModal();
    const cards = $("recentProjects");
    cards.replaceChildren();
    try {
      for (const entry of await recent()) {
        const button = document.createElement("button");
        const image = document.createElement("img");
        image.src = entry.image;
        button.append(image, entry.name);
        button.title = new Date(entry.date).toLocaleString(
          document.documentElement.lang,
        );
        button.onclick = async () => {
          home.close();
          create(await decode(entry.text));
        };
        cards.append(button);
      }
    } catch {
      error();
    }
  };
  $("homeClose").onclick = () => home.close();
  $("homeRecovery").onclick = () => {
    home.close();
    $("versions").click();
  };
  $("closeTab").onclick = () => $("closeDocument").showModal();
  $("confirmClose").onclick = () => {
    $("closeDocument").close();
    tabs.splice(tabs.indexOf(active), 1);
    switchTo(tabs.at(-1));
  };
  $("directSave").onclick = async () => {
    const tab = active;
    const { project, current } = read();
    if (!window.showSaveFilePicker) return download(current, ".skinproj");
    try {
      tab.file ??= await window.showSaveFilePicker({
        suggestedName: project.name + ".skinproj",
        types: [
          {
            description: "SkinCreator",
            accept: { "application/json": [".skinproj"] },
          },
        ],
      });
      const stream = await tab.file.createWritable();
      await stream.write(current);
      await stream.close();
      alert(t("Projet enregistré"));
    } catch (e) {
      if (e.name !== "AbortError") error();
    }
  };
  window.addEventListener("storage", (e) => {
    if (e.key === "skin-v1" && e.newValue && e.newValue !== read().current) {
      change = e.newValue;
      $("conflict").hidden = false;
    }
  });
  $("keepMine").onclick = () => {
    change = null;
    $("conflict").hidden = true;
    activate(read());
  };
  $("keepBoth").onclick = async () => {
    document.body.inert = true;
    try {
      const copy = await decode(change);
      change = null;
      $("conflict").hidden = true;
      create(copy);
    } catch {
      alert(t("Brouillon illisible"));
    } finally {
      document.body.inert = false;
    }
  };
  $("exportAll").onclick = async () => {
    const files = {},
      roster = [];
    tabs.forEach(({ project }, i) => {
      const data = pack(project.archive, textures(project));
      validate(data, false);
      const path =
        i +
        1 +
        "-" +
        project.name.replace(/[^\p{L}\p{N}_-]/gu, "_") +
        ".smskin";
      files[path] = data;
      if (project.family?.npc) roster.push({ npc: project.family.npc, path });
    });
    if (roster.length)
      files["npc-skins.json"] = new TextEncoder().encode(
        JSON.stringify(roster, null, 2),
      );
    download(await collection(files), "-variants.zip");
  };
  $("auditClose").onclick = () => $("auditDialog").close();
  $("auditSkin").onclick = () => diagnostics(textures(read().project), view);
  const pair = $("pair"),
    other = $("compareProject");
  function compare() {
    const { project, index } = read();
    const a = textures(project),
      b = textures(tabs[+other.value].project);
    $("mapA").src = a[index].toDataURL();
    $("mapB").src = b[index].toDataURL();
    $("poseA").hidden = $("poseB").hidden = !view;
    if (view) {
      $("poseA").src = view.capture(a);
      $("poseB").src = view.capture(b);
    }
  }
  other.onchange = compare;
  $("compareTabs").onclick = () => {
    other.replaceChildren();
    tabs.forEach((tab, i) => {
      if (tab !== active) other.add(new Option(tab.project.name, i));
    });
    $("firstName").textContent = read().project.name;
    pair.showModal();
    compare();
  };
  $("pairClose").onclick = () => pair.close();
  bank(
    "Part",
    alert,
    () => {
      const canvas = textures(read().project)[read().index];
      return (
        selection.get() ? extract(canvas, selection.get()) : canvas
      ).toDataURL();
    },
    async (data) => {
      const image = new Image();
      image.src = data;
      await image.decode();
      const canvas = surface(sizes[read().index]);
      const c = context(canvas);
      c.imageSmoothingEnabled = false;
      c.drawImage(image, 0, 0, canvas.width, canvas.height);
      insert(layer(canvas));
    },
  );
  variants({
    tabs,
    read,
    create,
    commit,
    download,
    alert,
    view,
    textures,
    sync,
  });
  return {
    async restore(text) {
      const result = await journal.restore(text);
      if (!result) return false;
      tabs.splice(0, 1, ...result.projects);
      active = tabs[result.active];
      activate(active);
      return true;
    },
    start: journal.start,
    stored: journal.stored,
    canReplace: journal.canReplace,
    sync,
    conflict: () => !!change,
    detach: () => {
      active.file = null;
    },
  };
}
