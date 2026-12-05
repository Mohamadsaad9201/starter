/**
 * Journey watch — the 3D pocket clock that floats in the centre of the scene,
 * composited over the fragment-shader sea by `JourneyCanvas` (a second pass).
 *
 * Signature effect: an **oily dissolve reveal**. A noise-thresholded mask
 * (`uReveal`) injected into the PBR materials (`onBeforeCompile`) makes the clock
 * materialise *in patches* from a dark, iridescent oil — with a glowing edge at
 * the boundary. It's mostly oil at the first gate and fully realised by the last:
 * `uReveal` rises with scroll (and reads as visible during the entrance fall,
 * then sinks into the oil as it settles, before scroll draws it back out).
 *
 * It also: falls from the sky with a settling spin, does three full 360° spins
 * across the journey, floats gently, is lit in the current scene's colours, and
 * tilts toward the cursor. `RoomEnvironment` reflections + ACES tone mapping (on
 * the renderer) keep the metal premium. Raw three (ADR-0014/0016); GLB graph
 * inspected with gltfjsx.
 *
 * Model: "Pocket Clock" by Eddyson Work (Sketchfab) — CC-BY-4.0 (attribution in
 * the site footer / credits).
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { liveControls } from "./controls";

const MODEL_URL = "/assets/pocket_clock.glb";
const TWO_PI = Math.PI * 2;
/** float angular speed */
export const FLOAT_SPEED = 0.9;

// Fake mirrored "appearance" reflection — a flipped clone of the clock that
// only exists during the ENTRANCE: it's visible as the clock falls in, then
// sinks into the oil together with the clock as the entrance settles, and never
// returns (it tracks `entranceVisible`, NOT the scroll reveal). Purely a flourish
// ON TOP of the real ripple-distorted water reflection (the RT one), which stays
// for the rest of the journey; the clone is hidden during the RT pass so it
// never reflects itself.
const MIRROR_PLANE_Y = -0.72; // world-Y the clone mirrors across (just below the clock)
const MIRROR_MAX_OPACITY = 0.55;

const sstep = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

interface RGB {
  x: number;
  y: number;
  z: number;
}

export interface WatchUpdate {
  progress: number;
  entrance: number;
  time: number;
  mouseX: number;
  mouseY: number;
  /** current scene colours (0–1, sRGB): sun highlight, sky tint, deep base */
  sun: RGB;
  sky: RGB;
  deep: RGB;
}

export interface WatchController {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  setAspect(aspect: number): void;
  update(s: WatchUpdate): void;
  isLoaded(): boolean;
  dispose(): void;
}

// ---- oily dissolve injected into each MeshStandardMaterial ----
const DISSOLVE_COMMON = /* glsl */ `
  #include <common>
  uniform float uReveal, uTime, uOilScale, uModelNorm, uEdgeStrength;
  uniform vec3 uOilA, uOilB, uEdgeColor;
  varying vec3 vDisLocal;
  float dHash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float dNoise(vec3 x){
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(dHash(i+vec3(0,0,0)),dHash(i+vec3(1,0,0)),f.x),
                   mix(dHash(i+vec3(0,1,0)),dHash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(dHash(i+vec3(0,0,1)),dHash(i+vec3(1,0,1)),f.x),
                   mix(dHash(i+vec3(0,1,1)),dHash(i+vec3(1,1,1)),f.x),f.y),f.z);
  }
  float dFbm(vec3 p){ float s=0.0,a=0.5; for(int i=0;i<3;i++){ s+=a*dNoise(p); p*=2.0; a*=0.5; } return s; }
`;

const DISSOLVE_OUTPUT = /* glsl */ `
  #include <opaque_fragment>
  {
    // dissolve threshold = a bottom→top gradient (so the reveal sweeps UP the
    // clock uniformly across the whole scroll, finishing near the very end)
    // lightly perturbed by noise for organic, patchy edges. The gradient must
    // DOMINATE — pure/heavy noise clusters the reveal around the middle, which
    // made the clock look fully revealed too early (by ~70% scroll).
    float grad = clamp(0.5 + vDisLocal.y * uModelNorm * 1.0, 0.0, 1.0);
    float n = dFbm(vDisLocal * uModelNorm * uOilScale + vec3(0.0, uTime * 0.05, 0.0));
    float dn = mix(grad, n, 0.3);
    float rev = smoothstep(dn - 0.2, dn + 0.2, uReveal);
    vec3 Vv = normalize(vViewPosition);
    float fres = pow(1.0 - clamp(dot(Vv, normalize(normal)), 0.0, 1.0), 2.0);
    vec3 iri = 0.55 + 0.45 * cos(6.2831853 * (uTime * 0.08 + vec3(0.0, 0.33, 0.66) + fres * 1.6 + dn * 2.5));
    vec3 oil = uOilA + iri * (0.16 + 0.7 * fres);
    oil = mix(oil, uOilB, 0.15);
    float edge = 1.0 - abs(rev * 2.0 - 1.0);
    gl_FragColor.rgb = mix(oil, gl_FragColor.rgb, rev) + uEdgeColor * pow(max(edge, 0.0), 2.5) * uEdgeStrength;
    gl_FragColor.a = mix(0.0, gl_FragColor.a, rev); // oil-covered parts are fully transparent (fade in)
  }
`;

