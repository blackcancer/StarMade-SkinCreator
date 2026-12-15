import { Box3, Vector3, Float32BufferAttribute } from "three";

// Give triangles at a joint independent vertices. Both picking and the shader
// use the same local displacement *after* skeletal animation.
export function articulated(meshes, h) {
  const shift = { value: 0 };
  // GPU skinning handles display. CPU queries share exact vertex positions
  // until a mixer, a bone control or the exploded view changes the pose.
  let revision = 1,
    dirty = true;
  function invalidate() {
    revision++;
    dirty = true;
  }
  function updateBounds() {
    if (!dirty) return;
    for (const mesh of meshes) mesh.boundingSphere = null;
    dirty = false;
  }
  for (const mesh of meshes) {
    const geometry = (mesh.geometry = mesh.geometry.toNonIndexed());
    const offsets = new Float32BufferAttribute(
      new Float32Array(geometry.attributes.position.count * 3),
      3,
    );
    geometry.setIndex(Array.from({ length: offsets.count }, (_, i) => i));
    geometry.setAttribute("spread", offsets);
    const fromWorld = mesh.matrixWorld.clone().invert();
    const origin = new Vector3().applyMatrix4(fromWorld);
    const lookup = [
      [0, 0.15],
      [0, 0],
      [0.23, 0],
      [-0.23, 0],
      [0.11, -0.13],
      [-0.11, -0.13],
      [0, 0.32],
    ];
    for (const [i, face] of mesh.userData.faces.entries()) {
      face.ids = [i * 3, i * 3 + 1, i * 3 + 2];
      const [x, y] = lookup[face.area];
      const v = new Vector3(x * h, y * h, 0)
        .applyMatrix4(fromWorld)
        .sub(origin);
      for (const id of face.ids) offsets.setXYZ(id, v.x, v.y, v.z);
    }
    const vertex = mesh.getVertexPosition.bind(mesh),
      offset = new Vector3();
    const stamps = new Float64Array(offsets.count);
    const positions = new Float64Array(offsets.count * 3);
    mesh.getVertexPosition = (id, out) => {
      if (stamps[id] !== revision) {
        vertex(id, out)
          .addScaledVector(offset.fromBufferAttribute(offsets, id), shift.value)
          .toArray(positions, id * 3);
        stamps[id] = revision;
        return out;
      }
      return out.fromArray(positions, id * 3);
    };
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.separation = shift;
      shader.vertexShader =
        "attribute vec3 spread;uniform float separation;\n" +
        shader.vertexShader.replace(
          "#include <skinning_vertex>",
          "#include <skinning_vertex>\ntransformed+=spread*separation;",
        );
    };
  }
  return {
    invalidate,
    updateBounds,
    separate(amount) {
      shift.value = amount;
      invalidate();
    },
    focus(area, camera, controls) {
      const box = new Box3();
      for (const mesh of meshes)
        for (const face of mesh.userData.faces)
          if (face.area === area)
            for (const id of face.ids)
              box.expandByPoint(
                mesh.localToWorld(mesh.getVertexPosition(id, new Vector3())),
              );
      const toward = camera.position.clone().sub(controls.target).normalize();
      box.getCenter(controls.target);
      const extent = box.getSize(new Vector3());
      const side = Math.max(
        extent.y,
        Math.hypot(extent.x, extent.z) / camera.aspect,
      );
      camera.position
        .copy(controls.target)
        .addScaledVector(toward, side * 2.35);
      controls.update();
    },
  };
}
