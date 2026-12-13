#!/usr/bin/env node
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { character, cache } from "./site.js";
import { blueprints } from "./blueprints.js";

const [game, output] = process.argv.slice(2);
if (!game || game === "--help") {
  console.log(
    "Usage: starmade-skincreator <StarMade directory> [new output directory]",
  );
  process.exitCode = game ? 0 : 1;
} else {
  const root = resolve(game);
  const target = resolve(output || "skincreator-site");
  const source = fileURLToPath(new URL("./site", import.meta.url));
  const rooms = blueprints(root);
  // Never merge generated game data with an existing user directory.
  mkdirSync(target);
  cpSync(source, target, { recursive: true });
  character(resolve(root, "data/models/character"), target);
  const app = readFileSync(source + "/app.js", "utf8");
  writeFileSync(
    target + "/app.js",
    app.replace("globalThis.__SKINCREATOR_LOCAL_ROOMS__", () =>
      JSON.stringify(rooms),
    ),
  );
  const worker = readFileSync(new URL("./offline.js", import.meta.url), "utf8");
  const { files, revision } = cache(target, worker);
  writeFileSync(
    target + "/worker.js",
    worker
      .replace("globalThis.__LOCAL_FILES__", () => JSON.stringify(files))
      .replace("globalThis.__LOCAL_HASH__", JSON.stringify(revision)),
  );
  console.log("Site ready:", target);
  console.log(
    "Serve locally with: npx http-server -a 127.0.0.1 -p 8007 -c-1",
    JSON.stringify(target),
  );
}
