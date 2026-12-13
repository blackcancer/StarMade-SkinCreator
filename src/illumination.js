const $ = (id) => document.getElementById(id);
export function illumination(view) {
  const controls = ["exposure", "radiance", "halo", "attenuation"].map($);
  const tune = () =>
    view.tune(...controls.map((el) => el.value / 100), $("shadows").checked);
  for (const el of controls) el.oninput = tune;
  $("shadows").onchange = tune;
  $("resetLights").onclick = () => {
    $("shadows").checked = false;
    for (const el of controls) {
      el.value = el.defaultValue;
      el.dispatchEvent(new Event("input"));
    }
  };
  const scene = $("lighting");
  function snapshot(source, canvas) {
    view.lighting(source.value, $("power").value / 100);
    const model = $("model");
    canvas.width = model.width;
    canvas.height = model.height;
    canvas.getContext("2d").drawImage(model, 0, 0);
  }
  function compare() {
    snapshot($("lightA"), $("beforeLight"));
    snapshot($("lightB"), $("afterLight"));
    view.lighting(
      scene.value,
      $("light").classList.contains("on") ? 0.09 : $("power").value / 100,
    );
  }
  $("lightA").onchange = $("lightB").onchange = compare;
  $("compareLights").onclick = () => {
    view.showModel();
    for (const id of ["lightA", "lightB"]) {
      const el = $(id);
      el.replaceChildren();
      for (const opt of scene.options)
        if (!opt.disabled) el.add(new Option(opt.textContent, opt.value));
    }
    $("lightA").value = scene.value;
    $("lightB").value = scene.value === "studio" ? "isanth" : "studio";
    compare();
    $("lightPair").showModal();
  };
  $("closeLights").onclick = () => $("lightPair").close();
}
