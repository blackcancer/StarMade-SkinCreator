import { illumination } from "./illumination.js";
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
export function sceneTools(view, cameras, download) {
  illumination(view);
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
  const timeline = $("timeline");
  view.timeline((frame, end) => {
    timeline.max = end;
    timeline.value = frame;
    timeline.style.setProperty("--progress", (100 * frame) / end + "%");
    $("frameNumber").textContent = frame + " / " + end + " · 30 fps";
    for (const id of ["timeline", "previousFrame", "nextFrame"])
      $(id).disabled = $("pose").classList.contains("on");
  });
  timeline.oninput = () => {
    view.actors.reset();
    playing.checked = false;
    run();
    view.seek(+timeline.value);
  };
  for (const [id, delta] of [
    ["previousFrame", -1],
    ["nextFrame", 1],
  ])
    $(id).onclick = () => {
      timeline.value = +timeline.value + delta;
      timeline.oninput();
    };
  const slot = $("cameraSlot");
  slot.onchange = () =>
    ($("loadCamera").disabled =
      $("lockCamera").checked || !cameras.get(slot.value));
  slot.onchange();
  $("saveCamera").onclick = () => {
    cameras.set(slot.value, [
      view.camera.position.toArray(),
      view.controls.target.toArray(),
    ]);
    slot.onchange();
  };
  $("loadCamera").onclick = () => {
    spin.checked = false;
    run();
    const [eye, target] = cameras.get(slot.value);
    view.camera.position.fromArray(eye);
    view.controls.target.fromArray(target);
    view.controls.update();
  };
  $("present").onclick = () => {
    const spinning = spin.checked,
      mode = $("stage").className;
    $("solid").click();
    document.body.classList.add("presenting");
    spin.checked = true;
    run();
    $("stopPresent").focus();
    $("stopPresent").onclick = () => {
      document.body.classList.remove("presenting");
      spin.checked = spinning;
      run();
      $(mode).click();
      $("present").focus();
    };
  };
  $("renderHD").onclick = () =>
    view.renderHD(directions[$("renderAngle").value], (blob) =>
      download(blob, "-2048.png"),
    );
  spin.onchange = run;
  playing.onchange = () => {
    if (playing.checked) view.actors.reset();
    if ($("pose").classList.contains("on")) animation.onchange();
    else run();
  };
  for (const [id, name] of [
    ["idle", "StandIdle"],
    ["walk", "StandWalkN"],
    ["run", "StandRunN"],
  ]) {
    $(id).onclick = () => {
      animation.value = name;
      start(playing.checked);
    };
  }
  animation.onchange = () => start(false);
  function start(blend) {
    $("pose").classList.remove("on");
    view.playClip(animation.value, blend);
    playing.checked = true;
    run();
  }
  $("pose").onclick = () => {
    playing.checked = false;
    run();
    view.playClip($("pose").classList.toggle("on") ? null : animation.value);
  };
  function lockSeparation() {
    $("separation").disabled = $("lockCamera").checked || $("lockPose").checked;
  }
  $("lockCamera").onchange = () => {
    lockSeparation();
    const locked = $("lockCamera").checked;
    view.controls.enabled = !locked;
    spin.checked = false;
    run();
    for (const element of document.querySelectorAll(
      "#spin,#present,#angles button,#cube button",
    ))
      element.disabled = locked;
    slot.onchange();
  };
  $("lockPose").onchange = () => {
    const locked = $("lockPose").checked;
    playing.checked = false;
    run();
    lockSeparation();
    for (const input of document.querySelectorAll(
      "#axisX,#axisY,#axisZ,#neutralRig,#neutralBone",
    ))
      input.disabled = locked;
    for (const element of [
      playing,
      animation,
      $("pose"),
      $("idle"),
      $("walk"),
      $("run"),
    ])
      element.disabled = locked;
    for (const id of ["timeline", "previousFrame", "nextFrame"])
      $(id).disabled = locked || $("pose").classList.contains("on");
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
  $("separation").oninput = () => view.separate($("separation").value / 100);
  $("ghost").oninput = () => view.opacity($("ghost").value / 100);
  regions.forEach((_, i) => {
    $("bodyArea").add(new Option("", i));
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
    // OrbitControls can notify us before the deferred WebGL draw.
    view.camera.updateMatrixWorld();
    const m = view.camera.matrixWorldInverse.clone().setPosition(0, 0, 0);
    // Convert the camera basis from Y-up to CSS's downward Y.
    for (const index of [1, 4, 6, 9]) m.elements[index] *= -1;
    box.style.transform = "matrix3d(" + m.elements.join(",") + ")";
  }
  view.controls.addEventListener("change", turn);
  turn();
  directions.forEach((direction, i) => {
    $("renderAngle").add(new Option("", i));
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
      $("renderAngle").options[i + 1].textContent = t(label);
      $("face" + i).textContent = t(label);
      $("cube" + i).title = t(label);
      $("cube" + i).textContent = t(label);
    });
    regions.forEach((label, i) => {
      $("bodyArea").options[i].textContent = t(label);
      $("hide" + i).textContent = t(label);
      $("solo" + i).textContent = t("Isoler");
    });
  };
}
