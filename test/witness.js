// Build an original calibration suit from the same UVs as the editor.
import { OgreMaxLoader } from "three-ogremax-loader";
import { Vector3, Triangle } from "three";
import { anatomy } from "../src/anatomy.js";
import { surface } from "../src/paint.js";

function pattern(area, { x, y, z }) {
  const navy = "#152338",
    slate = "#34465c",
    ice = "#ecf8ff",
    cyan = "#19d8ff",
    gold = "#ff9429";
  const a = Math.abs(x),
    b = Math.abs(z);
  const band = area === 2 ? cyan : gold;
  switch (area) {
    case 0:
      if (y > 0.54 || y < 0.34) return [navy];
      return [slate];
    case 1:
      if (y < -0.18 || y > 0.2) return [navy];
      if (b > 0.05 && a < 0.075 && y > -0.095 && y < 0.11) {
        const angle = y + 0.78 * a;
        if (Math.abs(angle - 0.077) < 0.016 || Math.abs(angle - 0.008) < 0.016)
          return [ice, cyan];
        return [navy];
      }
      return [Math.abs(y + 0.148) < 0.012 ? ice : slate];
    case 2:
    case 3:
      if (a > 0.64 || a < 0.21) return [navy];
      if (
        Math.abs(a - 0.385) < 0.024 ||
        (area === 3 && Math.abs(a - 0.48) < 0.024)
      )
        return [ice, band];
      return [a < 0.32 || a > 0.56 ? band : slate];
    case 4:
    case 5:
      if (y < -0.9 || y > -0.32) return [navy];
      return [y < -0.8 && y > -0.84 ? ice : slate];
    case 6:
      if (y > -0.075 && y < 0.082 && b > 0.12) return [navy];
      if (Math.abs(x - 0.063) < 0.027) return [gold, gold];
      if (Math.abs(x + 0.076) < 0.013) return [cyan, cyan];
      return [y < -0.115 ? navy : ice];
  }
}

async function pair(part) {
  const n = part ? 128 : 256;
  const mesh = await new OgreMaxLoader().load(
    "./assets/" + (part ? "AccHelmet" : "PlayerMdl") + ".scene",
  );
  const parts = [];
  mesh.traverse((child) => {
    if (child.isMesh) parts.push(child);
  });
  anatomy(parts, part, n);
  const maps = ["#152338", "#000000"].map((fill) => {
    const c = surface(n).getContext("2d");
    c.fillStyle = fill;
    c.fillRect(0, 0, n, n);
    return c;
  });
  const point = new Vector3(),
    weights = new Vector3(),
    pos = new Vector3();
  for (const item of parts)
    for (const face of item.userData.faces) {
      const vertices = face.tex.map((p) => new Vector3(p.x * n, p.y * n, 0));
      const uv = new Triangle(...vertices);
      const min = vertices
        .reduce((a, b) => a.min(b), vertices[0].clone())
        .floor();
      const max = vertices
        .reduce((a, b) => a.max(b), vertices[0].clone())
        .ceil();
      for (let y = min.y; y < max.y; y++)
        for (let x = min.x; x < max.x; x++) {
          point.set(x + 0.5, y + 0.5, 0);
          if (!uv.containsPoint(point)) continue;
          uv.getBarycoord(point, weights);
          pos.setScalar(0);
          face.points.forEach((v, i) =>
            pos.addScaledVector(v, weights.getComponent(i)),
          );
          const [color, emission = "#000000"] = pattern(face.area, pos);
          for (const [i, tint] of [color, emission].entries()) {
            maps[i].fillStyle = tint;
            maps[i].fillRect(x, y, 1, 1);
          }
        }
    }
  return maps.map((ctx) => [
    { visible: true, opacity: 100, canvas: ctx.canvas.toDataURL() },
  ]);
}
export async function witness() {
  const stacks = [...(await pair(0)), ...(await pair(1))];
  return JSON.stringify({
    version: 2,
    name: "Signal-12",
    archive: "",
    stacks,
    areas: [],
  });
}
