import { readShip, localRoom } from "./rooms.js";
import { t } from "./locale.js";
import { unzlibSync, strFromU8 } from "fflate";
import designs from "../.tmp/blueprints.json";
const $ = (id) => document.getElementById(id);
export function interiorTools(view, alert) {
  const file = $("blueprint"),
    floor = $("floorList"),
    bearing = $("bearing"),
    preset = $("lighting");
  let ship, blocks, source, position;
  function place(xyz) {
    view.showModel();
    view.backdrop.replace(localRoom(ship.cells, xyz));
    position = xyz;
    $("customRoom").disabled = false;
    $("floorXYZ").value = xyz.join(", ");
    floor.value = xyz.join();
    preset.value = "custom";
    preset.onchange();
  }
  async function build(selected, xyz) {
    if (selected.size > 24 * 1024 * 1024) throw Error();
    blocks ??= JSON.parse(
      strFromU8(unzlibSync(Buffer.from(designs.blocks, "base64"))),
    );
    const bytes = Buffer.from(await selected.arrayBuffer());
    ship = readShip(selected.name, bytes, blocks);
    floor.replaceChildren();
    for (const xyz of ship.floors.slice(0, 100))
      floor.add(new Option(xyz.join(", "), xyz.join()));
    floor.disabled = $("floorXYZ").disabled = $("goFloor").disabled = false;
    $("shipName").textContent = selected.name;
    source = selected;
    place(xyz || ship.floors[0]);
  }
  $("openBlueprint").onclick = () => file.click();
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    file.disabled = $("openBlueprint").disabled = true;
    try {
      await build(selected);
    } catch {
      alert(t("Blueprint invalide ou sans sol praticable"));
    } finally {
      file.value = "";
      file.disabled = $("openBlueprint").disabled = false;
    }
  };
  floor.onchange = () => place(floor.value.split(",").map(Number));
  $("goFloor").onclick = () => {
    const xyz = $("floorXYZ").value.trim().split(/[ ,]+/).map(Number);
    const known = ship.floors.find((pos) => pos.join() === xyz.join());
    if (!known) return alert(t("Sol impraticable"));
    place(known);
  };
  bearing.oninput = () => {
    view.backdrop.rotate(+bearing.value);
    view.render();
  };
  return {
    snapshot: () => (preset.value === "custom" ? { source, position } : null),
    restore: ({ source, position }) => build(source, position),
  };
}
