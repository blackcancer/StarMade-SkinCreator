import { cast } from "./cast.js";
import { tour } from "./tour.js";
import { projectUV } from "./projection.js";
import { articulated } from "./pose.js";
import { environment } from "./environment.js";
import { anatomy, regions } from "./anatomy.js";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OgreMaxLoader } from "three-ogremax-loader";

export async function sceneView(canvas, maps) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.toneMapping = T.LinearToneMapping;
  const fullRatio = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(fullRatio);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.01, 1000),
    group = new T.Group();
  const parts = await Promise.all(
    ["PlayerMdl", "AccHelmet"].map((name) =>
      new OgreMaxLoader().load("./assets/" + name + ".scene"),
    ),
  );
  const textures = maps.map((map) => {
    const tex = new T.CanvasTexture(map);
    tex.flipY = false;
    tex.colorSpace = T.SRGBColorSpace;
    tex.magFilter = T.NearestFilter;
    return tex;
  });
  const mixers = [];
  const ambient = [];
  const meshes = [[], []];
  parts.forEach((part, index) => {
    const mat = new T.MeshStandardMaterial({
      map: textures[index * 2],
      emissiveMap: textures[index * 2 + 1],
      emissive: 0xffffff,
      alphaTest: 0.02,
      roughness: 0.82,
    });
    part.traverse((node) => {
      // PlayerMdl and AccHelmet each import an ambient light from OgreMax.
      if (node.isAmbientLight) ambient.push(node);
      if (node.isMesh) {
        node.castShadow = node.receiveShadow = true;
        node.material = mat;
        node.frustumCulled = false;
        node.userData.part = index;
        meshes[index].push(node);
      }
      const idle = node.animations.find((a) => a.name === "StandIdle");
      if (idle) {
        const mixer = new T.AnimationMixer(node);
        mixer.clipAction(idle).play();
        mixer.update(0);
        mixers.push({ mixer, node, action: mixer.clipAction(idle) });
      }
    });
    group.add(part);
  });
  scene.add(group);
  group.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(group, true),
    h = box.max.y - box.min.y;
  group.position.sub(box.getCenter(new T.Vector3()));
  const uv = meshes.map((list, i) => anatomy(list, i, maps[2 * i].width));
  const pose = articulated(meshes.flat(), h);
  const visible = regions.map(() => true);
  const head = meshes[0][0].skeleton.bones.find((b) => b.name === "PlSkelHead");
  head.attach(parts[1]);
  const sky = new T.HemisphereLight(0xe4f2ff, 0x899ac0, 1.9);
  const key = new T.DirectionalLight(0xfff8ef, 2.2),
    rim = new T.DirectionalLight(0x64baff, 2.8);
  key.position.set(3, 5, 4);
  rim.position.set(-4, 3, -4);
  scene.add(sky, key, rim);
  const rings = new T.Group();
  camera.layers.enable(1);
  scene.add(rings);
  for (const radius of [0.295, 0.32]) {
    const ring = new T.Mesh(
      new T.RingGeometry(h * radius, h * (radius + 0.0016), 100),
      new T.MeshBasicMaterial({
        color: 0x60b8ff,
        transparent: true,
        opacity: 0.58,
        side: T.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -h * 0.5;
    ring.layers.set(1);
    rings.add(ring);
  }
  const controls = new OrbitControls(camera, canvas);
  controls.zoomToCursor = true;
  controls.minDistance = h * 0.25;
  controls.maxDistance = h * 6;
  controls.mouseButtons.LEFT = null;
  controls.mouseButtons.RIGHT = T.MOUSE.ROTATE;
  controls.touches.ONE = null;
  const backdrop = environment(scene, h, renderer, camera, rings);
  let remote,
    mirror,
    texturesReady = false;
  function detach() {
    if (remote) {
      remote.focus();
      return true;
    }
    remote = window.open("", "_blank", "popup,width=800,height=800");
    if (!remote) return false;
    const doc = remote.document;
    doc.title = "StarMade SkinCreator · 3D";
    doc.body.style.cssText =
      "margin:0;background:radial-gradient(#23374d,#0c131e);overflow:hidden";
    mirror = doc.createElement("canvas");
    mirror.style.cssText = "width:100vw;height:100vh;object-fit:contain";
    doc.body.append(mirror);
    remote.onresize = resize;
    remote.onpagehide = () => {
      remote = mirror = null;
      resize();
    };
    resize();
    return true;
  }
  function render(fixedCamera = false) {
    // Startup configures the camera and lighting before any skin exists.
    if (!texturesReady) return;
    // No character frustum culling. Only transparent sorting and picking
    // need fresh bounds, not every opaque animation frame.
    if (meshes[0][0].material.transparent) pose.updateBounds();
    backdrop.draw(fixedCamera);
    if (mirror) {
      mirror.width = canvas.width;
      mirror.height = canvas.height;
      mirror.getContext("2d").drawImage(canvas, 0, 0);
    }
  }
  const actors = cast({
    scene,
    meshes,
    group,
    h,
    render,
    invalidate: pose.invalidate,
  });
  function showModel() {
    if (!canvas.clientWidth) {
      document.getElementById("solid").click();
      resize();
    }
  }
  tour({
    renderer,
    scene,
    group,
    head,
    h,
    camera,
    backdrop,
    render,
    showModel,
  });
  let deferred = false;
  controls.addEventListener("change", () => {
    if (!deferred) render();
  });
  function resize() {
    const width = Math.max(1, canvas.clientWidth || remote?.innerWidth || 1),
      height = Math.max(1, canvas.clientHeight || remote?.innerHeight || 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  new ResizeObserver(resize).observe(canvas);
  let spread = 0;
  function reset() {
    camera.position
      .set(h * 0.73, h * 0.22, h * 2.16)
      .multiplyScalar(1 + 0.56 * spread);
    controls.target.set(0, 0, 0);
    deferred = true;
    controls.update();
    deferred = false;
    resize();
  }
  reset();
  const ray = new T.Raycaster();
  let active = meshes.flat(),
    animating = false,
    frame = 0,
    last = 0;
  function sync() {
    uv.forEach((a) => a.show(visible));
    active = meshes.flat().filter((m) => m.visible);
    render();
  }
  const fps = 30;
  let onFrame;
  function updatePose(dt) {
    for (const { mixer } of mixers) mixer.update(dt);
    pose.invalidate();
    const action = mixers[0].action;
    onFrame(
      Math.floor(action.time * fps),
      Math.ceil(action.getClip().duration * fps) - 1,
    );
    render(dt > 0 && !controls.autoRotate);
  }
  function tick(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (controls.autoRotate) {
      // The pose update renders the new camera and skeleton together.
      deferred = animating;
      controls.update();
      deferred = false;
    }
    if (animating) updatePose(dt);
    frame = requestAnimationFrame(tick);
  }
  const scale = document.getElementById("motionScale");
  function motionResolution() {
    const ratio =
      fullRatio *
      ((animating || controls.autoRotate) && !scale.disabled
        ? Number(scale.value)
        : 1);
    if (renderer.getPixelRatio() !== ratio) {
      renderer.setPixelRatio(ratio);
      render();
    }
  }
  scale.onchange = motionResolution;
  function playback(play, spin) {
    backdrop.release();
    animating = play;
    controls.autoRotate = spin;
    motionResolution();
    cancelAnimationFrame(frame);
    if (play || spin) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function playClip(name, blend = false) {
    actors.reset();
    for (const item of mixers) {
      const { mixer, node } = item;
      const previous = item.action;
      if (!blend) mixer.stopAllAction();
      if (name)
        item.action = mixer
          .clipAction(node.animations.find((a) => a.name === name))
          .play();
      if (blend && previous !== item.action)
        item.action.reset().crossFadeFrom(previous, 0.22, false);
    }
    updatePose(0);
  }

  function lighting(preset, brightness) {
    const inside = backdrop.show(preset, brightness);
    const [top, side, back] = {
      studio: [0xe4f2ff, 0xfff8ef, 0x64baff],
      sunset: [0xffaf7b, 0xff8745, 0xaa65ff],
      ice: [0x60baff, 0x99deff, 0x42ffdb],
      custom: [0xabb9d4, 0xd3e0fa, 0x98bfea],
      isanth: [0x7796e4, 0xc3e6ff, 0x167bff],
      cockpit: [0x5377dc, 0xc3e6ff, 0x444aff],
      hangar: [0xc4d2ec, 0xfffcde, 0xffaf00],
      space: [0x40559a, 0xffe7d0, 0x4caeff],
      alert: [0x681b24, 0xff9988, 0xfd2032],
      engine: [0xd4916f, 0xf2bc57, 0x297ccc],
      corridor: [0x89b3bf, 0x9fe5ff, 0x32b5e3],
      outpost: [0xcbadcb, 0xffcb89, 0xe86942],
    }[preset];
    sky.color.setHex(top);
    key.color.setHex(side);
    rim.color.setHex(back);
    for (const light of ambient) light.intensity = brightness;
    sky.intensity = (inside ? 0.62 : 1.9) * brightness;
    key.intensity = (inside ? 0.25 : 2.2) * brightness;
    rim.intensity = (inside ? 0.18 : 2.8) * brightness;
    render();
  }
  return {
    reset,
    showModel,
    motionResolution,
    detach,
    backdrop,
    project: (part, x, y) =>
      projectUV(renderer, scene, camera, active, part, x, y),
    focus(area) {
      pose.focus(area, camera, controls);
    },
    separate(amount) {
      camera.position
        .sub(controls.target)
        .multiplyScalar((1 + 0.56 * amount) / (1 + 0.56 * spread))
        .add(controls.target);
      spread = amount;
      pose.separate(amount);
      controls.update();
      render();
    },
    opacity(alpha) {
      for (const m of meshes.flat()) {
        m.material.transparent = alpha < 1;
        m.material.opacity = alpha;
        m.material.needsUpdate = true;
      }
      render();
    },
    imprint(id, overlay) {
      const texture = textures[id];
      texture.image = overlay;
      texture.needsUpdate = true;
      render(!controls.autoRotate);
    },
    uv,
    visible,
    sync,
    lighting,
    tune(exposure, radiance, glow, decay, shadows) {
      renderer.toneMappingExposure = exposure;
      actors.intensity(radiance);
      renderer.shadowMap.enabled = shadows;
      for (const mesh of meshes.flat())
        mesh.material.emissiveIntensity = radiance;
      backdrop.tune(glow, decay, shadows);
      render();
    },
    actors,
    playback,
    playClip,
    timeline(callback) {
      onFrame = callback;
      updatePose(0);
    },
    seek(frame) {
      for (const { action } of mixers) action.time = frame / fps;
      updatePose(0);
    },
    renderHD(direction, callback) {
      const snapshot = camera.clone(),
        bg = scene.background,
        ratio = renderer.getPixelRatio();
      snapshot.layers.set(0);
      if (direction) {
        snapshot.position
          .fromArray(direction)
          .normalize()
          .multiplyScalar(2.25 * h);
        snapshot.lookAt(0, 0, 0);
      }
      snapshot.aspect = 1;
      snapshot.updateProjectionMatrix();
      try {
        scene.background = null;
        renderer.setSize(2048 / ratio, 2048 / ratio, false);
        renderer.render(scene, snapshot);
        canvas.toBlob(callback);
      } finally {
        scene.background = bg;
        resize();
      }
    },
    animations: mixers[0].node.animations.map((a) => a.name),
    orient(direction) {
      const distance = controls.getDistance();
      controls.target.set(0, 0, 0);
      camera.position.fromArray(direction).normalize().multiplyScalar(distance);
      controls.update();
    },
    capture(images) {
      const old = textures.map((tex) => tex.image);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      const size = 640 / renderer.getPixelRatio();
      renderer.setSize(size, size, false);
      function swap(list) {
        textures.forEach((tex, i) => {
          tex.image = list[i];
          tex.needsUpdate = true;
        });
        render();
      }
      try {
        swap(images);
        return canvas.toDataURL();
      } finally {
        swap(old);
        resize();
      }
    },
    thumbnail() {
      const small = document.createElement("canvas");
      small.width = small.height = 128;
      const w = canvas.width,
        b = canvas.height,
        aspect = camera.aspect;
      const ratio = renderer.getPixelRatio();
      renderer.setSize(128 / ratio, 128 / ratio, false);
      camera.aspect = 1;
      camera.updateProjectionMatrix();
      render();
      small.getContext("2d").drawImage(canvas, 0, 0, 128, 128);
      renderer.setSize(w / ratio, b / ratio, false);
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
      render();
      return small.toDataURL("image/webp", 0.82);
    },
    controls,
    render,
    camera,
    hand(active) {
      controls.mouseButtons.LEFT = active ? T.MOUSE.ROTATE : null;
      controls.touches.ONE = active ? T.TOUCH.ROTATE : null;
    },
    refresh(changed) {
      texturesReady = true;
      textures.forEach((tex, i) => {
        if (changed !== undefined && changed !== i) return;
        tex.image = maps[i];
        tex.needsUpdate = true;
      });
      render(!controls.autoRotate);
    },
    pick(x, y, symmetric) {
      pose.updateBounds();
      ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera);
      const hit = ray.intersectObjects(active, false)[0];
      if (hit) {
        const part = hit.object.userData.part;
        return [part, hit.uv.x, hit.uv.y, uv[part].sample(hit, symmetric)];
      }
    },
  };
}
