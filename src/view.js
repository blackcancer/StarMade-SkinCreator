import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { OgreMaxLoader } from "three-ogremax-loader";

export async function sceneView(canvas, maps) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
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
      if (node.isMesh) {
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
        mixers.push([mixer, mixer.clipAction(idle)]);
      }
    });
    group.add(part);
  });
  scene.add(group);
  group.updateMatrixWorld(true);
  const box = new T.Box3().setFromObject(group, true),
    h = box.max.y - box.min.y;
  group.position.sub(box.getCenter(new T.Vector3()));
  const sky = new T.HemisphereLight(0xe4f2ff, 0x899ac0, 1.9);
  const key = new T.DirectionalLight(0xfff8ef, 2.2),
    rim = new T.DirectionalLight(0x64baff, 2.8);
  key.position.set(3, 5, 4);
  rim.position.set(-4, 3, -4);
  scene.add(sky, key, rim);
  const grid = new T.GridHelper(h * 8, 64, 0x5684ae, 0x43658a);
  grid.material.transparent = true;
  grid.material.opacity = 0.26;
  grid.position.y = -h * 0.501;
  scene.add(grid);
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
    scene.add(ring);
  }
  const controls = new OrbitControls(camera, canvas);
  controls.minDistance = h * 0.25;
  controls.maxDistance = h * 6;
  controls.mouseButtons.LEFT = null;
  controls.mouseButtons.RIGHT = T.MOUSE.ROTATE;
  controls.touches.ONE = null;
  function render() {
    renderer.render(scene, camera);
  }
  controls.addEventListener("change", render);
  function resize() {
    const width = Math.max(1, canvas.clientWidth),
      height = Math.max(1, canvas.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }
  new ResizeObserver(resize).observe(canvas);
  function reset() {
    camera.position.set(h * 0.73, h * 0.22, h * 2.16);
    controls.target.set(0, 0, 0);
    controls.update();
    resize();
  }
  reset();
  const ray = new T.Raycaster();
  return {
    reset,
    controls,
    render,
    camera,
    hand(active) {
      controls.mouseButtons.LEFT = active ? T.MOUSE.ROTATE : null;
      controls.touches.ONE = active ? T.TOUCH.ROTATE : null;
    },
    refresh() {
      for (const tex of textures) tex.needsUpdate = true;
      render();
    },
    pose(spread) {
      for (const [mixer, action] of mixers) {
        action.enabled = !spread;
        mixer.update(0);
      }
      for (const mesh of meshes[0]) mesh.boundingSphere = null;
      render();
    },
    helmet(show) {
      parts[1].visible = show;
      render();
    },
    night(on) {
      sky.intensity = on ? 0.23 : 1.9;
      key.intensity = on ? 0.12 : 2.2;
      rim.intensity = on ? 0.7 : 2.8;
      render();
    },
    pick(x, y) {
      ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera);
      const hit = ray.intersectObjects(
        parts[1].visible ? meshes.flat() : meshes[0],
        false,
      )[0];
      if (hit) return [hit.object.userData.part, hit.uv.x, hit.uv.y];
    },
    trace(ctx, part) {
      ctx.beginPath();
      for (const mesh of meshes[part]) {
        const {
          index,
          attributes: { uv },
        } = mesh.geometry;
        for (let i = 0; i < index.count; i += 3) {
          ctx.moveTo(
            uv.getX(index.getX(i)) * ctx.canvas.width,
            uv.getY(index.getX(i)) * ctx.canvas.height,
          );
          for (const k of [1, 2, 0]) {
            const j = index.getX(i + k);
            ctx.lineTo(
              uv.getX(j) * ctx.canvas.width,
              uv.getY(j) * ctx.canvas.height,
            );
          }
        }
      }
      ctx.strokeStyle = "#84e7ff88";
      ctx.stroke();
    },
  };
}
