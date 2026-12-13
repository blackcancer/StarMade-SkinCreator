import assert from "node:assert/strict";
import { PNG } from "pngjs";

// Sample a 420 × 315 reference frame, following each tilted arm.
export function checkMarkers(buffer, view) {
  const { width, height, data } = PNG.sync.read(buffer);
  function color(x, y) {
    const i =
      4 *
      (Math.floor((y * height) / 315) * width + Math.floor((x * width) / 420));
    const [r, g, b] = data.subarray(i, i + 3);
    if (Math.min(r, g, b) > 160) return "white";
    if (r > 170 && b < 90) return "orange";
    if (b > 190 && g > 150 && r < 100) return "cyan";
    return "dark";
  }
  const right = view === "front" ? -1 : 1;
  for (const side of [-1, 1]) {
    const arm = (y) => color(210 + side * (31 + (y - 98) * 0.19), y);
    const expected = side === right ? "orange" : "cyan";
    for (const y of [110, 168])
      assert.equal(arm(y), expected, view + " " + expected);
    let stripes = 0;
    for (let y = 124; y < 157; y++) {
      if (arm(y) === "white" && arm(y - 1) !== "white") stripes++;
    }
    assert.equal(
      stripes,
      side === right ? 2 : 1,
      view + " stripes " + expected,
    );
  }
  assert.equal(
    color(210 + right * 10, 43),
    view === "bare" ? "dark" : "cyan",
    view + " helmet cyan",
  );
  assert.equal(
    color(210 - right * 8, 43),
    view === "bare" ? "dark" : "orange",
    view + " helmet orange",
  );
}