export function createWatch(
  renderer: THREE.WebGLRenderer,
  onLoad?: () => void,
): WatchController {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 5.4);

  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  const key = new THREE.DirectionalLight(0xffffff, 2.3);
  key.position.set(2.5, 4, 3);
  const rim = new THREE.DirectionalLight(0xffffff, 1.5);
  rim.position.set(-3, 1.5, -2.5);
  scene.add(ambient, key, rim);

  let disposed = false;
  const pmrem = new THREE.PMREMGenerator(renderer);
  let envRT: THREE.WebGLRenderTarget | null = null;
  // The studio env bake (RoomEnvironment rendered to a cube and blurred, its
  // shaders compiled on the way) was ~70 ms of the canvas's mount task on a
  // phone (4× CPU). Nothing draws with it until the model has arrived, so it
  // runs later, in two tasks: first the room's PBR programs compile without
  // blocking on the link — against a stand-in render target, so they get the
  // same program as the bake's (linear output, no tone mapping) — then the
  // bake itself, which finds them ready.
  const envReady = new Promise<void>((resolve) => {
    setTimeout(() => {
      if (disposed) return resolve();
      const room = new RoomEnvironment();
      const stand = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
      const before = renderer.getRenderTarget();
      renderer.setRenderTarget(stand);
      const compiling = renderer.compileAsync(room, new THREE.PerspectiveCamera(90, 1, 0.1, 100));
      renderer.setRenderTarget(before);
      void compiling.then(() => {
        setTimeout(() => {
          stand.dispose();
          if (!disposed) {
            envRT = pmrem.fromScene(room, 0.04);
            scene.environment = envRT.texture;
          }
          resolve();
        }, 0);
      });
    }, 0);
  });

  // shared dissolve uniforms (one set, referenced by every material)
  const dissolve = {
    uReveal: { value: -0.1 },
    uTime: { value: 0 },
    uOilScale: { value: 4.5 },
    uModelNorm: { value: 1 },
    uOilA: { value: new THREE.Color(0x05060c) },
    uOilB: { value: new THREE.Color(0x10182e) },
    uEdgeColor: { value: new THREE.Color(0xfff0d2) },
    uEdgeStrength: { value: 0.9 },
  };
  const onBeforeCompile = (shader: THREE.WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, dissolve);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDisLocal;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvDisLocal = transformed;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", DISSOLVE_COMMON)
      .replace("#include <opaque_fragment>", DISSOLVE_OUTPUT);
  };

  let group: THREE.Group | null = null;
  let mirror: THREE.Group | null = null; // fake "appearance" reflection clone
  let reflectionWanted = false; // appearance fade > 0 this frame
  let loaded = false;
  const tunableMats: THREE.MeshStandardMaterial[] = []; // non-glass, live opacity
  const mirrorMats: THREE.MeshStandardMaterial[] = []; // cloned mats, own opacity

  const loader = new GLTFLoader();
  loader.load(
    MODEL_URL,
    (gltf) => {
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      model.position.sub(center);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const norm = 1.05 / maxDim;
      model.scale.setScalar(norm);
      dissolve.uModelNorm.value = norm;

      model.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (!mat) return;
        mat.envMapIntensity = 1.45;
        // a little see-through so the scene reads behind the clock (the oily
        // dissolve forces alpha back to 1 where it's not yet revealed)
        mat.transparent = true;
        mat.opacity = 0.85;
        if (mat.name === "Clock") {
          mat.metalness = 0.9;
          mat.roughness = 0.34;
        }
        if (mat.name === "Glass") {
          mat.opacity = 0.4;
          mat.roughness = 0.03;
          mat.metalness = 0;
        } else {
          tunableMats.push(mat); // Clock / Textures get the live opacity control
        }
        mat.onBeforeCompile = onBeforeCompile;
        mat.customProgramCacheKey = () => "halcyon-dissolve";
      });

      const clock = new THREE.Group();
      clock.add(model);

      // fake mirrored reflection: a flipped clone with its own (cloned) materials
      // so it can fade independently, but the SAME dissolve uniforms (via the
      // shared `onBeforeCompile` closure + cache key) so it materialises in sync.
      const mirrorModel = model.clone(true);
      mirrorModel.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const src = mesh.material as THREE.MeshStandardMaterial;
        if (!src) return;
        const cm = src.clone();
        cm.transparent = true;
        cm.depthWrite = false; // ghostly: don't occlude
        cm.onBeforeCompile = onBeforeCompile;
        cm.customProgramCacheKey = () => "halcyon-dissolve";
        mesh.material = cm;
        mirrorMats.push(cm);
      });
      const reflection = new THREE.Group();
      reflection.add(mirrorModel);
      reflection.scale.set(1, -1, 1); // mirror across the horizontal plane
      reflection.visible = false;

      // Warm-up before the clock joins the drawn scene: its first frame used to
      // upload every texture and compile the dissolve programs in one ~140 ms
      // task on a phone. Now each texture uploads in a frame of its own, then
      // the programs compile without blocking on the link (KHR_parallel_shader_
      // compile, against the real scene's lights and env), and only then is
      // the clock drawn and the loader told it's ready.
      void (async () => {
        await envReady;
        const nextFrame = () =>
          new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const holder = new THREE.Group();
        holder.add(clock, reflection);
        const textures = new Set<THREE.Texture>();
        holder.traverse((o) => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            for (const value of Object.values(m)) {
              if ((value as THREE.Texture | null)?.isTexture) textures.add(value as THREE.Texture);
            }
          }
        });
        for (const texture of textures) {
          await nextFrame();
          if (disposed) return;
          renderer.initTexture(texture);
        }
        await nextFrame();
        if (disposed) return;
        await renderer.compileAsync(holder, camera, scene);
        if (disposed) return;

        group = clock;
        mirror = reflection;
        scene.add(clock, reflection);
        loaded = true;
        onLoad?.();
      })();
    },
    undefined,
    (err) => console.error("[journey-watch] failed to load model:", err),
  );

  function setAspect(aspect: number) {
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }

  const camTarget = new THREE.Vector3(0, 0, 5.4);

  function update({ progress, entrance, time, mouseX, mouseY, sun, sky, deep }: WatchUpdate) {
    // lighting tinted to the scene
    rim.color.setRGB(sun.x, sun.y, sun.z, THREE.SRGBColorSpace);
    ambient.color.setRGB(
      0.5 + sky.x * 0.5,
      0.5 + sky.y * 0.5,
      0.5 + sky.z * 0.5,
      THREE.SRGBColorSpace,
    );
    // oil + edge tinted to the scene so the dissolve reads in the biome's palette
    dissolve.uOilA.value.setRGB(deep.x * 0.8, deep.y * 0.8, deep.z * 0.8, THREE.SRGBColorSpace);
    dissolve.uOilB.value.setRGB(sky.x, sky.y, sky.z, THREE.SRGBColorSpace);
    dissolve.uEdgeColor.value.setRGB(sun.x, sun.y, sun.z, THREE.SRGBColorSpace);

    // oily reveal: visible during the entrance fall, sinks into the oil as it
    // settles, then is drawn back out by scroll. LINEAR (no easing) so it starts
    // materialising the moment you scroll and keeps going steadily. Paired with
    // the bottom→top gradient threshold, the bottom tip emerges immediately at
    // scroll-start and the topmost (highest-threshold) patches only finish right
    // at the very end of the journey (progress ≈ 0.95–1.0).
    const scrollReveal = Math.min(1, Math.max(0, progress));
    const entranceVisible = 1 - sstep((entrance - 0.35) / 0.65);
    const reveal01 = Math.max(entranceVisible, scrollReveal);
    dissolve.uReveal.value = -0.05 + reveal01 * 1.16;
    dissolve.uTime.value = time;

    // live opacity for the non-glass parts
    for (const m of tunableMats) m.opacity = liveControls.watchOpacity;

    if (group) {
      const fall = 1 - entrance;
      const posY =
        liveControls.watchRestingY +
        fall * liveControls.watchFallFrom +
        Math.sin(time * FLOAT_SPEED) * liveControls.watchFloatAmp;
      const rotY = progress * TWO_PI * 3.0 + fall * TWO_PI * 2.5;
      const rotX = -0.08 + Math.sin(time * 0.6) * 0.05;
      group.position.set(0, posY, liveControls.watchZ);
      group.rotation.set(rotX, rotY, 0);

      // fake reflection: mirror the clock below the waterline. It tracks the
      // entrance appearance only (`entranceVisible`) — so it sinks into the oil
      // together with the clock as the entrance settles and never reappears once
      // scroll draws the clock back out.
      if (mirror) {
        const appear = entranceVisible;
        reflectionWanted = appear > 0.01;
        mirror.visible = reflectionWanted;
        mirror.position.set(0, 2 * MIRROR_PLANE_Y - posY, liveControls.watchZ);
        mirror.rotation.set(rotX, rotY, 0);
        for (const m of mirrorMats) m.opacity = appear * MIRROR_MAX_OPACITY;
      }
    }

    camTarget.set(mouseX * 0.7, mouseY * 0.4, 5.4);
    camera.position.lerp(camTarget, 0.05);
    camera.lookAt(0, 0, 0);
  }

  function dispose() {
    disposed = true;
    envRT?.dispose();
    pmrem.dispose();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.geometry?.dispose();
        const mat = mesh.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      }
    });
  }

  return {
    scene,
    camera,
    setAspect,
    update,
    isLoaded: () => loaded,
    dispose,
  };
}
