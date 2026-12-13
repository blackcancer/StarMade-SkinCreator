import { request, storage, render } from "./library.js";
import { t } from "./locale.js";
import { paletteOK } from "./colors.js";
import { banks } from "./presets.js";
const $ = (id) => document.getElementById(id);
const all = () => storage((store) => request(store.getAll()));
async function png(data) {
  if (
    typeof data !== "string" ||
    !data.startsWith("data:image/png;base64,") ||
    data.length > 500000
  )
    throw Error();
  const bytes = Buffer.from(data.slice(22), "base64");
  if (
    bytes.readUInt32BE(0) !== 0x89504e47 ||
    bytes.readUInt32BE(16) > 256 ||
    bytes.readUInt32BE(20) > 256
  )
    throw Error();
  const image = new Image();
  image.src = data;
  await image.decode();
}
async function check(kind, data) {
  if (kind === "Part") return png(data);
  if (kind === "Palette") {
    if (!paletteOK(data)) throw Error();
    return;
  }
  if (
    !Array.from($("brushTool").options).some((o) => o.value === data.tool) ||
    !Array.isArray(data.values) ||
    data.values.length > 16 ||
    !data.values.every((v) => typeof v === "string" && v.length <= 64) ||
    typeof data.bold !== "boolean"
  )
    throw Error();
  if (data.image) await png(data.image);
}
async function unpack(data) {
  if (
    data.format !== "skincreator-library" ||
    data.version !== 1 ||
    !Array.isArray(data.skins) ||
    data.skins.length > 512
  )
    throw Error();
  const incoming = [];
  for (const raw of data.skins) {
    const { name, text, folder, tags, favorite } = raw;
    if (
      ![name, folder, tags].every(
        (v) => typeof v === "string" && v.length <= 128,
      ) ||
      typeof favorite !== "boolean" ||
      typeof text !== "string" ||
      text.length > 24 * 1024 * 1024
    )
      throw Error();
    const thumbnail = await render(text, 0);
    incoming.push({
      manual: true,
      name,
      text,
      folder,
      tags,
      favorite,
      date: Date.now(),
      image: thumbnail.toDataURL(),
    });
  }
  const changes = [];
  for (const [kind, { items, sync }] of banks) {
    const key = "skin-" + kind,
      merged = new Map(items);
    for (const [name, value] of data.banks[kind]) {
      if (typeof name !== "string" || !name || name.length > 128) throw Error();
      await check(kind, value);
      let candidate = name,
        suffix = 1;
      while (merged.has(candidate)) candidate = name + " " + ++suffix;
      merged.set(candidate, value);
    }
    changes.push({
      items,
      merged,
      sync,
      key,
      previous: localStorage.getItem(key),
    });
  }
  const written = [];
  try {
    for (const item of changes) {
      localStorage.setItem(item.key, JSON.stringify([...item.merged]));
      written.push(item);
    }
    await storage((store) => {
      for (const entry of incoming) store.add(entry);
    });
  } catch (error) {
    for (const { key, previous } of written.reverse()) {
      if (previous === null) localStorage.removeItem(key);
      else localStorage.setItem(key, previous);
    }
    throw error;
  }
  for (const { items, merged, sync } of changes) {
    for (const [name, value] of merged) items.set(name, value);
    sync();
  }
}
export function catalog(reopen, download, failure) {
  const folder = $("folderList"),
    star = $("onlyStars"),
    query = $("findSkin"),
    modal = $("cardDialog");
  const cards = new Map();
  function filter() {
    let count = 0;
    const needle = query.value.toLowerCase().trim();
    for (const [node, entry] of cards) {
      node.hidden = !!(
        (star.checked && !entry.favorite) ||
        (folder.value && entry.folder !== folder.value) ||
        ![entry.name, entry.folder, entry.tags]
          .join(" ")
          .toLowerCase()
          .includes(needle)
      );
      if (!node.hidden) count++;
    }
    $("noItems").hidden = count > 0;
  }
  function folders() {
    const selected = folder.value;
    const names = new Set(
      [...cards.values()].map((e) => e.folder).filter(Boolean),
    );
    folder.replaceChildren(
      new Option(t("Tous"), ""),
      ...[...names].sort().map((v) => new Option(v, v)),
    );
    if (names.has(selected)) folder.value = selected;
    filter();
  }
  for (const field of [folder, star, query]) field.oninput = filter;
  $("cancelCard").onclick = () => modal.close();
  function register(card, entry) {
    cards.set(card, entry);
    const edit = document.createElement("button");
    edit.className = "organizeCard";
    function title() {
      edit.textContent = [entry.favorite ? "★" : "☆", entry.folder, entry.tags]
        .join(" ")
        .trim();
      edit.title = t("Classer");
    }
    title();
    edit.onclick = () => {
      $("shelfStar").checked = !!entry.favorite;
      $("shelfFolder").value = entry.folder || "";
      $("shelfTags").value = entry.tags || "";
      $("applyCard").onclick = async () => {
        const next = {
          ...entry,
          favorite: $("shelfStar").checked,
          folder: $("shelfFolder").value.trim(),
          tags: $("shelfTags").value.trim(),
        };
        try {
          await storage((store) => store.put(next));
          Object.assign(entry, next);
          title();
          folders();
        } catch {
          failure();
        } finally {
          modal.close();
        }
      };
      modal.showModal();
    };
    card.append(edit);
  }
  $("exportLibrary").onclick = async () => {
    try {
      const skins = (await all())
        .filter((e) => e.manual)
        .map(({ name, text, folder = "", tags = "", favorite = false }) => ({
          name,
          text,
          folder,
          tags,
          favorite,
        }));
      const bundle = {
        format: "skincreator-library",
        version: 1,
        skins,
        banks: Object.fromEntries(
          [...banks].map(([key, { items }]) => [key, [...items]]),
        ),
      };
      download(JSON.stringify(bundle), "-library.json");
    } catch {
      failure();
    }
  };
  const input = $("libraryFile");
  $("importLibrary").onclick = () => input.click();
  input.onchange = async () => {
    const file = input.files[0];
    if (!file) return;
    input.value = "";
    document.body.inert = true;
    try {
      if (file.size > 96 * 1024 * 1024) throw Error();
      await unpack(JSON.parse(await file.text()));
      await reopen();
    } catch {
      $("shelfError").textContent = t("Import impossible");
    } finally {
      document.body.inert = false;
    }
  };
  return {
    register,
    folders,
    remove(card) {
      if (cards.delete(card)) folders();
    },
    reset(kind) {
      cards.clear();
      $("shelfError").textContent = "";
      $("shelfTools").hidden = kind !== "library";
      star.checked = false;
      query.value = "";
      folder.value = "";
    },
  };
}
