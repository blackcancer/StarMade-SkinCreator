import { blueprints } from "./blueprints.js";
import { resolve } from "node:path";
import { build } from "esbuild";
import {
  writeFileSync,
  cpSync,
  copyFileSync,
  readFileSync,
  mkdirSync,
} from "node:fs";
import instrument from "istanbul-lib-instrument";
const testing = process.argv.includes("--coverage");
const dir = testing ? ".tmp/site" : "dist";
mkdirSync(dir + "/assets", { recursive: true });
cpSync("public", dir, { recursive: true });
const base =
  process.env.STARMADE_CHARACTER || "/srv/StarMade/data/models/character";
for (const name of ["PlayerMdl", "AccHelmet"])
  for (const ext of ["scene", "mesh.xml", "skeleton.xml", "material"])
    copyFileSync(
      base + "/" + name + "." + ext,
      dir + "/assets/" + name + "." + ext,
    );
for (const name of ["playertex", "playerhelm"])
  for (const ext of ["", "_em"])
    copyFileSync(
      base + "/" + name + ext + ".png",
      dir + "/assets/" + name + ext + ".png",
    );
mkdirSync(".tmp", { recursive: true });
writeFileSync(
  ".tmp/blueprints.json",
  JSON.stringify(
    blueprints(process.env.STARMADE_DIR || resolve(base, "../../..")),
  ),
);
await build({
  entryPoints: testing
    ? { app: "src/app.js", raster: "test/raster.js" }
    : { app: "src/app.js" },
  bundle: true,
  format: "esm",
  outdir: dir,
  minify: !testing,
  preserveSymlinks: true,
  alias: {
    "three/addons": "./node_modules/three/examples/jsm",
    three: "./node_modules/three",
    "node:zlib": "./src/zip.js",
    "node:os": "./src/zip.js",
  },
  inject: ["./buffer.js"],
  plugins: testing
    ? [
        {
          name: "coverage",
          setup(api) {
            api.onLoad({ filter: /\.js$/ }, ({ path }) => {
              if (path.startsWith(process.cwd() + "/src/"))
                return {
                  contents: instrument
                    .createInstrumenter({ esModules: true })
                    .instrumentSync(readFileSync(path, "utf8"), path),
                };
            });
          },
        },
      ]
    : [],
});
await build({
  stdin: {
    contents: 'import {attach} from "./src/collection.js";attach(self);',
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: dir + "/collection.js",
});
const licenses = [
  "three",
  "starmade-3d",
  "three-ogremax-loader",
  "starmade-decoder",
  "fflate",
  "buffer",
  "base64-js",
  "ieee754",
  "lucide",
];
writeFileSync(
  dir + "/notices.txt",
  licenses
    .map(
      (name) =>
        name + "\n" + readFileSync("node_modules/" + name + "/LICENSE", "utf8"),
    )
    .join("\n\n"),
);

// Cache names follow actual asset digests, including same-version rebuilds.
import { createHash } from "node:crypto";
import { readdirSync, statSync } from "node:fs";
const hash = createHash("sha256");
const files = ["./"];
for (const file of readdirSync(dir, { recursive: true }).sort()) {
  if (
    file === "worker.js" ||
    file === "raster.js" ||
    !statSync(dir + "/" + file).isFile()
  )
    continue;
  files.push("./" + file);
  hash.update(file).update(readFileSync(dir + "/" + file));
}
const source = readFileSync("src/offline.js", "utf8");
const revision = hash.update(source).digest("hex");
await build({
  stdin: {
    contents:
      'import {offline} from "./src/offline.js";offline(self,' +
      JSON.stringify(files) +
      ',"' +
      revision +
      '")',
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  outfile: dir + "/worker.js",
});
