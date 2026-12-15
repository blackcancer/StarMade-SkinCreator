import { seamGroups } from "./seams.js";
import { Vector2, Vector3, Triangle, Line3 } from "three";
import { surface, context } from "./paint.js";
import { t } from "./locale.js";

export const regions = [
  "Tête",
  "Torse",
  "Bras gauche",
  "Bras droit",
  "Jambe gauche",
  "Jambe droite",
  "Casque",
];
const tag = (name) => {
  if (/Head|Neck/.test(name)) return 0;
  if (/LArm/.test(name)) return 2;
  if (/RArm/.test(name)) return 3;
  if (/LLeg/.test(name)) return 4;
  if (/RLeg/.test(name)) return 5;
  return 1;
};
function dominant(mesh, ids) {
  const { skinIndex, skinWeight } = mesh.geometry.attributes;
  const votes = [0, 0, 0, 0, 0, 0];
  for (const id of ids)
    for (let k = 0; k < skinWeight.itemSize; k++) {
      const bone = mesh.skeleton.bones[skinIndex.getComponent(id, k)];
      votes[tag(bone.name)] += skinWeight.getComponent(id, k);
    }
  return votes.indexOf(Math.max(...votes));
}
function baryUV(face, w) {
  const [a, b, c] = face.tex;
  return new Vector2()
    .addScaledVector(a, w.x)
    .addScaledVector(b, w.y)
    .addScaledVector(c, w.z);
}
// The undeformed bind pose is symmetric about X. Texture islands and the
// triangles on either side need not have the same ordering or winding.
function mirror(faces, face, w) {
  const { a, b, c } = face.triangle;
  const p = new Vector3()
    .addScaledVector(a, w.x)
    .addScaledVector(b, w.y)
    .addScaledVector(c, w.z);
  p.x = -p.x;
  const tmp = new Vector3(),
    nearest = new Vector3();
  let best,
    distance = Infinity;
  for (const f of faces) {
    f.triangle.closestPointToPoint(p, tmp);
    const d = tmp.distanceToSquared(p);
    if (d < distance) {
      best = f;
      distance = d;
      nearest.copy(tmp);
    }
  }
  return {
    face: best,
    uv: baryUV(best, best.triangle.getBarycoord(nearest, new Vector3())),
  };
}
function key(p) {
  return p
    .toArray()
    .map((n) => Math.round(n * 10000))
    .join(",");
}
function edges(faces) {
  const byEdge = new Map();
  for (const f of faces)
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3,
        a = f.points[i],
        b = f.points[j];
      const hash = [key(a), key(b)].sort().join(":");
      const edge = { f, line: new Line3(a, b), start: f.tex[i], end: f.tex[j] };
      const other = byEdge.get(hash);
      if (other) {
        f.adjacent.set(other.f, edge);
        other.f.adjacent.set(f, other);
      }
      byEdge.set(hash, edge);
    }
}
export function anatomy(meshes, part, size) {
  const faces = [],
    zones = new Map(),
    mask = surface(size),
    coverage = new ImageData(size, size);
  const chunks = meshes.map((mesh) => {
    const {
      index,
      attributes: { uv, position },
    } = mesh.geometry;
    const triangles = [];
    for (let i = 0; i < index.count; i += 3) {
      const ids = [0, 1, 2].map((j) => index.getX(i + j));
      const tex = ids.map((id) => new Vector2().fromBufferAttribute(uv, id));
      const points = ids.map((id) =>
        new Vector3().fromBufferAttribute(position, id),
      );
      const triangle = new Triangle(...points);
      const area = part ? 6 : dominant(mesh, ids);
      const f = { tex, points, triangle, area, ids, adjacent: new Map() };
      if (!zones.has(area)) zones.set(area, new ImageData(size, size));
      const partMask = zones.get(area);
      faces.push(f);
      triangles.push(f);
      // Sample at pixel centres so shared edges between triangles stay covered.
      const [a, b, c] = tex.map((v) => v.clone().multiplyScalar(size));
      const min = a.clone().min(b).min(c).floor().clampScalar(0, size),
        max = a.clone().max(b).max(c).ceil().clampScalar(0, size);
      const cross = (u, v, x, y) =>
        (v.x - u.x) * (y - u.y) - (v.y - u.y) * (x - u.x);
      for (let y = min.y; y < max.y; y++)
        for (let x = min.x; x < max.x; x++) {
          const ab = cross(a, b, x + 0.5, y + 0.5),
            bc = cross(b, c, x + 0.5, y + 0.5),
            ca = cross(c, a, x + 0.5, y + 0.5);
          if (Math.min(ab, bc, ca) >= 0 || Math.max(ab, bc, ca) <= 0) {
            const alpha = 4 * (y * size + x) + 3;
            coverage.data[alpha] = partMask.data[alpha] = 255;
          }
        }
    }
    mesh.userData.faces = triangles;
    return { mesh, triangles };
  });
  // Upload each UV mask once instead of issuing two canvas calls per texel.
  context(mask).putImageData(coverage, 0, 0);
  const zoneCanvases = new Map();
  for (const [area, image] of zones) {
    const canvas = surface(size);
    context(canvas).putImageData(image, 0, 0);
    zoneCanvases.set(area, canvas);
  }
  edges(faces);
  const labels = [];
  for (const area of new Set(faces.map((f) => f.area))) {
    const points = faces
      .filter((f) => f.area === area)
      .map((f) =>
        f.tex.reduce((s, p) => s.add(p), new Vector2()).divideScalar(3),
      );
    const center = points
      .reduce((s, p) => s.add(p), new Vector2())
      .divideScalar(points.length);
    points.sort(
      (a, b) => a.distanceToSquared(center) - b.distanceToSquared(center),
    );
    labels.push({ area, points });
  }
  return {
    mask,
    seams: seamGroups(faces, size),
    zone: (id) => zoneCanvases.get(id),
    show(visible) {
      for (const { mesh, triangles } of chunks) {
        const keep = triangles.filter((f) => visible[f.area]);
        mesh.userData.faces = keep;
        const { geometry } = mesh;
        geometry.index.array.set(keep.flatMap((f) => f.ids));
        geometry.index.needsUpdate = true;
        geometry.setDrawRange(0, keep.length * 3);
        mesh.boundingSphere = null;
        mesh.visible = !!keep.length;
      }
    },
    sample(hit, symmetric) {
      const mesh = hit.object,
        face = mesh.userData.faces[hit.faceIndex];
      const list = [{ uv: hit.uv, face }];
      if (symmetric) {
        const tri = new Triangle(
          ...face.ids.map((i) => mesh.getVertexPosition(i, new Vector3())),
        );
        list.push(
          mirror(
            faces,
            face,
            tri.getBarycoord(
              mesh.worldToLocal(hit.point.clone()),
              new Vector3(),
            ),
          ),
        );
      }
      return list;
    },
    guide(ctx, wire, shade, names) {
      const n = ctx.canvas.width;
      if (shade) {
        ctx.fillStyle = "#030912cc";
        ctx.fillRect(0, 0, n, n);
        ctx.globalCompositeOperation = "destination-out";
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(mask, 0, 0, n, n);
        ctx.globalCompositeOperation = "source-over";
      }
      if (wire) {
        ctx.beginPath();
        for (const {
          tex: [a, b, c],
        } of faces) {
          ctx.moveTo(a.x * n, a.y * n);
          ctx.lineTo(b.x * n, b.y * n);
          ctx.lineTo(c.x * n, c.y * n);
          ctx.closePath();
        }
        ctx.strokeStyle = "#84e7ff88";
        ctx.stroke();
      }
      if (names) {
        ctx.font = "bold 26px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const placed = [];
        for (const { area, points } of labels) {
          const label = t(regions[area]),
            w = ctx.measureText(label).width + 18;
          const positions = points.map((at) => ({
            x: Math.min(n - w / 2, Math.max(w / 2, at.x * n)),
            y: Math.min(n - 20, Math.max(20, at.y * n)),
          }));
          // Prefer a central triangle, then minimise overlap for long labels.
          const score = (p) =>
            placed.reduce(
              (sum, other) =>
                sum +
                Math.max(0, 46 - Math.abs(p.y - other.y)) *
                  Math.max(0, (w + other.w) / 2 + 8 - Math.abs(p.x - other.x)),
              0,
            );
          const { x, y } = positions.reduce((best, p) =>
            score(p) < score(best) ? p : best,
          );
          placed.push({ x, y, w });
          ctx.fillStyle = "#101928ee";
          ctx.fillRect(x - w / 2, y - 19, w, 38);
          ctx.fillStyle = "#b7e5ff";
          ctx.fillText(label, x, y);
        }
      }
    },
  };
}
// Stitch across shared 3D edges without drawing a chord through unrelated UVs.
export function bridge(prev, next, n) {
  const a = prev.face.adjacent.get(next.face);
  if (!a) return;
  const b = next.face.adjacent.get(prev.face);
  if (a.start.equals(b.end) && a.end.equals(b.start)) return;
  const delta = a.end.clone().sub(a.start);
  const u = Math.min(
    1,
    Math.max(
      0,
      prev.uv.clone().sub(a.start).dot(delta) / (delta.lengthSq() || 1),
    ),
  );
  const v = a.line.start.distanceTo(b.line.start) < 0.0001 ? u : 1 - u;
  const point = (edge, k) =>
    edge.start.clone().lerp(edge.end, k).multiplyScalar(n).floor();
  return [point(a, u), point(b, v)];
}
