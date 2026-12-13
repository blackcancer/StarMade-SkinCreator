import { bank } from "./presets.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
const main = document.querySelector("main");
const key = "skin-layout";
export function workspace(tools, refresh, alert) {
  const defaults = Object.fromEntries(tools.map(([id, , , key]) => [id, key]));
  let settings;
  try {
    settings = JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    settings = {};
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(settings));
    } catch {
      alert(t("Stockage indisponible"));
    }
  }
  bank(
    "Layout",
    alert,
    () => {
      const { keys, cameras, ...layout } = settings;
      return structuredClone(layout);
    },
    (layout) => {
      settings = {
        ...structuredClone(layout),
        keys: settings.keys,
        cameras: settings.cameras,
      };
      apply();
      save();
    },
  );
  $("uiScale").onchange = () => {
    settings.scale = $("uiScale").value;
    apply();
    save();
  };
  function apply() {
    $("uiScale").value = settings.scale || "100";
    document.body.style.zoom = $("uiScale").value / 100;
    document.body.style.height = 10000 / $("uiScale").value + "dvh";
    main.classList.toggle("swap", !!settings.swap);
    main.classList.toggle("collapsed", !!settings.collapsed);
    for (const id of ["panel", "studio"]) {
      const pos = settings[id + "Pos"];
      const el = $(id);
      el.classList.toggle("floating", !!pos);
      if (pos) {
        el.style.setProperty("--x", pos.x + "px");
        el.style.setProperty("--y", pos.y + "px");
      }
      main.style.setProperty(
        "--" + id + "Width",
        settings[id] ? settings[id] + "px" : "",
      );
    }
  }
  for (const id of ["studio", "panel"]) {
    const move = $(id + "Move"),
      el = $(id);
    let offset;
    move.onpointerdown = (e) => {
      const rect = el.getBoundingClientRect();
      offset = { x: e.clientX - rect.x, y: e.clientY - rect.y };
      settings[id] = rect.width;
      move.setPointerCapture(e.pointerId);
    };
    move.onpointermove = (e) => {
      if (!move.hasPointerCapture(e.pointerId)) return;
      settings[id + "Pos"] = {
        x: e.clientX - offset.x,
        y: e.clientY - offset.y,
      };
      apply();
    };
    move.onlostpointercapture = save;
    $(id + "Dock").onclick = () => {
      delete settings[id + "Pos"];
      apply();
      save();
    };
    const grip = $(id + "Grip");
    let start;
    grip.onpointerdown = (e) => {
      start = { x: e.clientX, width: $(id).offsetWidth };
      grip.setPointerCapture(e.pointerId);
    };
    grip.onpointermove = (e) => {
      if (!grip.hasPointerCapture(e.pointerId)) return;
      const sign = (id === "studio") !== !!settings.swap ? 1 : -1;
      const min = id === "studio" ? 184 : 232;
      settings[id] = Math.max(
        min,
        Math.min(innerWidth * 0.29, start.width + sign * (e.clientX - start.x)),
      );
      apply();
    };
    grip.onlostpointercapture = save;
  }
  $("swap").onclick = () => {
    delete settings.studioPos;
    delete settings.panelPos;
    settings.swap = !settings.swap;
    apply();
    save();
  };
  $("restoreLayout").onclick = () => {
    settings = { keys: settings.keys, cameras: settings.cameras };
    apply();
    save();
  };
  $("optionsTab").onclick = () => main.classList.add("mobileStudio");
  for (const tab of document.querySelectorAll("#tabs input")) {
    tab.onclick = tab.onchange = () => main.classList.remove("mobileStudio");
  }
  $("studioToggle").onclick = () => {
    if (matchMedia("(max-width:800px)").matches)
      main.classList.toggle("mobileStudio");
    else {
      settings.collapsed = !settings.collapsed;
      apply();
      save();
    }
  };
  $("full").onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  function shortcuts() {
    $("bindingList").replaceChildren();
    for (const row of tools) {
      const [id, , name] = row;
      const input = document.createElement("input"),
        label = document.createElement("label");
      row[3] = settings.keys?.[id] || defaults[id];
      input.value = row[3];
      input.maxLength = 1;
      input.id = "key-" + id;
      label.append(t(name), input);
      input.onchange = () => {
        const k = input.value.toLowerCase();
        if (!k.trim() || tools.some((a) => a[3] === k)) {
          input.value = row[3];
          alert(t("Touche indisponible"));
          return;
        }
        settings.keys = { ...settings.keys, [id]: k };
        row[3] = k;
        save();
        refresh();
      };
      $("bindingList").append(label);
    }
  }
  $("resetKeys").onclick = () => {
    delete settings.keys;
    shortcuts();
    save();
    refresh();
  };
  apply();
  shortcuts();
  return {
    shortcuts,
    cameras: {
      get(slot) {
        return settings.cameras?.[slot];
      },
      set(slot, value) {
        settings.cameras = { ...settings.cameras, [slot]: value };
        save();
      },
    },
  };
}
