import { t, InputError } from "./locale.js";
import {
  SkinDocument,
  SKIN_TEXTURE_FILES,
} from "../node_modules/starmade-decoder/dist/skin/SkinDocument.js";
import { surface } from "./paint.js";
export const roles = Object.keys(SKIN_TEXTURE_FILES);
export const sizes = [256, 256, 128, 128];
export function layer(canvas) {
  return { canvas, visible: true, opacity: 100 };
}
const prefix = "data:image/png;base64,";
function bytes(url) {
  return Buffer.from(url.slice(prefix.length), "base64");
}
async function png(data, size) {
  const buffer = Buffer.from(data);
  if (
    buffer.readUInt32BE(0) !== 0x89504e47 ||
    buffer.readUInt32BE(16) !== size ||
    buffer.readUInt32BE(20) !== size
  )
    throw new InputError(t("PNG attendu en") + " " + size + " × " + size);
  const bitmap = await createImageBitmap(
    new Blob([data], { type: "image/png" }),
  );
  const canvas = surface(size);
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas;
}
export async function fresh() {
  const stacks = await Promise.all(
    ["playertex", "playertex_em", "playerhelm", "playerhelm_em"].map(
      async (name, i) => {
        const data = await (
          await fetch("./assets/" + name + ".png")
        ).arrayBuffer();
        return [layer(await png(data, sizes[i]))];
      },
    ),
  );
  return { stacks, name: t("Mon skin"), archive: "" };
}
export function encode(project) {
  return JSON.stringify(project, (key, value) =>
    key === "canvas" ? value.toDataURL() : value,
  );
}
export async function decode(text) {
  const { name, archive, stacks } = JSON.parse(text);
  if (
    typeof name !== "string" ||
    typeof archive !== "string" ||
    stacks.length !== 4
  )
    throw new InputError(t("Projet invalide"));
  if (archive) SkinDocument.fromBuffer(Buffer.from(archive, "base64"));
  const loaded = await Promise.all(
    stacks.map((stack, i) => {
      if (!stack.length || stack.length > 32)
        throw new InputError(t("Calques invalides"));
      return Promise.all(
        stack.map(async ({ visible, opacity, canvas, label }) => {
          if (
            typeof visible !== "boolean" ||
            !Number.isInteger(opacity) ||
            opacity < 0 ||
            opacity > 100
          )
            throw new InputError(t("Calque invalide"));
          return {
            canvas: await png(bytes(canvas), sizes[i]),
            visible,
            opacity,
            label: typeof label === "string" ? label.slice(0, 40) : undefined,
          };
        }),
      );
    }),
  );
  return { stacks: loaded, name, archive };
}
export async function openFile(file, project, index) {
  if (file.size > 24 * 1024 * 1024)
    throw new InputError(t("Fichier trop volumineux"));
  const name = file.name.replace(/\.[^.]*$/, "");
  if (/\.skinproj$/i.test(file.name)) return decode(await file.text());
  const data = new Uint8Array(await file.arrayBuffer());
  if (/\.png$/i.test(file.name)) {
    project.stacks[index].push(layer(await png(data, sizes[index])));
    return project;
  }
  const doc = SkinDocument.fromBuffer(data);
  const stacks = await Promise.all(
    roles.map(async (role, i) => [
      layer(await png(doc.texture(role), sizes[i])),
    ]),
  );
  return { stacks, name, archive: Buffer.from(data).toString("base64") };
}
export function pack(archive, maps) {
  const payload = Object.fromEntries(
    roles.map((role, i) => [role, bytes(maps[i].toDataURL())]),
  );
  if (!archive) return SkinDocument.create(payload).toBuffer();
  const doc = SkinDocument.fromBuffer(Buffer.from(archive, "base64"));
  return roles.reduce((d, r) => d.withTexture(r, payload[r]), doc).toBuffer();
}
