import { execFileSync } from "node:child_process";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  readdirSync,
  mkdtempSync,
} from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";

const root = JSON.parse(readFileSync("package.json", "utf8"));
const {
  name,
  version,
  license,
  author,
  description,
  repository,
  homepage,
  bugs,
} = root;
const out = resolve(".tmp/packages");
mkdirSync(out, { recursive: true });
const cwd = mkdtempSync(resolve(".tmp/portable-"));
execFileSync(process.execPath, ["build.js", "--portable", cwd], {
  stdio: "inherit",
});
for (const file of [
  "README.md",
  "LICENSE",
  "packaging/cli.js",
  "packaging/site.js",
])
  copyFileSync(file, resolve(cwd, file.split("/").at(-1)));
const read = (file) => readFileSync(resolve(cwd, file), "utf8");
assert.equal(
  read("site/app.js").split("globalThis.__SKINCREATOR_LOCAL_ROOMS__").length,
  2,
);
for (const key of ["FILES", "HASH"])
  assert.equal(
    read("offline.js").split("globalThis.__LOCAL_" + key + "__").length,
    2,
  );
const sums = [];
for (const github of [false, true]) {
  const manifest = {
    name: github ? "@blackcancer/" + name : name,
    version,
    license,
    author,
    description,
    repository,
    homepage,
    bugs,
    type: "module",
    bin: { [name]: "cli.js" },
    engines: { node: ">=22.16.0" },
    dependencies: {
      "adm-zip": "0.6.1",
      "fast-xml-parser": "5.12.1",
      pngjs: "7.0.0",
    },
    publishConfig: {
      access: "public",
      registry: github
        ? "https://npm.pkg.github.com"
        : "https://registry.npmjs.org",
    },
  };
  writeFileSync(
    resolve(cwd, "package.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  const [pack] = JSON.parse(
    execFileSync(
      "npm",
      ["pack", "--ignore-scripts", "--json", "--pack-destination", out],
      { cwd, encoding: "utf8" },
    ),
  );
  const expected = [
    "LICENSE",
    "README.md",
    "cli.js",
    "site.js",
    "blueprints.js",
    "offline.js",
    "package.json",
    "site/app.js",
    "site/collection.js",
    "site/notices.txt",
    ...readdirSync("public", { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map(
        (e) =>
          "site/" +
          e.parentPath.slice(7).replace(/^\//, "") +
          (e.parentPath.length > 6 ? "/" : "") +
          e.name,
      ),
  ];
  assert.deepEqual(pack.files.map((f) => f.path).sort(), expected.sort());
  const digest = createHash("sha256")
    .update(readFileSync(resolve(out, pack.filename)))
    .digest("hex");
  sums.push(digest + "  " + pack.filename);
  console.log(pack.filename, pack.size, pack.integrity);
}
writeFileSync(resolve(out, "SHA256SUMS"), sums.join("\n") + "\n");
