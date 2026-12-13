import { appendHistory } from "./session.js";
import { t } from "./locale.js";
import { layer, encode, decode } from "./project.js";
import { surface, context } from "./paint.js";
const $ = (id) => document.getElementById(id);
export function validFamily(f) {
  const id = (v) => typeof v === "string" && /^[a-f0-9-]{36}$/.test(v);
  return (
    f === undefined ||
    !!(
      f &&
      id(f.id) &&
      (f.parent === undefined ||
        (id(f.parent) &&
          Array.isArray(f.counts) &&
          f.counts.length === 4 &&
          f.counts.every((n) => Number.isInteger(n) && n >= 1 && n <= 32) &&
          typeof f.digest === "string" &&
          /^[0-9a-f]{64}$/.test(f.digest))) &&
      (f.npc === undefined ||
        [f.npc.project, f.npc.id].every(
          (v) => typeof v === "string" && v.length <= 256,
        ))
    )
  );
}
async function digest(stacks, counts) {
  const base = stacks.map((stack, i) => stack.slice(0, counts[i]));
  const bytes = new TextEncoder().encode(JSON.stringify(base));
  return Buffer.from(await crypto.subtle.digest("SHA-256", bytes)).toString(
    "hex",
  );
}
export function variants({
  tabs,
  read,
  create,
  commit,
  download,
  alert,
  view,
  textures,
  sync,
}) {
  const busy = (task) => async () => {
    document.body.inert = true;
    try {
      await task();
    } catch {
      alert(t("Projet invalide"));
    } finally {
      document.body.inert = false;
    }
  };
  function uniform() {
    const p = read().project;
    if (p.stacks[0].length >= 32) return alert(t("Maximum 32 calques"));
    const c = surface(256),
      ctx = context(c);
    const primary = $("uniformBody").value,
      accent = $("uniformTrim").value;
    for (let id = 1; id <= 5; id++) {
      const zone = view.uv[0].zone(id);
      const piece = surface(256),
        g = context(piece);
      g.drawImage(zone, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = id <= 3 ? primary : $("uniformLegs").value;
      g.fillRect(0, 0, 256, 256);
      if (id === 2 || id === 3) {
        const rgba = context(zone).getImageData(0, 0, 256, 256).data;
        const top = Math.floor(
          rgba.findIndex((v, i) => i % 4 === 3 && v > 0) / 1024,
        );
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = accent;
        for (let i = 0; i < +$("uniformRank").value; i++)
          g.fillRect(0, top + 6 + i * 5, 256, 3);
      }
      ctx.drawImage(piece, 0, 0);
    }
    const coat = layer(c);
    coat.label = t("Uniforme");
    coat.opacity = +$("fabricOpacity").value;
    p.stacks[0].push(coat);
    $("main").click();
    $("diff").click();
    commit();
  }
  $("applyUniform").disabled = !view;
  $("applyUniform").onclick = uniform;
  async function fork(npc) {
    const { project } = read();
    if (!project.family) {
      project.family = { id: crypto.randomUUID() };
      commit();
    }
    const source = JSON.parse(read().current),
      counts = source.stacks.map((stack) => stack.length);
    const next = await decode(read().current);
    next.family = {
      id: crypto.randomUUID(),
      parent: project.family.id,
      counts,
      digest: await digest(source.stacks, counts),
    };
    next.name = (project.name + " · " + t("Variante")).slice(0, 48);
    if (npc) {
      next.name = npc.name.slice(0, 48);
      next.family.npc = { project: npc.project, id: npc.id };
    }
    create(next);
  }
  $("newVariant").onclick = busy(() => fork());
  $("propagate").onclick = busy(async () => {
    const { project, current } = read();
    const master = JSON.parse(current);
    let conflicts = 0,
      changed = 0;
    for (const tab of tabs) {
      const f = tab.project.family;
      if (!f?.parent || f.parent !== project.family?.id) continue;
      const data = JSON.parse(tab.current);
      if (
        (await digest(data.stacks, f.counts)) !== f.digest ||
        data.stacks.some(
          (s, i) => s.length - f.counts[i] + master.stacks[i].length > 32,
        )
      ) {
        conflicts++;
        continue;
      }
      data.stacks = data.stacks.map((s, i) =>
        master.stacks[i].concat(s.slice(f.counts[i])),
      );
      data.family.counts = master.stacks.map((s) => s.length);
      data.family.digest = await digest(master.stacks, data.family.counts);
      const next = await decode(JSON.stringify(data));
      const text = encode(next);
      if (text === tab.current) continue;
      appendHistory(tab.history, tab.current);
      const delta = data.family.counts[tab.index] - f.counts[tab.index];
      tab.selected = Math.min(
        next.stacks[tab.index].length - 1,
        Math.max(0, tab.selected + delta),
      );
      Object.assign(tab, { future: [], project: next, current: text });
      changed++;
    }
    sync();
    alert(
      t("Variantes actualisées") +
        " " +
        changed +
        " · " +
        t("Conflits") +
        " " +
        conflicts,
    );
  });
  const npcs = $("npcNames"),
    file = $("npcProject");
  let records;
  $("openNPC").onclick = () => file.click();
  file.onchange = busy(async () => {
    const selected = file.files[0];
    file.value = "";
    if (!selected) return;
    if (selected.size > 16 * 1024 * 1024) throw Error();
    const doc = JSON.parse(await selected.text());
    if (
      doc.format !== "npc-project" ||
      doc.schemaVersion !== 1 ||
      typeof doc.project.id !== "string" ||
      doc.project.id.length > 256
    )
      throw Error();
    const next = doc.semantics.npcs.map(({ name, id }) => {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        typeof id !== "string" ||
        !id ||
        id.length > 256
      )
        throw Error();
      return { id, name, project: doc.project.id };
    });
    if (!next.length || next.length > 2048) throw Error();
    records = next;
    npcs.replaceChildren(...records.map((n) => new Option(n.name, n.id)));
    npcs.disabled = $("npcVariant").disabled = false;
  });
  $("npcVariant").onclick = busy(() => fork(records[npcs.selectedIndex]));
  $("collectionSheet").onclick = busy(async () => {
    const count = tabs.length,
      w = 320,
      h = 390,
      cols = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(count))));
    const c = surface(cols * w);
    c.height = Math.ceil(count / cols) * h;
    const g = context(c);
    g.fillStyle = "#101925";
    g.fillRect(0, 0, c.width, c.height);
    g.font = "bold 17px sans-serif";
    for (const [i, { project }] of tabs.entries()) {
      const x = (i % cols) * w,
        y = Math.floor(i / cols) * h;
      const maps = textures(project);
      let shot = maps[0];
      if (view) {
        shot = new Image();
        shot.src = view.capture(maps);
        await shot.decode();
      }
      g.fillStyle = "#192a3c";
      g.fillRect(x + 8, y + 8, w - 16, h - 16);
      g.drawImage(shot, x + 16, y + 16, w - 32, w - 32);
      g.fillStyle = "#e0f3ff";
      g.fillText(project.name, x + 20, y + h - 38, w - 40);
    }
    c.toBlob((blob) => download(blob, "-collection.png"));
  });
}
