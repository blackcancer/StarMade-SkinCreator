import { stroke } from "./paint.js";
const $ = (id) => document.getElementById(id);
export function polyline(options, apply) {
  const preview = $("pathPreview"),
    bar = $("pathActions");
  let points = [];
  const curve = () => options().tool === "bezier";
  const ready = () => points.length >= (curve() ? 4 : 2);
  function render(vertices) {
    preview.width = preview.height = $("atlas").width;
    const first = vertices[0];
    stroke(preview, { ...options(), vertices }, first)([first]);
  }
  function sync() {
    preview.hidden = bar.hidden = !points.length;
    $("curveHelp").hidden = !curve();
    $("curveHelp").nextElementSibling.hidden = $("closePath").hidden = curve();
    $("finishPath").disabled = !ready();
    $("closePath").disabled = points.length < 3;
    if (points.length) render(points);
  }
  function reset() {
    points = [];
    sync();
  }
  function finish(close) {
    if (!ready()) return;
    apply(close ? [...points, points[0]] : points);
    reset();
  }
  function back() {
    points.pop();
    sync();
  }
  $("finishPath").onclick = () => finish(false);
  $("closePath").onclick = () => finish(true);
  $("backPoint").onclick = back;
  $("cancelPath").onclick = reset;
  $("paper").ondblclick = () => finish(false);
  return {
    reset,
    add(p) {
      if (points.length === 4 && curve()) points.pop();
      points.push(p);
      sync();
    },
    hover(p) {
      if (points.length && !(curve() && ready())) render([...points, p]);
    },
    key(e) {
      if (!points.length) return false;
      if (e.key === "Enter") finish(false);
      else if (e.key === "Escape") reset();
      else if (e.key === "Backspace") back();
      else return false;
      e.preventDefault();
      return true;
    },
  };
}
