import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  SkinDocument,
  SKIN_TEXTURE_FILES,
} from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";

const args = process.argv.slice(2);
assert.equal(
  args.length,
  5,
  "Expected export, solo cache, MP cache, server archive and texture directory",
);
const [source, solo, multiplayer, server, directory] = args;
const digest = (data) => ({
  bytes: data.length,
  sha256: createHash("sha256").update(data).digest("hex"),
});
const original = readFileSync(source);
const skin = SkinDocument.fromBuffer(original);
assert.equal(skin.files.size, 4);
const archives = { source: digest(original) };
for (const [label, file] of Object.entries({ solo, multiplayer, server })) {
  const copy = readFileSync(file);
  assert.ok(original.equals(copy), label);
  archives[label] = digest(copy);
}
const textures = {};
for (const [role, file] of Object.entries(SKIN_TEXTURE_FILES)) {
  const copy = readFileSync(join(directory, file));
  assert.ok(copy.equals(skin.texture(role)), role);
  textures[file] = digest(copy);
}
console.log(JSON.stringify({ archives, textures }, null, 2));
