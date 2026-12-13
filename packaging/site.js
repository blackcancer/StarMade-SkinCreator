import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs";
import { createHash } from "node:crypto";

export function character(base, dir) {
  mkdirSync(dir + "/assets", { recursive: true });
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
}

export function cache(dir, source) {
  const hash = createHash("sha256");
  const files = ["./"];
  for (const name of readdirSync(dir, { recursive: true }).sort()) {
    const file = name.replaceAll("\\", "/");
    if (
      file === "worker.js" ||
      file === "raster.js" ||
      !statSync(dir + "/" + file).isFile()
    )
      continue;
    files.push("./" + file);
    hash.update(file).update(readFileSync(dir + "/" + file));
  }
  return { files, revision: hash.update(source).digest("hex") };
}
