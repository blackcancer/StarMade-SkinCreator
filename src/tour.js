import * as T from "three";
const $ = (id) => document.getElementById(id);
export function tour({
  renderer,
  scene,
  group,
  head,
  h,
  camera,
  backdrop,
  render,
  showModel,
}) {
  const dialog = $("tour"),
    canvas = $("tourCanvas"),
    ctx = canvas.getContext("2d");
  let lens, frame, drag, last;
  const held = new Set();
  const moves = {
    ArrowUp: [0, 0, -1],
    ArrowDown: [0, 0, 1],
    ArrowLeft: [-1, 0, 0],
    ArrowRight: [1, 0, 0],
    PageUp: [0, 1, 0],
    PageDown: [0, -1, 0],
  };
  function draw() {
    const target = renderer.domElement;
    canvas.width = target.width;
    canvas.height = target.height;
    backdrop.uncut();
    group.visible = !$("eyeView").checked;
    renderer.render(scene, lens);
    ctx.drawImage(target, 0, 0);
    group.visible = true;
    render();
  }
  function home() {
    lens = camera.clone();
    lens.rotation.reorder("YXZ");
    if ($("eyeView").checked) {
      head.getWorldPosition(lens.position);
      lens.rotation.set(0, Math.PI, 0);
      lens.fov = 75;
      lens.updateProjectionMatrix();
    }
    draw();
  }
  function move(keys, step) {
    const delta = new T.Vector3();
    for (const key of keys) delta.add(new T.Vector3(...moves[key]));
    lens.position.add(
      delta
        .normalize()
        .applyQuaternion(lens.quaternion)
        .multiplyScalar(step * h),
    );
    draw();
  }
  function tick(now) {
    if (held.size) move(held, Math.min(0.08, (now - last) / 1000));
    last = now;
    frame = requestAnimationFrame(tick);
  }
  $("explore").onclick = () => {
    showModel();
    $("eyeView").checked = false;
    dialog.showModal();
    home();
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  dialog.onclose = () => {
    held.clear();
    cancelAnimationFrame(frame);
    drag = null;
    render();
  };
  $("tourClose").onclick = () => dialog.close();
  $("tourHome").onclick = $("eyeView").onchange = home;
  dialog.onkeydown = (e) => {
    if (Object.hasOwn(moves, e.key)) {
      e.preventDefault();
      held.add(e.key);
    }
  };
  dialog.onkeyup = (e) => held.delete(e.key);
  window.addEventListener("blur", () => held.clear());
  for (const button of dialog.querySelectorAll("[data-step]"))
    button.onclick = () => move([button.dataset.step], 0.25);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = {
      x: e.clientX,
      y: e.clientY,
      rx: lens.rotation.x,
      ry: lens.rotation.y,
    };
  };
  canvas.onpointermove = (e) => {
    if (!drag) return;
    lens.rotation.y = drag.ry - (e.clientX - drag.x) * 0.006;
    lens.rotation.x = T.MathUtils.clamp(
      drag.rx - (e.clientY - drag.y) * 0.006,
      -1.55,
      1.55,
    );
    draw();
  };
  canvas.onlostpointercapture = () => (drag = null);
}
