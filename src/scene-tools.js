import { regions } from "./anatomy.js";
import { t } from "./locale.js";

const faces = ["Face", "Dos", "Droite", "Gauche", "Dessus", "Dessous"];
const directions = [
  [0, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0.0001],
  [0, -1, 0.0001],
];
const $ = (id) => document.getElementById(id);
export function sceneTools(view) {
  const playing = $("playing"),
    animation = $("animation"),
    spin = $("spin");
  for (const name of view.animations) animation.add(new Option(name, name));
  animation.value = "StandIdle";
  const run = () => {
    for (const input of [playing, spin])
      input.classList.toggle("on", input.checked);
    view.playback(playing.checked, spin.checked);
  };
  spin.onchange = run;
  playing.onchange = () => {
    if ($("pose").classList.contains("on")) animation.onchange();
    else run();
  };
  animation.onchange = () => {
    $("pose").classList.remove("on");
    view.playClip(animation.value);
    playing.checked = true;
    run();
  };
  $("pose").onclick = () => {
    playing.checked = false;
    run();
    view.playClip($("pose").classList.toggle("on") ? null : animation.value);
  };
  const power = $("power");
  power.oninput = $("lighting").onchange = () => {
    $("light").classList.remove("on");
    view.lighting($("lighting").value, power.value / 100);
  };
  $("light").onclick = () =>
    view.lighting(
      $("lighting").value,
      $("light").classList.toggle("on") ? 0.09 : power.value / 100,
    );
  function sync() {
    view.sync();
    view.visible.forEach((on, i) => {
      $("hide" + i).setAttribute("aria-pressed", on);
      $("hide" + i).classList.toggle("on", on);
    });
    $("helmet").classList.toggle("on", view.visible[6]);
  }
  function add(parent, id, action) {
    const el = document.createElement("button");
    el.id = id;
    el.onclick = action;
    parent.append(el);
    return el;
  }
  regions.forEach((_, i) => {
    const row = document.createElement("div");
    $("parts3d").append(row);
    add(row, "hide" + i, () => {
      view.visible[i] = !view.visible[i];
      sync();
    });
    add(row, "solo" + i, () => {
      view.visible.fill(false);
      view.visible[i] = true;
      sync();
    });
  });
  $("showAll").onclick = () => {
    view.visible.fill(true);
    sync();
  };
  $("helmet").onclick = () => $("hide6").click();
  sync();
  const box = $("cube");
  function turn() {
    const m = view.camera.matrixWorldInverse.clone().setPosition(0, 0, 0);
    // Convert the camera basis from Y-up to CSS's downward Y.
    for (const index of [1, 4, 6, 9]) m.elements[index] *= -1;
    box.style.transform = "matrix3d(" + m.elements.join(",") + ")";
  }
  view.controls.addEventListener("change", turn);
  turn();
  directions.forEach((direction, i) => {
    const orient = () => {
      spin.checked = false;
      run();
      view.orient(direction);
    };
    add($("angles"), "face" + i, orient);
    add(box, "cube" + i, orient);
  });
  return () => {
    faces.forEach((label, i) => {
      $("face" + i).textContent = t(label);
      $("cube" + i).title = t(label);
      $("cube" + i).textContent = t(label);
    });
    regions.forEach((label, i) => {
      $("hide" + i).textContent = t(label);
      $("solo" + i).textContent = t("Isoler");
    });
  };
}
