import * as T from "three";
// Render UV addresses through the same depth buffer as the posed character.
// RGB stores texel x, texel y, texture index + 1 in an unlit linear target.
export function projectUV(renderer, scene, camera, meshes, part, x, y) {
  const side = 512,
    target = new T.WebGLRenderTarget(side, side),
    lens = camera.clone();
  const { width, height } = renderer.domElement;
  const span = Math.min(width, height) * 0.8;
  lens.layers.set(0);
  lens.setViewOffset(
    width,
    height,
    width * x - span / 2,
    height * y - span / 2,
    span,
    span,
  );
  const old = meshes.map((mesh) => mesh.material),
    previous = renderer.getRenderTarget(),
    background = scene.background;
  const materials = [256, 128].map((n, id) => {
    const data = new Uint8Array(n * n * 4);
    for (let i = 0; i < n * n; i++) {
      data[4 * i] = i % n;
      data[4 * i + 1] = Math.floor(i / n);
      data[4 * i + 2] = id + 1;
      data[4 * i + 3] = 255;
    }
    const map = new T.DataTexture(data, n, n);
    map.needsUpdate = true;
    return new T.MeshBasicMaterial({ map, toneMapped: false });
  });
  const pixels = new Uint8Array(side * side * 4);
  try {
    for (const mesh of meshes) {
      // The address pass must apply the same post-skinning spread as the
      // visible mesh, including when a single limb is isolated.
      const material = materials[mesh.userData.part];
      material.onBeforeCompile = mesh.material.onBeforeCompile;
      mesh.material = material;
    }
    scene.background = null;
    renderer.setRenderTarget(target);
    renderer.render(scene, lens);
    renderer.readRenderTargetPixels(target, 0, 0, side, side, pixels);
  } finally {
    renderer.setRenderTarget(previous);
    scene.background = background;
    meshes.forEach((mesh, i) => (mesh.material = old[i]));
    for (const m of materials) {
      m.map.dispose();
      m.dispose();
    }
    target.dispose();
  }
  const n = part ? 128 : 256,
    points = new Map();
  for (let i = 0; i < side * side; i++) {
    if (pixels[4 * i + 2] !== part + 1) continue;
    const key = pixels[4 * i] + n * pixels[4 * i + 1];
    if (!points.has(key)) points.set(key, [0, 0, 0]);
    const p = points.get(key);
    p[0] += i % side;
    p[1] += side - 1 - Math.floor(i / side);
    p[2]++;
  }
  const result = [];
  for (const [key, [u, v, count]] of points)
    result.push(key, Math.floor(u / count / 2), Math.floor(v / count / 2));
  return result;
}
