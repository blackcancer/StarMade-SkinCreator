import { validFamily } from "./variants.js";
import { validItem } from "./items.js";
import { tagValid } from "./organization.js";
import { validEffects } from "./effects.js";
import { validFolders } from "./folders.js";
import { validAdjustment } from "./colors.js";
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
  return { stacks, name: t("Mon skin"), archive: "", areas: [] };
}
// Only canvas-generated snapshots pass here. Firefox may append a variable
// 16-byte deBG chunk directly before IEND. It otherwise changes the undo key
// across browser launches even when every pixel and project field is unchanged.
function snapshot(canvas) {
  const url = canvas.toDataURL();
  // 56 base64 characters cover both chunks (28 + 12 bytes) and any padding.
  const tail = atob(url.slice(-56));
  if (tail.slice(-40, -32) !== "\x00\x00\x00\x10deBG") return url;
  return url.slice(0, -56) + btoa(tail.slice(0, -40) + tail.slice(-12));
}

// Stable field ordering keeps an undo/redo cycle byte-identical.
export function encode({ stacks, name, archive, family, areas = [] }) {
  return JSON.stringify({
    version: 2,
    family,
    areas: areas.map(({ map, name, mask }) => ({
      map,
      name,
      mask: snapshot(mask),
    })),
    stacks: stacks.map((layers) =>
      layers.map((l) => ({
        canvas: snapshot(l.canvas),
        visible: l.visible,
        opacity: l.opacity,
        label: l.label,
        mask: l.mask ? snapshot(l.mask) : undefined,
        locked: l.locked,
        alphaLock: l.alphaLock,
        blend: l.blend,
        folders: l.folders,
        adjust: l.adjust,
        item: l.item,
        tag: l.tag,
        reference: l.reference,
        link: l.link,
        fx: l.fx,
        clip: l.clip,
        group: l.group,
        groupHidden: l.groupHidden,
      })),
    ),
    name,
    archive,
  });
}
export async function decode(text) {
  const {
    name,
    archive,
    stacks,
    family,
    version = 1,
    areas = [],
  } = JSON.parse(text);
  if (![1, 2].includes(version) || !Array.isArray(areas) || areas.length > 64)
    throw new InputError(t("Projet invalide"));
  if (
    !validFamily(family) ||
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
        stack.map(
          async ({
            visible,
            opacity,
            canvas,
            label,
            mask,
            locked,
            alphaLock,
            blend,
            group,
            folders,
            adjust,
            item,
            tag,
            reference,
            link,
            fx,
            clip,
            groupHidden,
          }) => {
            if (
              !validFolders(folders) ||
              !validAdjustment(adjust) ||
              !validEffects(fx) ||
              !tagValid(tag) ||
              !validItem(item, sizes[i]) ||
              !(
                link === undefined ||
                (Number.isSafeInteger(link) &&
                  link > 0 &&
                  link < Number.MAX_SAFE_INTEGER)
              ) ||
              typeof visible !== "boolean" ||
              !Number.isInteger(opacity) ||
              opacity < 0 ||
              opacity > 100 ||
              ![
                undefined,
                "source-over",
                "lighter",
                "multiply",
                "overlay",
                "screen",
                "darken",
                "lighten",
              ].includes(blend) ||
              ![locked, alphaLock, groupHidden, clip, reference].every(
                (v) => v === undefined || typeof v === "boolean",
              ) ||
              !(group === undefined || Number.isSafeInteger(group))
            )
              throw new InputError(t("Calque invalide"));
            return {
              canvas: await png(bytes(canvas), sizes[i]),
              visible,
              opacity,
              label: typeof label === "string" ? label.slice(0, 40) : undefined,
              mask: mask && (await png(bytes(mask), sizes[i])),
              locked,
              alphaLock,
              blend,
              group,
              folders,
              adjust,
              item,
              tag,
              reference,
              link,
              fx,
              clip,
              groupHidden,
            };
          },
        ),
      );
    }),
  );
  const masks = await Promise.all(
    areas.map(async ({ map, name, mask }) => {
      if (
        typeof name !== "string" ||
        !Number.isInteger(map) ||
        !sizes[map] ||
        typeof mask !== "string"
      )
        throw new InputError(t("Projet invalide"));
      return {
        map,
        name: name.slice(0, 40),
        mask: await png(bytes(mask), sizes[map]),
      };
    }),
  );
  return { stacks: loaded, name, family, archive, areas: masks };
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
  return {
    stacks,
    name,
    areas: [],
    archive: Buffer.from(data).toString("base64"),
  };
}
export function pack(archive, maps) {
  const payload = Object.fromEntries(
    roles.map((role, i) => [role, bytes(maps[i].toDataURL())]),
  );
  if (!archive) return SkinDocument.create(payload).toBuffer();
  const doc = SkinDocument.fromBuffer(Buffer.from(archive, "base64"));
  return roles.reduce((d, r) => d.withTexture(r, payload[r]), doc).toBuffer();
}

// Validate the exact archive about to be downloaded, including every PNG
// header. The decoder additionally checks the ZIP envelope, sizes and CRCs.
export function validate(data, strict) {
  const doc = SkinDocument.fromBuffer(data);
  for (const [i, role] of roles.entries()) {
    const png = doc.texture(role);
    if (png.readUInt32BE(16) !== sizes[i] || png.readUInt32BE(20) !== sizes[i])
      throw new InputError(t("Format invalide"));
    if (strict && doc.textureInfo(role).name !== SKIN_TEXTURE_FILES[role])
      throw new InputError(t("Format invalide"));
  }
  return doc.files.size - 4;
}
