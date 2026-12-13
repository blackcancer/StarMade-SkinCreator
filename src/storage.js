import { request, storage } from "./library.js";
import { banks } from "./presets.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function manager(download, alert) {
  const pane = $("storageDialog"),
    container = $("storageRows"),
    clean = $("cleanSelected");
  const selected = new Set();
  const failure = () => alert(t("Stockage indisponible"));
  function row(kind, title, remove, save) {
    const line = document.createElement("div"),
      input = document.createElement("input"),
      label = document.createElement("label");
    input.type = "checkbox";
    input.onchange = () => {
      if (input.checked) selected.add(remove);
      else selected.delete(remove);
      clean.disabled = !selected.size;
    };
    label.append(input, t(kind) + " · " + title);
    line.append(label);
    if (save) {
      const button = document.createElement("button");
      button.textContent = t("Enregistrer");
      button.onclick = save;
      line.append(button);
    }
    container.append(line);
  }
  async function refresh() {
    selected.clear();
    clean.disabled = true;
    container.replaceChildren();
    $("usage").textContent = "";
    for (const name of ["skins", "scenes", "backups"]) {
      const entries = await storage((store) => request(store.getAll()), name);
      for (const entry of entries.reverse()) {
        const remove = () =>
          storage((store) => request(store.delete(entry.id)), name);
        if (name === "scenes") row("Scène", entry.id.slice(14), remove);
        else
          row(
            name === "backups"
              ? "Copies de migration"
              : entry.manual
                ? "Bibliothèque"
                : "Versions",
            entry.name ||
              new Date(entry.date).toLocaleString(
                document.documentElement.lang,
              ),
            remove,
            () => download(entry.text, "-backup.skinproj"),
          );
      }
    }
    for (const [name, { items, sync }] of banks)
      for (const key of items.keys()) {
        row(
          {
            Brush: "Brosses enregistrées",
            Part: "Composants",
            Palette: "Palettes",
          }[name],
          key,
          () => {
            const next = new Map(items);
            next.delete(key);
            localStorage.setItem("skin-" + name, JSON.stringify([...next]));
            items.delete(key);
            sync();
          },
        );
      }
    const estimate = await navigator.storage?.estimate?.();
    const mib = (v) => (v / 1048576).toFixed(1) + " MiB";
    $("usage").textContent = estimate
      ? mib(estimate.usage) + " / " + mib(estimate.quota)
      : t("Quota inconnu");
  }
  $("storagePanel").onclick = async () => {
    pane.showModal();
    try {
      await refresh();
    } catch {
      pane.close();
      failure();
    }
  };
  $("storageClose").onclick = () => pane.close();
  const confirm = $("cleanDialog");
  clean.onclick = () => {
    $("cleanCount").textContent = selected.size;
    confirm.showModal();
  };
  $("cancelClean").onclick = () => confirm.close();
  $("confirmClean").onclick = async () => {
    confirm.close();
    document.body.inert = true;
    try {
      for (const remove of selected) await remove();
      await refresh();
    } catch {
      pane.close();
      failure();
    } finally {
      document.body.inert = false;
    }
  };
}
