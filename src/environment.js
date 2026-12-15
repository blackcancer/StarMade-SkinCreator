import * as T from "three";
import { unzlibSync, strFromU8 } from "fflate";
import designs from "../.tmp/blueprints.json";

const unpack = (encoded) => unzlibSync(Buffer.from(encoded, "base64"));
export function environment(scene, h, renderer, camera, rings) {
  const rooms = new Map(),
    unit = h / 1.82;
  let map,
    compact,
    bearing = 0,
    glow = 0,
    decay = 1,
    shadows = false;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const radial = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  radial.addColorStop(0, "#ffff");
  radial.addColorStop(0.24, "#ffffff55");
  radial.addColorStop(1, "#fff0");
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, 64, 64);
  const spriteMap = new T.CanvasTexture(canvas);
  function configure({ light, halo }, index) {
    light.decay = 2 * decay;
    halo.visible = glow > 0;
    halo.material.opacity = glow;
    light.castShadow = shadows && index === 0;
  }
  const skyPoints = [];
  for (let i = 0; i < 4200; i++) {
    const y = (2 * i) / 4200 - 1;
    const r = Math.sqrt(1 - y * y);
    skyPoints.push(
      new T.Vector3(
        r * Math.cos(i * 2.39996),
        y,
        r * Math.sin(i * 2.39996),
      ).multiplyScalar(260),
    );
  }
  const stars = new T.Points(
    new T.BufferGeometry().setFromPoints(skyPoints),
    new T.PointsMaterial({
      color: 0xafceff,
      size: 1.55,
      sizeAttenuation: false,
    }),
  );
  stars.visible = false;
  stars.layers.set(1);
  scene.add(stars);
  const cut = new T.Plane();
  renderer.localClippingEnabled = true;
  // Brush previews and animation can reuse a fixed room until the next scene change.
  // Replay it on the original clipped geometry so walls still write depth.
  const origin = new T.Vector2();
  const cached = new T.ShaderMaterial({
    uniforms: { frame: { value: null }, size: { value: new T.Vector2() } },
    clipping: true,
    clippingPlanes: [cut],
    vertexShader: `
      #include <clipping_planes_pars_vertex>
      void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
      }`,
    fragmentShader: `
      uniform sampler2D frame;
      uniform vec2 size;
      #include <clipping_planes_pars_fragment>
      void main() {
        #include <clipping_planes_fragment>
        gl_FragColor = texture2D(frame,gl_FragCoord.xy / size);
      }`,
  });
  const frame = cached.uniforms.frame;
  let structureInView;
  function release() {
    if (frame.value) {
      frame.value.dispose();
      frame.value = null;
    }
  }
  function capture() {
    const { width, height } = renderer.domElement;
    cached.uniforms.size.value.set(width, height);
    frame.value = new T.FramebufferTexture(width, height);
    renderer.copyFramebufferToTexture(origin, frame.value);
  }
  function create(name, custom) {
    if (!map) {
      map = new T.DataTexture(unpack(designs.atlas), 512, 1024);
      map.colorSpace = T.SRGBColorSpace;
      map.magFilter = T.LinearFilter;
      map.minFilter = T.LinearMipMapLinearFilter;
      map.generateMipmaps = true;
      map.needsUpdate = true;
    }
    if (custom && !compact) {
      compact = new T.DataTexture(unpack(designs.compact), 256, 1024);
      compact.colorSpace = T.SRGBColorSpace;
      compact.needsUpdate = true;
    }
    const { position, uv, emission, lights } =
      custom || JSON.parse(strFromU8(unpack(designs.rooms[name])));
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(position, 3),
    );
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geometry.setAttribute("lamp", new T.Float32BufferAttribute(emission, 3));
    geometry.computeVertexNormals();
    const material = new T.MeshStandardMaterial({
      map: custom ? compact : map,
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
    // Draw the structure before any actor, so the cached color contains no skin.
    room.renderOrder = -1;
    room.position.y = -h * 0.5;
    room.scale.setScalar(unit);
    room.rotation.y =
      bearing + Math.atan2(0.73, 2.16) + (name === "isanth" ? 0 : 0.14);
    const structure = new T.Mesh(geometry, material);
    structure.castShadow = structure.receiveShadow = true;
    room.add(structure);
    const bulbs = lights.map(({ xyz, color }) => {
      const light = new T.PointLight(new T.Color(...color), 1, unit * 9);
      light.position.fromArray(xyz);
      light.shadow.mapSize.set(512, 512);
      light.shadow.camera.near = unit * 0.06;
      light.shadow.bias = -0.002;
      const halo = new T.Sprite(
        new T.SpriteMaterial({
          map: spriteMap,
          color: light.color,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      halo.scale.setScalar(2.2);
      halo.layers.set(1);
      halo.position.fromArray(xyz).multiplyScalar(0.82);
      room.add(light, halo);
      return { light, halo, power: unit ** 2 * color[3] * 13 };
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
    bulbs.forEach(configure);
    rooms.set(name, { room, bulbs, structure });
    scene.add(room);
  }
  return {
    uncut() {
      cut.constant = unit * 100;
    },
    tune(softness, falloff, cast) {
      glow = softness;
      decay = falloff;
      shadows = cast;
      for (const { bulbs } of rooms.values()) bulbs.forEach(configure);
    },
    replace(model) {
      const old = rooms.get("custom");
      if (old) {
        scene.remove(old.room);
        for (const { halo, light } of old.bulbs) {
          halo.material.dispose();
          light.dispose();
        }
        for (const child of old.room.children)
          if (child.isMesh) {
            child.geometry.dispose();
            child.material.dispose();
          }
      }
      create("custom", model);
    },
    rotate(degrees) {
      const next = (degrees * Math.PI) / 180;
      for (const { room } of rooms.values()) room.rotation.y += next - bearing;
      bearing = next;
    },
    release,
    draw(fixed) {
      // Cut away walls behind the camera-facing side of the astronaut.
      camera.getWorldDirection(cut.normal);
      cut.constant = unit * 1.25;
      const mesh = structureInView;
      if (!fixed || !mesh || shadows) {
        release();
        renderer.render(scene, camera);
        return;
      }
      const { material, onAfterRender } = mesh;
      try {
        if (frame.value) mesh.material = cached;
        else mesh.onAfterRender = capture;
        renderer.render(scene, camera);
      } finally {
        mesh.material = material;
        mesh.onAfterRender = onAfterRender;
      }
    },
    show(name, brightness) {
      const interior = rooms.has(name) || Object.hasOwn(designs.rooms, name);
      stars.visible = ["space", "cockpit", "custom"].includes(name);
      rings.visible = !interior;
      scene.background = interior ? new T.Color(0x080f1c) : null;
      if (interior && !rooms.has(name)) create(name);
      structureInView = rooms.get(name)?.structure;
      for (const [id, { room, bulbs }] of rooms) {
        room.visible = id === name;
        for (const { light, power } of bulbs)
          light.intensity = power * brightness;
      }
      return interior;
    },
  };
}
