import * as T from "three";
import { unzlibSync, strFromU8 } from "fflate";
import designs from "../.tmp/blueprints.json";

const unpack = (encoded) => unzlibSync(Buffer.from(encoded, "base64"));
export function environment(scene, h, renderer, camera, rings) {
  const rooms = new Map(),
    unit = h / 1.82;
  let map;
  const cut = new T.Plane();
  renderer.localClippingEnabled = true;
  function create(name) {
    if (!map) {
      map = new T.DataTexture(unpack(designs.atlas), 512, 1024);
      map.colorSpace = T.SRGBColorSpace;
      map.magFilter = T.LinearFilter;
      map.minFilter = T.LinearMipMapLinearFilter;
      map.generateMipmaps = true;
      map.needsUpdate = true;
    }
    const { position, uv, emission, lights } = JSON.parse(
      strFromU8(unpack(designs.rooms[name])),
    );
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(position, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("lamp", new T.Float32BufferAttribute(emission, 3));
    geometry.computeVertexNormals();
    const material = new T.MeshStandardMaterial({
      map,
      roughness: 0.89,
      clippingPlanes: [cut],
    });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "attribute vec3 lamp; varying vec3 glow;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n glow = lamp;",
        );
      shader.fragmentShader =
        "varying vec3 glow;\n" +
        shader.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          "totalEmissiveRadiance = glow * 1.4;",
        );
    };
    const room = new T.Group();
    room.position.y = -h * 0.5;
    room.scale.setScalar(unit);
    room.rotation.y = Math.atan2(0.73, 2.16) + (name === "isanth" ? 0 : 0.14);
    room.add(new T.Mesh(geometry, material));
    const bulbs = lights.map(({ xyz, color }) => {
      const light = new T.PointLight(new T.Color(...color), 1, unit * 9);
      light.position.fromArray(xyz);
      room.add(light);
      return { light, power: unit ** 2 * color[3] * 13 };
    });
    const shade = new T.Mesh(
      new T.PlaneGeometry(1.45, 1.1),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        vertexShader:
          "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.68*(1.-smoothstep(.03,.5,length(v-.5))));}",
      }),
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.008;
    room.add(shade);
    for (const child of room.children) if (child.isMesh) child.layers.set(1);
    rooms.set(name, { room, bulbs });
    scene.add(room);
  }
  return {
    clip() {
      // Cut away walls behind the camera-facing side of the astronaut.
      camera.getWorldDirection(cut.normal);
      cut.constant = unit * 1.25;
    },
    show(name, brightness) {
      const interior = Object.hasOwn(designs.rooms, name);
      rings.visible = !interior;
      scene.background = interior ? new T.Color(0x080f1c) : null;
      if (interior && !rooms.has(name)) create(name);
      for (const [id, { room, bulbs }] of rooms) {
        room.visible = id === name;
        for (const { light, power } of bulbs)
          light.intensity = power * brightness;
      }
      return interior;
    },
  };
}
