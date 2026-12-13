import { studyRooms } from "./locations.js";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { PNG } from "pngjs";
import { BlockConfig, parseSmd3 } from "starmade-decoder";
import { blockDefinitionFromConfig, segmentBlockPosition } from "starmade-3d";
import { geometryForRoom } from "./src/rooms.js";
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
  const tileIds = [];
  const pack = (bytes) => deflateSync(bytes).toString("base64");
  function geometry(cells) {
    const mesh = geometryForRoom(
      cells,
      (tile) => {
        if (!tileIds.includes(tile)) tileIds.push(tile);
        return tileIds.indexOf(tile);
      },
      8,
      16,
    );
    return mesh;
  }
  function bake(path, origin) {
    let dir = root + "/" + path + "/DATA/";
    if (!existsSync(dir) && path.startsWith("blueprints/"))
      dir =
        root +
        "/" +
        path.replace("blueprints/", "blueprints-default/") +
        "/DATA/";
    const cells = new Map();
    let lightCount = 0;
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
          if (block.lightSource) lightCount++;
          cells.set(xyz.join(), { xyz, block, orientation, active });
        });
    }
    if (!cells.has("0,0,0") || cells.has("0,1,0") || cells.has("0,2,0"))
      throw Error("Invalid floor in " + path);
    const mesh = geometry(cells);
    console.log(
      path,
      cells.size,
      "blocks",
      lightCount,
      "lights",
      mesh.position.length / 9,
      "triangles",
    );
    return pack(JSON.stringify(mesh));
  }
  const rooms = {
    isanth: bake("blueprints/Isanth Type-PNR-25-B", [0, -3, -5]),
    outpost: bake("blueprints-stations/shop/Trade Outpost", [-6, 108, 0]),
  };
  const blocks = Object.fromEntries(
    config.all.map((d) => [d.id, blockDefinitionFromConfig(d)]),
  );
  for (const [name, cells] of Object.entries(studyRooms(blocks)))
    rooms[name] = pack(JSON.stringify(geometry(cells)));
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

  // 16 px samples of all stock tiles. Custom rooms can reference any block.
  const compact = Buffer.alloc(256 * 1024 * 4);
  for (let i = 0; i < 4; i++) {
    const layer =
      layers.get(i) ??
      PNG.sync.read(
        readFileSync(root + "/data/textures/block/Default/64/t00" + i + ".png"),
      ).data;
    for (let y = 0; y < 256; y++)
      for (let x = 0; x < 256; x++) {
        const offset = 4 * ((4 * y + 2) * 1024 + 4 * x + 2);
        layer.copy(compact, 4 * ((i * 256 + y) * 256 + x), offset, offset + 4);
      }
  }
  return {
    rooms,
    atlas: pack(atlas),
    blocks: pack(JSON.stringify(blocks)),
    compact: pack(compact),
  };
}
