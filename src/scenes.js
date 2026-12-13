import { storage, request } from "./library.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function scenes(view, interior, alert) {
  const name = $("sceneName"),
    list = $("sceneList");
  const ranges = [
    "power",
    "bearing",
    "radiance",
    "halo",
    "attenuation",
    "exposure",
    "separation",
    "ghost",
  ];
  const store = (op) => storage(op, "scenes");
  async function refresh() {
    const keys = await store((db) => request(db.getAllKeys()));
    list.replaceChildren(
      ...keys.reverse().map((key) => new Option(key.slice(14), key)),
    );
    list.disabled =
      $("deleteScene").disabled =
      $("loadScene").disabled =
        !keys.length;
  }
  function snapshot() {
    return {
      id: Date.now() + " " + name.value.trim(),
      preset: $("lighting").value,
      room: interior.snapshot(),
      night: $("light").classList.contains("on"),
      shadows: $("shadows").checked,
      values: ranges.map((id) => $(id).value),
      animation: $("animation").value,
      spread: $("pose").classList.contains("on"),
      frame: +$("timeline").value,
      actors: view.actors.save(),
      eye: view.camera.position.toArray(),
      target: view.controls.target.toArray(),
    };
  }
  async function load() {
    const entry = await store((db) => request(db.get(list.value)));
    if (entry.room) await interior.restore(entry.room);
    if (!$("lockPose").checked) {
      $("animation").value = entry.animation;
      $("animation").onchange();
      $("playing").click();
      $("timeline").value = entry.frame;
      $("timeline").oninput();
      if (entry.spread) $("pose").click();
      await view.actors.load(entry.actors);
    }
    $("shadows").checked = entry.shadows;
    $("lighting").value = entry.preset;
    ranges.forEach((id, i) => {
      const el = $(id);
      if (el.disabled) return;
      el.value = entry.values[i];
      el.dispatchEvent(new Event("input"));
    });
    if (entry.night) $("light").click();
    if (!$("lockCamera").checked) {
      if ($("spin").checked) $("spin").click();
      view.camera.position.fromArray(entry.eye);
      view.controls.target.fromArray(entry.target);
      view.controls.update();
    }
    view.render();
  }
  const failure = () => alert(t("Stockage indisponible"));
  function action(id, task) {
    $(id).onclick = async () => {
      document.body.inert = true;
      try {
        await task();
      } catch {
        failure();
      } finally {
        document.body.inert = false;
      }
    };
  }
  action("loadScene", load);
  action("deleteScene", async () => {
    await store((db) => db.delete(list.value));
    await refresh();
  });
  action("saveScene", async () => {
    if (!name.value.trim()) {
      queueMicrotask(() => requestAnimationFrame(() => name.focus()));
      return;
    }
    const data = snapshot();
    await store((db) => db.add(data));
    await refresh();
    list.value = data.id;
  });
  refresh().catch(failure);
}
