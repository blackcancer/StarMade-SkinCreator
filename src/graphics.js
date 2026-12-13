import { stroke, surface } from "./paint.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function graphics() {
  const editor = $("tipDialog"),
    sample = $("brushSample"),
    pairs = [
      ["brushSize", "size"],
      ["brushSoftness", "hardness"],
      ["brushHeight", "ratio"],
    ];
  function preview() {
    const c = surface(sample.width);
    const points = Array.from({ length: 260 }, (_, i) => ({
      x: i + 30,
      y: Math.round(52 - 24 * Math.sin(i / 30)),
      join: true,
    }));
    stroke(
      c,
      {
        tool: "pen",
        shape: "custom",
        size: +$("brushSize").value,
        ratio: +$("brushHeight").value,
        hardness: +$("brushSoftness").value,
        color: $("color").value,
        alpha: +$("alpha").value / 100,
      },
      points[0],
    )(points);
    const ctx = sample.getContext("2d");
    ctx.clearRect(0, 0, sample.width, sample.height);
    ctx.drawImage(c, 0, 0);
  }
  for (const [id] of pairs) $(id).oninput = preview;
  $("tipEditor").onclick = () => {
    editor.showModal();
    for (const [id, source] of pairs) {
      $(id).value = $(source).value;
      $(id).dispatchEvent(new Event("input"));
    }
  };
  $("acceptTip").onclick = () => {
    for (const [id, source] of pairs) {
      $(source).value = $(id).value;
      $(source).dispatchEvent(new Event("input"));
    }
    $("brushShape").value = "custom";
    $("brushShape").onchange();
    editor.close();
  };
  $("cancelTip").onclick = () => editor.close();
  const stops = [];
  const values = () =>
    stops
      .map(({ position, color }) => ({
        at: position.value / 100,
        color: color.value,
      }))
      .sort((a, b) => a.at - b.at);
  function paint() {
    const colors = values().map(
      (s) => s.color + " " + Math.round(s.at * 100) + "%",
    );
    $("ramp").style.background =
      "linear-gradient(to right, " +
      [$("color").value, ...colors, $("secondary").value].join(", ") +
      ")";
  }
  $("secondary").addEventListener("input", paint);
  $("color").addEventListener("input", paint);
  $("addStop").onclick = () => {
    const row = document.createElement("div"),
      position = document.createElement("input"),
      color = document.createElement("input"),
      remove = document.createElement("button");
    color.type = "color";
    color.value = "#ffffff";
    position.type = "range";
    position.min = 1;
    position.max = 99;
    const gaps = [0, ...values().map((s) => s.at), 1];
    let best = 0;
    for (let i = 1; i < gaps.length; i++) {
      const gap = gaps[i] - gaps[i - 1];
      if (gap > best) {
        best = gap;
        position.value = Math.round((gaps[i] + gaps[i - 1]) * 50);
      }
    }
    row.append(color, position, remove);
    $("stopList").append(row);
    const entry = { color, position, remove };
    stops.push(entry);
    remove.textContent = "×";
    remove.onclick = () => {
      stops.splice(stops.indexOf(entry), 1);
      row.remove();
      paint();
    };
    color.oninput = paint;
    position.oninput = () => {
      position.style.setProperty("--progress", position.value + "%");
      paint();
    };
    position.oninput();
    labels();
  };
  function labels() {
    for (const entry of stops) {
      entry.position.setAttribute("aria-label", t("Position"));
      entry.color.setAttribute("aria-label", t("Couleur"));
      entry.remove.title = t("Supprimer");
    }
  }
  return { values, paint, labels };
}
