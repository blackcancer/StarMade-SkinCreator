import * as T from "three";
import { clone } from "./paint.js";
import { t } from "./locale.js";
const $ = (id) => document.getElementById(id);
export function cast({ scene, meshes, group, h, render }) {
  const joints = new Map(),
    bone = $("bone"),
    axes = ["axisX", "axisY", "axisZ"].map($);
  const skeleton = new Set(meshes[0].flatMap((mesh) => mesh.skeleton.bones));
  for (const b of skeleton)
    if (b.name.startsWith("PlSkel")) joints.set(b.name, new Set());
  for (const key of joints.keys()) bone.add(new Option(key.slice(6), key));
  for (const b of skeleton) joints.get(b.name)?.add(b);
  bone.value = "PlSkelHead";
  const changes = new Map();
  function show() {
    const angles = changes.get(bone.value)?.angles || [0, 0, 0];
    axes.forEach((axis, i) => {
      axis.value = angles[i];
      axis.style.setProperty("--progress", (angles[i] + 120) / 2.4 + "%");
    });
  }
  bone.onchange = show;
  function pose(name, angles) {
    if (!changes.has(name))
      changes.set(name, {
        original: [...joints.get(name)].map((j) => [j, j.quaternion.clone()]),
      });
    const item = changes.get(name);
    item.angles = angles;
    const delta = new T.Quaternion().setFromEuler(
      new T.Euler(...angles.map(T.MathUtils.degToRad)),
    );
    for (const [joint, q] of item.original)
      joint.quaternion.copy(q).multiply(delta);
    for (const m of meshes.flat()) m.boundingSphere = null;
  }
  for (const axis of axes)
    axis.oninput = () => {
      if ($("playing").checked) $("playing").click();
      pose(
        bone.value,
        axes.map((a) => +a.value),
      );
      render();
    };
  function reset() {
    for (const name of changes.keys()) pose(name, [0, 0, 0]);
    changes.clear();
    show();
    render();
  }
  $("neutralRig").onclick = reset;
  $("neutralBone").onclick = () => {
    pose(bone.value, [0, 0, 0]);
    changes.delete(bone.value);
    show();
    render();
  };
  const extras = [],
    list = $("actors"),
    steps = ["actorX", "actorZ", "actorYaw"].map($);
  const active = () => extras[list.value];
  function sync() {
    const actor = active();
    for (const el of [...steps, $("removeActor"), list]) el.disabled = !actor;
    $("addActor").disabled = extras.length >= 6;
    if (actor)
      steps.forEach((el, i) => {
        el.value = actor.userData.offset[i];
        el.dispatchEvent(new Event("input"));
      });
    render();
  }
  list.onchange = sync;
  function move(actor, values) {
    const [x, z, yaw] = values;
    actor.userData.offset = values;
    actor.position.set((x * h) / 182, 0, (z * h) / 182);
    actor.rotation.y = T.MathUtils.degToRad(yaw);
  }
  for (const el of steps)
    el.oninput = () => {
      move(
        active(),
        steps.map((field) => +field.value),
      );
      render();
    };
  function add(snapshot, offset) {
    const actor = new T.Group();
    for (const { position, uv, index, map, emission } of snapshot) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(position, 3));
      geo.setAttribute("uv", new T.BufferAttribute(uv, 2));
      geo.setIndex(new T.BufferAttribute(index, 1));
      geo.computeVertexNormals();
      const texture = (image) => {
        const tex = new T.CanvasTexture(image);
        tex.flipY = false;
        tex.colorSpace = T.SRGBColorSpace;
        tex.magFilter = T.NearestFilter;
        return tex;
      };
      const mat = new T.MeshStandardMaterial({
        map: texture(map),
        emissiveMap: texture(emission),
        emissive: 0xffffff,
        roughness: 0.82,
        alphaTest: 0.02,
      });
      const copy = new T.Mesh(geo, mat);
      copy.castShadow = copy.receiveShadow = true;
      copy.layers.set(1);
      actor.add(copy);
    }
    move(actor, offset);
    scene.add(actor);
    extras.push(actor);
  }
  function options() {
    list.replaceChildren(
      ...extras.map((_, i) => new Option(String(i + 1), String(i))),
    );
    list.selectedIndex = extras.length - 1;
    sync();
  }
  $("addActor").onclick = () => {
    group.updateMatrixWorld(true);
    const snapshot = [];
    for (const mesh of meshes.flat()) {
      if (!mesh.visible) continue;
      const source = mesh.geometry,
        point = new T.Vector3(),
        position = new Float32Array(source.attributes.position.count * 3);
      for (let i = 0; i < position.length / 3; i++)
        mesh
          .getVertexPosition(i, point)
          .applyMatrix4(mesh.matrixWorld)
          .toArray(position, i * 3);
      snapshot.push({
        position,
        uv: source.attributes.uv.array.slice(),
        index: source.index.array.slice(),
        map: clone(mesh.material.map.image),
        emission: clone(mesh.material.emissiveMap.image),
      });
    }
    add(snapshot, [
      (extras.length % 2 ? 1 : -1) * 82,
      -Math.floor(extras.length / 2) * 85,
      0,
    ]);
    options();
  };
  function remove(actor) {
    scene.remove(actor);
    for (const m of actor.children) {
      m.geometry.dispose();
      m.material.map.dispose();
      m.material.emissiveMap.dispose();
      m.material.dispose();
    }
  }
  $("removeActor").onclick = () => {
    remove(extras.splice(list.selectedIndex, 1)[0]);
    options();
  };
  sync();
  return {
    reset,
    intensity(value) {
      for (const actor of extras)
        for (const m of actor.children) m.material.emissiveIntensity = value;
    },
    save() {
      return {
        joints: [...changes].map(([name, value]) => [name, value.angles]),
        actors: extras.map((actor) => ({
          offset: actor.userData.offset,
          parts: actor.children.map(({ geometry: g, material: m }) => ({
            position: g.attributes.position.array,
            uv: g.attributes.uv.array,
            index: g.index.array,
            map: m.map.image.toDataURL(),
            emission: m.emissiveMap.image.toDataURL(),
          })),
        })),
      };
    },
    async load({ joints, actors }) {
      const decode = async (url) => {
        const img = new Image();
        img.src = url;
        await img.decode();
        return img;
      };
      const copies = await Promise.all(
        actors.map(async (a) => ({
          offset: a.offset,
          parts: await Promise.all(
            a.parts.map(async (p) => ({
              ...p,
              map: await decode(p.map),
              emission: await decode(p.emission),
            })),
          ),
        })),
      );
      reset();
      for (const [name, angles] of joints) pose(name, angles);
      show();
      for (const actor of extras) remove(actor);
      extras.length = 0;
      for (const { parts, offset } of copies) add(parts, offset);
      options();
    },
  };
}
export function movies(view, download, alert) {
  const record = $("record"),
    stop = $("stopMotion");
  const supported = () =>
    window.MediaRecorder?.isTypeSupported("video/webm") &&
    $("model").captureStream;
  record.onclick = () => {
    if (!supported()) return alert(t("WebM indisponible"));
    view.showModel();
    $("motionScale").disabled = true;
    view.motionResolution();
    const stream = $("model").captureStream(30);
    const encoder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks = [];
    const finish = () => encoder.stop();
    const timer = setTimeout(finish, +$("duration").value * 1000);
    stop.onclick = () => {
      clearTimeout(timer);
      finish();
    };
    encoder.ondataavailable = (e) => chunks.push(e.data);
    encoder.onstop = () => {
      for (const track of stream.getTracks()) track.stop();
      download(new Blob(chunks, { type: "video/webm" }), ".webm");
      $("motionScale").disabled = false;
      view.motionResolution();
      record.disabled = false;
      stop.disabled = true;
    };
    record.disabled = true;
    stop.disabled = false;
    encoder.start();
    view.render();
  };
}
