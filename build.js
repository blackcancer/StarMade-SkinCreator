import { blueprints } from "./blueprints.js";
import { resolve } from "node:path";
import { build } from "esbuild";
import { writeFileSync, cpSync, readFileSync, mkdirSync } from "node:fs";
import instrument from "istanbul-lib-instrument";
import { character, cache } from "./packaging/site.js";
const portable = process.argv.includes("--portable") && process.argv.at(-1);
const testing = process.argv.includes("--coverage");
const dir = portable
  ? resolve(portable, "site")
  : testing
    ? ".tmp/site"
    : "dist";
const root = process.env.STARMADE_DIR || "/srv/StarMade";
const base =
  process.env.STARMADE_CHARACTER || resolve(root, "data/models/character");
mkdirSync(dir, { recursive: true });
cpSync("public", dir, { recursive: true });
if (!portable) {
  character(base, dir);
  mkdirSync(".tmp", { recursive: true });
  writeFileSync(
    ".tmp/blueprints.json",
    JSON.stringify(
      blueprints(process.env.STARMADE_DIR || resolve(base, "../../..")),
    ),
  );
}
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
  plugins: portable
    ? [
        {
          name: "local-game",
          setup(api) {
            api.onResolve({ filter: /blueprints\.json$/ }, () => ({
              path: "blueprints",
              namespace: "local-game",
            }));
            api.onLoad({ filter: /.*/, namespace: "local-game" }, () => ({
              contents: "export default globalThis.__SKINCREATOR_LOCAL_ROOMS__",
            }));
          },
        },
      ]
    : testing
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
if (portable) {
  await build({
    entryPoints: ["blueprints.js"],
    format: "esm",
    platform: "node",
    bundle: true,
    minify: true,
    external: ["pngjs", "fast-xml-parser", "adm-zip"],
    outfile: resolve(portable, "blueprints.js"),
  });
  await build({
    stdin: {
      contents:
        'import {offline} from "./src/offline.js";offline(self,globalThis.__LOCAL_FILES__,globalThis.__LOCAL_HASH__)',
      resolveDir: process.cwd(),
    },
    bundle: true,
    minify: true,
    outfile: resolve(portable, "offline.js"),
  });
} else {
  const source = readFileSync("src/offline.js", "utf8");
  const { files, revision } = cache(dir, source);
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
}
