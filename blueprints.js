import { readFileSync, readdirSync } from "node:fs";
import { PNG } from "pngjs";
import { BlockConfig, parseSmd3 } from "starmade-decoder";
import {
  blockDefinitionFromConfig,
  createStarMadeEncodedCubeShapeFaces,
  resolveStarMadeBlockTextureId,
  segmentBlockPosition,
} from "starmade-3d";
import { deflateSync } from "node:zlib";

// Bake a small walkable section of each stock blueprint, without writing
// sidecars in the installation. Coordinates are relative to the floor block.
export function blueprints(root) {
  const read = (name) => readFileSync(root + "/data/config/" + name, "utf8");
  const config = BlockConfig.fromXml(
    read("BlockConfig.xml"),
    BlockConfig._parseBlockTypes(read("BlockTypes.properties")),
  );
  const defs = new Map(config.all.map((d) => [d.id, d]));
  const tileIds = [],
    shapes = new Map();
  const pack = (bytes) => deflateSync(bytes).toString("base64");
  function bake(path, origin) {
    const dir = root + "/" + path + "/DATA/";
    const cells = new Map(),
      lights = [],
      position = [],
      uv = [],
      emission = [];
    for (const name of readdirSync(dir)
      .filter((f) => f.endsWith(".smd3"))
      .sort()) {
      const { segments } = parseSmd3(readFileSync(dir + name));
      for (const segment of segments)
        segment.blocks.forEach(({ type, orientation, active }, i) => {
          if (!type) return;
          const p = segmentBlockPosition(i);
          const xyz = ["x", "y", "z"].map(
            (a, j) => segment[a] + p[a] - 16 - origin[j],
          );
          const [x, y, z] = xyz;
          if (Math.abs(x) > 8 || Math.abs(z) > 9 || y < 0 || y > 6) return;
          const block = blockDefinitionFromConfig(defs.get(type));
          if (
            block.drawOnlyInBuildMode &&
            !block.lightSource &&
            !block.lodShape.endsWith("Bar")
          )
            return;
          if (block.lightSource)
            lights.push({
              xyz: [x, y - 0.5, z],
              color: block.lightSourceColor,
              distance: x * x + z * z + (y - 1.4) ** 2,
            });
          cells.set(xyz.join(), { xyz, block, orientation, active });
        });
    }
    if (!cells.has("0,0,0") || cells.has("0,1,0") || cells.has("0,2,0"))
      throw Error("Invalid floor in " + path);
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
        if (!tileIds.includes(tile)) tileIds.push(tile);
        const index = tileIds.indexOf(tile);
        const axes = [0, 1, 2].sort(
          (a, b) => Math.abs(normal[a]) - Math.abs(normal[b]),
        );
        const scale = block.lodShape.endsWith("Bar")
          ? [0.18, 0.18, 1]
          : [1, 1, 1];
        for (const id of [0, 1, 2, 0, 2, 3]) {
          const v = vertices[id];
          position.push(
            ...v.map(
              (q, i) => xyz[i] + 0.5 * q * scale[i] - (i === 1 ? 0.5 : 0),
            ),
          );
          uv.push(
            ((index % 8) + 0.5 + 0.48 * v[axes[0]]) / 8,
            (Math.floor(index / 8) + 0.5 - 0.48 * v[axes[1]]) / 16,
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
    console.log(
      path,
      cells.size,
      "blocks",
      lights.length,
      "lights",
      position.length / 9,
      "triangles",
    );
    return pack(
      JSON.stringify({ position, uv, emission, lights: lights.slice(0, 6) }),
    );
  }
  const rooms = {
    isanth: bake("blueprints/Isanth Type-PNR-25-B", [0, -3, -5]),
    outpost: bake("blueprints-stations/shop/Trade Outpost", [-6, 108, 0]),
  };
  if (tileIds.length > 128) throw Error("Station tile atlas full");
  const atlas = Buffer.alloc(512 * 1024 * 4),
    layers = new Map();
  for (const [i, tile] of tileIds.entries()) {
    const layer = Math.floor(tile / 256);
    if (!layers.has(layer))
      layers.set(
        layer,
        PNG.sync.read(
          readFileSync(
            root + "/data/textures/block/Default/64/t00" + layer + ".png",
          ),
        ).data,
      );
    for (let y = 0; y < 64; y++) {
      const offset =
        ((Math.floor((tile % 256) / 16) * 64 + y) * 1024 + (tile % 16) * 64) *
        4;
      layers
        .get(layer)
        .copy(
          atlas,
          ((Math.floor(i / 8) * 64 + y) * 512 + (i % 8) * 64) * 4,
          offset,
          offset + 256,
        );
    }
  }
  return { rooms, atlas: pack(atlas) };
}
