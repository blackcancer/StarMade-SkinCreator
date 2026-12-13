import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function validFolders(path) {
  return (
    path === undefined ||
    (Array.isArray(path) &&
      path.every(
        (f) =>
          Number.isSafeInteger(f?.id) &&
          typeof f.name === "string" &&
          typeof f.hidden === "boolean",
      ))
  );
}
export function hidden(layer) {
  return layer.groupHidden || layer.folders?.some((f) => f.hidden);
}
export function folders(stack, active, targets, checked, pick, commit) {
  function path(l) {
    return (
      l.folders ||
      (l.group
        ? [{ id: l.group, name: "G" + l.group, hidden: !!l.groupHidden }]
        : [])
    );
  }
  function set(layer, items) {
    layer.folders = items;
    delete layer.group;
    delete layer.groupHidden;
  }
  function update(id, edit) {
    for (const l of stack())
      set(
        l,
        path(l).flatMap((f) => (f.id === id ? edit(f) : f)),
      );
    commit();
  }
  function visibility(id) {
    update(id, (f) => ({ ...f, hidden: !f.hidden }));
  }
  $("groupEye").onclick = () => visibility(path(active()).at(-1).id);
  $("ungroup").onclick = () => update(path(active()).at(-1).id, () => []);
  $("groupLayers").onclick = () => {
    const layers = targets();
    const id =
      1 + Math.max(0, ...stack().flatMap((l) => path(l).map((f) => f.id)));
    const folder = { id, name: t("Dossier") + " " + id, hidden: false };
    const parents = path(active());
    let depth = 0;
    while (
      depth < parents.length &&
      layers.every((l) => path(l)[depth]?.id === parents[depth].id)
    )
      depth++;
    const subtrees = new Set(
      layers.flatMap((l) =>
        path(l)
          .slice(depth, depth + 1)
          .map((f) => f.id),
      ),
    );
    for (const l of stack()) {
      const items = path(l);
      if (layers.includes(l) || subtrees.has(items[depth]?.id))
        set(l, [...items.slice(0, depth), folder, ...items.slice(depth)]);
    }
    checked.clear();
    commit();
  };
  return function sync() {
    const current = path(active()).at(-1);
    $("groupEye").disabled = $("ungroup").disabled = !current;
    $("groupEye").classList.toggle("on", !!current?.hidden);
    const tree = $("folderTree");
    const closed = new Set(
      [...tree.querySelectorAll("details:not([open])")].map(
        (el) => el.dataset.id,
      ),
    );
    tree.replaceChildren();
    const nodes = new Map();
    stack().forEach((l, i) => {
      let parent = tree;
      for (const f of path(l)) {
        if (!nodes.has(f.id)) {
          const folder = document.createElement("details"),
            summary = document.createElement("summary"),
            name = document.createElement("input"),
            eye = document.createElement("button");
          folder.dataset.id = f.id;
          folder.open = !closed.has(String(f.id));
          name.value = f.name;
          name.maxLength = 40;
          name.setAttribute("aria-label", t("Dossier"));
          name.onchange = () =>
            update(f.id, (item) => ({ ...item, name: name.value.trim() }));
          eye.textContent = f.hidden ? "○" : "●";
          eye.title = t("Visibilité du groupe");
          eye.onclick = () => visibility(f.id);
          summary.append(name, eye);
          folder.append(summary);
          parent.append(folder);
          nodes.set(f.id, folder);
        }
        parent = nodes.get(f.id);
      }
      if (parent !== tree) {
        const item = document.createElement("button");
        item.textContent = l.label || t("Calque") + " " + (i + 1);
        item.classList.toggle("on", l === active());
        item.onclick = () => {
          pick(i);
          commit();
        };
        parent.append(item);
      }
    });
  };
}
