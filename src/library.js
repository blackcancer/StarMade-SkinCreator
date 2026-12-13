import { catalog } from "./catalog.js";
import { t } from "./locale.js";
import { decode, sizes } from "./project.js";
import { surface } from "./paint.js";
import { flatten } from "./layers.js";

const $ = (id) => document.getElementById(id);
export const request = (q) =>
  new Promise((resolve, reject) => {
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
  });
async function database(bank) {
  const opening = indexedDB.open(
    bank === "skins" ? "skincreator" : "skincreator-" + bank,
    1,
  );
  opening.onupgradeneeded = () =>
    opening.result.createObjectStore(bank, {
      keyPath: "id",
      autoIncrement: true,
    });
  return request(opening);
}
export async function storage(operation, bank = "skins") {
  const db = await database(bank);
  try {
    const tx = db.transaction(bank, "readwrite");
    const done = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
    const [result] = await Promise.all([operation(tx.objectStore(bank)), done]);
    return result;
  } finally {
    db.close();
  }
}
export async function recent() {
  const rows = await storage((store) => request(store.getAll()));
  return rows.reverse().slice(0, 8);
}
export async function render(text, index) {
  const p = await decode(text);
  const canvas = surface(sizes[index]);
  flatten(canvas, p.stacks[index]);
  return canvas;
}
export function library({ read, restore, alert, download }) {
  let timer,
    gallery = 0;
  const failure = () => alert(t("Stockage indisponible"));
  async function save(manual) {
    try {
      const { current, name, thumbnail } = read();
      const entry = {
        name,
        manual,
        date: Date.now(),
        text: current,
        image: thumbnail(),
      };
      await storage(async (store) => {
        store.add(entry);
        // Keep permanent library entries independent of the rotating recovery log.
        if (!manual) {
          const rows = await request(store.getAll());
          for (const r of rows.filter((r) => !r.manual).slice(0, -30))
            store.delete(r.id);
        }
      });
      if (manual) alert(t("Ajouté à la bibliothèque"));
    } catch {
      failure();
    }
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => save(false), 750);
  }
  $("pin").onclick = () => save(true);
  const shelf = $("shelf");
  const inventory = catalog(() => show("library"), download, failure);
  function card(entry, pos) {
    const card = document.createElement("article");
    const open = document.createElement("button");
    open.className = "restore";
    const title = document.createElement("strong");
    title.textContent = entry.name;
    const subtitle = document.createElement("small");
    subtitle.textContent = entry.date
      ? new Date(entry.date).toLocaleString(document.documentElement.lang)
      : "#" + (pos + 1);
    const image = document.createElement("img");
    image.src = entry.image;
    open.append(image, title, subtitle);
    open.onclick = () => {
      shelf.close();
      restore(entry.text, pos).catch(() => alert(t("Brouillon illisible")));
    };
    card.append(open);
    if (entry.manual) inventory.register(card, entry);
    if (entry.id) {
      const remove = document.createElement("button");
      remove.className = "remove";
      remove.textContent = t("Supprimer");
      remove.onclick = async () => {
        try {
          await storage((store) => request(store.delete(entry.id)));
          card.remove();
          $("noItems").hidden = !!$("cards").childElementCount;
          inventory.remove(card);
        } catch {
          shelf.close();
          failure();
        }
      };
      card.append(remove);
    }
    $("cards").append(card);
  }
  async function show(kind) {
    inventory.reset(kind);
    const token = ++gallery;
    const { history, index } = read();
    $("shelfTitle").textContent = t(
      { library: "Bibliothèque", versions: "Versions", history: "Historique" }[
        kind
      ],
    );
    $("cards").replaceChildren();
    $("noItems").hidden = true;
    shelf.showModal();
    try {
      if (kind === "history") {
        const rows = history.slice();
        for (let i = rows.length - 1; i >= 0; i--) {
          const text = rows[i],
            canvas = await render(text, index);
          if (!shelf.open || token !== gallery) return;
          card(
            { name: JSON.parse(text).name, text, image: canvas.toDataURL() },
            i,
          );
        }
      } else {
        const rows = await storage((store) => request(store.getAll()));
        for (const entry of rows.reverse())
          if (token === gallery && entry.manual === (kind === "library"))
            card(entry, null);
        if (kind === "library") inventory.folders();
      }
      $("noItems").hidden = !!$("cards").childElementCount;
    } catch {
      shelf.close();
      failure();
    }
  }
  for (const kind of ["library", "history", "versions"])
    $(kind).onclick = () => show(kind);
  $("shelfClose").onclick = () => shelf.close();
  const compare = $("compareDialog");
  const wipe = $("wipe"),
    steps = $("compareStep");
  wipe.oninput = () =>
    ($("after").style.clipPath = "inset(0 0 0 " + wipe.value + "%)");
  async function before() {
    const { history, index } = read();
    const canvas = await render(history[+steps.value], index);
    $("before").src = canvas.toDataURL();
  }
  steps.onchange = before;
  $("compare").onclick = async () => {
    const { history, map } = read();
    steps.replaceChildren();
    history.forEach((text, i) =>
      steps.add(new Option("#" + (i + 1) + " · " + JSON.parse(text).name, i)),
    );
    steps.selectedIndex = history.length - 1;
    await before();
    $("after").src = map.toDataURL();
    wipe.oninput();
    compare.showModal();
  };
  $("compareClose").onclick = () => compare.close();
  return schedule;
}
