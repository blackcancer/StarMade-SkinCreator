const $ = (id) => document.getElementById(id);
export function divider() {
  const bar = $("splitGrip"),
    views = $("views");
  const vertical = () => getComputedStyle(views).flexDirection === "row";
  const set = (value) => {
    const share = Math.max(20, Math.min(80, Math.round(value)));
    bar.setAttribute("aria-valuenow", share);
    $("stage").style.setProperty("--share", share + "%");
  };
  new ResizeObserver(() =>
    bar.setAttribute(
      "aria-orientation",
      vertical() ? "vertical" : "horizontal",
    ),
  ).observe(views);
  bar.onpointerdown = (e) => bar.setPointerCapture(e.pointerId);
  bar.onpointermove = (e) => {
    if (!bar.hasPointerCapture(e.pointerId)) return;
    const r = views.getBoundingClientRect();
    set(
      100 *
        (vertical()
          ? (e.clientX - r.left) / r.width
          : (e.clientY - r.top) / r.height),
    );
  };
  bar.ondblclick = () => set(50);
  bar.onkeydown = (e) => {
    const share = +bar.getAttribute("aria-valuenow");
    const next = {
      ArrowLeft: share - 1,
      ArrowRight: share + 1,
      ArrowUp: share - 1,
      ArrowDown: share + 1,
      Home: 20,
      End: 80,
      Enter: 50,
    }[e.key];
    if (next !== undefined) {
      e.preventDefault();
      set(next);
    }
  };
}
export function magnifier(p, maps, e) {
  const lens = $("lens"),
    factor = +$("magnifier").value;
  lens.hidden = !p || !factor;
  if (lens.hidden) return;
  const count = 2 * Math.floor(64 / factor) + 1;
  const size = count * factor;
  lens.width = lens.height = size;
  const c = lens.getContext("2d");
  c.imageSmoothingEnabled = false;
  const radius = (count - 1) / 2;
  c.drawImage(
    maps[p.i],
    p.x - radius,
    p.y - radius,
    count,
    count,
    0,
    0,
    size,
    size,
  );
  c.strokeStyle = "#000";
  c.lineWidth = 3;
  c.strokeRect(radius * factor, radius * factor, factor, factor);
  c.strokeStyle = "#5efcff";
  c.lineWidth = 1;
  c.strokeRect(
    radius * factor + 0.5,
    radius * factor + 0.5,
    factor - 1,
    factor - 1,
  );
  const r = $("stage").getBoundingClientRect();
  const scale = r.width / $("stage").offsetWidth;
  const x = (e.clientX - r.left) / scale,
    y = (e.clientY - r.top) / scale;
  lens.style.left =
    (x + size + 24 < r.width / scale ? x + 18 : x - size - 18) + "px";
  lens.style.top =
    Math.max(0, Math.min(y - size / 2, r.height / scale - size - 4)) + "px";
}
