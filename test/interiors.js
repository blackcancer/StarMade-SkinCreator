import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";
export function interiors() {
  const { rooms, atlas } = JSON.parse(
    readFileSync(".tmp/blueprints.json", "utf8"),
  );
  for (const [id, room] of Object.entries(rooms)) {
    const { position, uv, lights } = JSON.parse(
      inflateSync(Buffer.from(room, "base64")),
    );
    assert.equal(position.length % 9, 0);
    assert.equal(uv.length * 3, position.length * 2);
    assert.ok(uv.every((x) => Number.isFinite(x) && x >= 0 && x <= 1));
    assert.ok(position.length > 3000);
    assert.equal(lights.length, 6);
    if (id === "isanth" || id === "outpost") {
      assert.ok(
        lights.some(({ color: [r, g, b] }) =>
          id === "isanth" ? r > g : b > g,
        ),
      );
      assert.ok(
        lights.some(({ color: [r, g, b] }) => r === 1 && g === 1 && b === 1),
      );
    } else {
      const tones = {
        corridor: ["blue", "white"],
        alert: ["red"],
        hangar: ["white"],
        engine: ["orange"],
        cockpit: ["blue"],
        space: ["red", "white"],
      };
      const rgb = {
        blue: [0, 0.33333334, 1, 1],
        white: [1, 1, 1, 1],
        red: [1, 0, 0, 1],
        orange: [0.8980392, 0.37254903, 0, 1],
      };
      assert.deepEqual(
        new Set(lights.map((l) => l.color.join())),
        new Set(tones[id].map((name) => rgb[name].join())),
        id,
      );
    }
    const ground = [];
    for (let i = 0; i < position.length; i += 9) {
      const tri = position.slice(i, i + 9);
      if (
        [1, 4, 7].every((j) => tri[j] === 0) &&
        tri.every((x) => Math.abs(x) <= 0.5)
      )
        ground.push(tri);
    }
    assert.equal(ground.length, 2, "Clear floor beneath " + id);
  }
  assert.deepEqual(Object.keys(rooms), [
    "isanth",
    "outpost",
    "corridor",
    "alert",
    "hangar",
    "engine",
    "cockpit",
    "space",
  ]);
  assert.ok(atlas.length > 10000);
}
