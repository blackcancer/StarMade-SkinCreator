import { parseSmd3 } from "../node_modules/starmade-decoder/dist/smd3/Smd3Parser.js";
import { BlueprintZip } from "../node_modules/starmade-decoder/dist/smd3/BlueprintZip.js";
import {
  createStarMadeEncodedCubeShapeFaces,
  resolveStarMadeBlockTextureId,
  segmentBlockPosition,
} from "starmade-3d";
const limit = 24 * 1024 * 1024;
export function readShip(name, bytes, defs) {
  if (bytes.length > limit) throw Error();
  const data = /\.sment$/i.test(name)
    ? [
        ...new BlueprintZip(bytes, {
          maxInputBytes: limit,
          maxEntryBytes: limit,
          maxTotalBytes: 2 * limit,
          maxEntries: 2048,
        }).getEntries(),
      ]
        .filter(([path]) => /^(?:[^/]+\/)?DATA\/[^/]+\.smd3$/i.test(path))
        .map(([, entry]) => entry)
    : [bytes];
  const cells = new Map();
  let remaining = 2 ** 21;
  for (const buffer of data) {
    const { segments } = parseSmd3(buffer, { maxBlocks: remaining });
    remaining -= segments.length * 32768;
    for (const segment of segments)
      segment.blocks.forEach(({ type, orientation, active }, i) => {
        if (!type) return;
        const block = defs[type];
        if (
          !block ||
          (block.drawOnlyInBuildMode &&
            !block.lightSource &&
            !block.lodShape.endsWith("Bar"))
        )
          return;
        if (cells.size >= 120000) throw Error();
        const p = segmentBlockPosition(i);
        const xyz = ["x", "y", "z"].map((a) => segment[a] + p[a] - 16);
        cells.set(xyz.join(), { xyz, block, orientation, active });
      });
  }
  const floors = walkable(cells);
  if (!floors.length) throw Error();
  return { cells, floors };
}
export function walkable(cells) {
  const floors = [];
  for (const { xyz, block } of cells.values()) {
    const [x, y, z] = xyz;
    const above = (i) => cells.has([x, y + i, z].join());
    if (
      block.blockStyle !== 0 ||
      block.slab ||
      block.transparent ||
      above(1) ||
      above(2)
    )
      continue;
    const ceiling = [3, 4, 5, 6].some(above);
    let score = ceiling ? 80 : 0;
    for (const [dx, dz] of [
      [0, 0],
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      for (let dy = 1; dy <= 5; dy++) {
        const hit = cells.get([x + dx, y + dy, z + dz].join());
        if (!hit) continue;
        if (hit.block.lightSource) score += 20 / (1 + Math.abs(dy - 2));
        if (dy <= 2) score -= 2;
        break;
      }
    }
    floors.push({ xyz, score });
  }
  return floors.sort((a, b) => b.score - a.score).map((p) => p.xyz);
}

export function geometryForRoom(cells, textureSlot, columns, rows) {
  const position = [],
    uv = [],
    emission = [],
    lights = [],
    shapes = new Map();
  for (const {
    xyz: [x, y, z],
    block,
  } of cells.values())
    if (block.lightSource)
      lights.push({
        xyz: [x, y - 0.5, z],
        color: block.lightSourceColor,
        distance: x * x + z * z + (y - 1.4) ** 2,
      });
  for (const { xyz, block, orientation, active } of cells.values()) {
    const key = block.id + "-" + orientation;
    if (!shapes.has(key))
      shapes.set(
        key,
        createStarMadeEncodedCubeShapeFaces({
          block,
          orientation,
          slab: block.slab,
        }),
      );
    for (const {
      surface,
      normal,
      sourceSide,
      vertices,
      fullAxisSide,
    } of shapes.get(key)) {
      if (!surface) continue;
      const neighbour = cells.get(
        xyz.map((v, k) => v + normal[k]).join(),
      )?.block;
      if (
        fullAxisSide !== null &&
        neighbour &&
        neighbour.blockStyle === 0 &&
        !neighbour.transparent &&
        !neighbour.slab
      )
        continue;
      const tile = resolveStarMadeBlockTextureId(
        block,
        sourceSide,
        orientation,
        active,
      );
      const index = textureSlot(tile);
      const axes = [0, 1, 2].sort(
        (a, b) => Math.abs(normal[a]) - Math.abs(normal[b]),
      );
      const scale = block.lodShape.endsWith("Bar")
        ? [0.18, 0.18, 1]
        : [1, 1, 1];
      for (const id of [0, 1, 2, 0, 2, 3]) {
        const v = vertices[id];
        position.push(
          ...v.map((q, i) => xyz[i] + 0.5 * q * scale[i] - (i === 1 ? 0.5 : 0)),
        );
        uv.push(
          ((index % columns) + 0.5 + 0.48 * v[axes[0]]) / columns,
          (Math.floor(index / columns) + 0.5 - 0.48 * v[axes[1]]) / rows,
        );
        emission.push(
          ...(block.lightSource
            ? block.lightSourceColor.slice(0, 3)
            : [0, 0, 0]),
        );
      }
    }
  }
  lights.sort((a, b) => a.distance - b.distance);

  return { position, uv, emission, lights: lights.slice(0, 6) };
}
export function localRoom(cells, origin) {
  const neighbours = new Map();
  for (let x = -8; x <= 8; x++)
    for (let y = 0; y <= 6; y++)
      for (let z = -9; z <= 9; z++) {
        const cell = cells.get(
          [x + origin[0], y + origin[1], z + origin[2]].join(),
        );
        if (cell) neighbours.set([x, y, z].join(), { ...cell, xyz: [x, y, z] });
      }
  return geometryForRoom(neighbours, (id) => id, 16, 64);
}
