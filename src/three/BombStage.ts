import * as THREE from 'three';
import type { BombVariant } from './variants';

/**
 * A self-contained Three.js stage for the hot chocolate bomb.
 *
 * Everything is procedural (no model or texture downloads): a glossy shell split along a
 * jagged crack seam, a coat that melts down in rounded drips, a molten core with bobbing
 * floaters and steam, a spreading puddle and floating cocoa shards for depth.
 *
 * External code drives it with three numbers:
 *  - progress: 0..1 scroll story (0 = whole, ~0.55 = cracked, 1 = camera inside the core)
 *  - melt:     0..1 how far the coat has melted (animated automatically unless `still`)
 *  - pointer:  -1..1 parallax
 */

export interface StageOptions {
  variant: BombVariant;
  quality?: 'high' | 'low';
  still?: boolean; // render a single frame (product stills, reduced motion)
  shards?: boolean; // floating cocoa shards in the background
  puddle?: boolean;
  draggable?: boolean;
  framing?: { x: number; y: number; distance: number };
  onReady?: () => void;
}

const GLSL_COMMON = /* glsl */ `
  uniform float uMelt;
  uniform float uSeed;
  uniform float uSide;
  varying vec3 vLocal;
  varying float vBead;

  float h1(float n){ return fract(sin(n * 127.1 + uSeed * 31.7) * 43758.5453); }
  float smax(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b-a)/k, 0.0, 1.0); return mix(a, b, h) + k*h*(1.0-h); }
  float wrapd(float a, float b){ float d = abs(a - b); return min(d, 6.2831853 - d); }

  // Jagged crack seam (height on the unit sphere as a function of the azimuth)
  float crackY(float th){
    float tri = abs(fract(th * 1.4323944 + 0.25) - 0.5) * 2.0;      // 9 zig-zags around
    return 0.14 + (tri - 0.5) * 0.16 + 0.035 * sin(th * 23.0 + 1.3) + 0.02 * sin(th * 41.0);
  }

  // Where the melting coat ends. Above the line = coated.
  float coatLine(float th){
    float base = 0.56 + 0.06 * sin(th * 3.0 + uSeed) + 0.03 * sin(th * 5.0 - uSeed * 2.0) + 0.015 * sin(th * 13.0);
    float drop = 0.0;
    for (int i = 0; i < 19; i++) {
      float fi = float(i);
      float c = fi / 19.0 * 6.2831853 + (h1(fi) - 0.5) * 0.3;
      float w = 0.045 + 0.06 * h1(fi + 7.0);
      float speed = 0.55 + 0.75 * h1(fi + 3.0);
      float len = (0.1 + 0.95 * pow(h1(fi + 11.0), 1.4)) * clamp(uMelt * speed, 0.0, 1.0);
      float d = wrapd(th, c);
      if (d < w) {
        float tip = 1.0 - sqrt(max(0.0, 1.0 - (d / w) * (d / w)));
        drop = smax(drop, len - tip * w * 1.3, 0.05);
      }
    }
    return base - drop * 1.0 - uMelt * 0.08;
  }
`;

type Shader = THREE.WebGLProgramParametersWithUniforms;

function patchShell(mat: THREE.MeshPhysicalMaterial, uniforms: Record<string, THREE.IUniform>, opts: { coat?: boolean; inner?: THREE.Color }) {
  if (opts.inner) mat.userData.uInner = { value: opts.inner };
  mat.onBeforeCompile = (shader: Shader) => {
    Object.assign(shader.uniforms, uniforms);
    if (opts.inner) shader.uniforms.uInner = mat.userData.uInner;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${GLSL_COMMON}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
         vLocal = position;
         ${opts.coat ? `
           float th0 = atan(position.z, position.x);
           float d0 = position.y - coatLine(th0);
           // thicker bead along the melting edge, thin film elsewhere
           float bead = exp(-max(d0, 0.0) * 16.0) * step(-0.03, d0);
           transformed += normal * (0.007 + 0.026 * bead);
           vBead = bead;
         ` : ''}`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${GLSL_COMMON}\n${opts.inner ? 'uniform vec3 uInner;' : ''}`)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
         float th = atan(vLocal.z, vLocal.x);
         float cy = crackY(th);
         if (uSide > 0.5 && vLocal.y < cy) discard;
         if (uSide < 0.5 && vLocal.y >= cy) discard;
         ${opts.coat ? 'float dl = vLocal.y - coatLine(th); if (dl < 0.0) discard;' : ''}`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
         ${opts.inner ? 'if (!gl_FrontFacing) { diffuseColor.rgb = uInner; }' : ''}
         ${opts.coat ? 'diffuseColor.rgb *= mix(0.72, 1.08, smoothstep(0.0, 0.5, vLocal.y)) * (1.0 - 0.18 * vBead);' : ''}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
         ${opts.coat ? `
           // rounded lip at the drip edge: tilt the normal outward/down
           float lip = smoothstep(0.05, 0.0, dl);
           normal = normalize(normal + (viewMatrix * vec4(0.0, -1.0, 0.0, 0.0)).xyz * lip * 0.9);
         ` : ''}`,
      );
  };
  mat.customProgramCacheKey = () => (opts.coat ? 'coat' : 'shell');
}

function noiseTexture(size = 256, scale = 1): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 128 + (Math.random() - 0.5) * 40 * scale;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.filter = 'blur(1.5px)';
  ctx.drawImage(c, 0, 0);
  ctx.filter = 'none';
  // a few soft blotches = hand-made imperfection
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? 255 : 0},0,0,0.03)`;
    ctx.beginPath();
    ctx.arc(Math.random() * size, Math.random() * size, 6 + Math.random() * 30, 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 3);
  return t;
}

function radialTexture(inner: string, outer: string, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** A dark photo studio: big warm softbox top-left, orange strip rim right, cool kicker low-left. */
function studioEnvironment() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#080403');
  const panel = (w: number, h: number, color: string, intensity: number, pos: [number, number, number]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(6, 4, '#ffe6cc', 2.2, [-5, 6, 5]); // key softbox
  panel(1.2, 9, '#ff9a4d', 2.6, [7, 0.5, -3]); // rim strip
  panel(1.0, 8, '#ffd9b8', 1.3, [-7, 0, -4]); // back strip
  panel(8, 2, '#3a1c0c', 1.0, [0, -6, 2]); // warm floor bounce
  panel(2.5, 1.2, '#fff4ea', 1.4, [2.5, 2.5, 7]); // small front catch-light
  return scene;
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const range = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export class BombStage {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(28, 1, 0.05, 60);
  private root = new THREE.Group();
  private bomb = new THREE.Group();
  private top = new THREE.Group();
  private bottom = new THREE.Group();
  private core = new THREE.Group();
  private shards?: THREE.InstancedMesh;
  private shardData: { p: THREE.Vector3; r: THREE.Euler; s: number; v: number }[] = [];
  private steam?: THREE.Points;
  private puddle?: THREE.Mesh;
  private shadow!: THREE.Mesh;
  private toppings: THREE.Object3D[] = [];
  private floaters?: THREE.InstancedMesh;
  private uniforms = { uMelt: { value: 0 }, uSeed: { value: 1.7 }, uSide: { value: 1 } };
  private bottomUniforms = { uMelt: this.uniforms.uMelt, uSeed: this.uniforms.uSeed, uSide: { value: 0 } };
  private mats: Record<string, THREE.MeshPhysicalMaterial> = {};
  private liquidMat!: THREE.MeshPhysicalMaterial;
  private liquidUniforms = { uTime: { value: 0 }, uGlow: { value: new THREE.Color() } };
  private clock = new THREE.Clock();
  private raf = 0;
  private running = false;
  private disposed = false;
  private opts: StageOptions;
  private variant: BombVariant;

  progress = 0;
  melt = 0;
  autoMelt = true;
  pointer = new THREE.Vector2();
  private pointerS = new THREE.Vector2();
  private spin = 0;
  private dragVel = 0;
  private dragging = false;
  private lastX = 0;
  framing = { x: 0, y: 0, distance: 6.2 };
  onFrame?: (stage: BombStage) => void;
  private tmpV = new THREE.Vector3();

  /** Project a point given in bomb space (unrotated) to CSS pixels inside the canvas. */
  project(x: number, y: number, z: number) {
    const v = this.tmpV.set(x, y + this.bomb.position.y, z).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (-v.y * 0.5 + 0.5) * this.canvas.clientHeight, behind: v.z > 1 };
  }

  /** World-space top of the lifted lid (for annotations that follow the crack). */
  lidPoint() {
    return this.project(this.top.position.x, this.top.position.y + 1.0, this.top.position.z);
  }

  constructor(private canvas: HTMLCanvasElement, opts: StageOptions) {
    this.opts = opts;
    this.variant = opts.variant;
    if (opts.framing) this.framing = { ...opts.framing };
    const high = opts.quality !== 'low';
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: high,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: !!opts.still,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 1.8 : 1.25));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setClearColor(0x000000, 0);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const env = studioEnvironment();
    this.scene.environment = pmrem.fromScene(env, 0.02).texture;
    this.scene.environmentIntensity = 1;
    pmrem.dispose();

    this.buildLights();
    this.buildBomb(high);
    if (opts.puddle !== false) this.buildPuddle();
    this.buildShadow();
    this.buildCore(high);
    if (opts.shards) this.buildShards(high ? 26 : 12);

    this.root.add(this.bomb);
    this.scene.add(this.root);
    this.applyVariant(this.variant);

    if (opts.draggable) this.bindDrag();
    this.resize();
  }

  /* ---------------------------------------------------------------- build */

  private buildLights() {
    const key = new THREE.DirectionalLight('#ffe2c2', 2.1);
    key.position.set(-3.5, 4.5, 4);
    const rim = new THREE.DirectionalLight('#ff8a3d', 3.2);
    rim.position.set(4, 1.5, -3.5);
    const rim2 = new THREE.DirectionalLight('#ffd0a8', 1.4);
    rim2.position.set(-4, -0.5, -3);
    const fill = new THREE.HemisphereLight('#ffeedd', '#1a0a04', 0.12);
    const bounce = new THREE.DirectionalLight('#ff9a52', 0.9);
    bounce.position.set(0.5, -3, 4);
    this.scene.add(key, rim, rim2, fill, bounce);
  }

  private buildBomb(high: boolean) {
    const seg = high ? [160, 120] : [96, 72];
    const sphere = new THREE.SphereGeometry(1, seg[0], seg[1]);
    const bump = noiseTexture(256, 1);

    const makeShell = (u: typeof this.uniforms) => {
      const m = new THREE.MeshPhysicalMaterial({
        roughness: 0.25,
        clearcoat: 1,
        clearcoatRoughness: 0.16,
        sheen: 0.4,
        sheenRoughness: 0.5,
        bumpMap: bump,
        bumpScale: 0.08,
        side: THREE.DoubleSide,
      });
      patchShell(m, u, { inner: new THREE.Color() });
      return m;
    };
    const makeCoat = (u: typeof this.uniforms) => {
      const m = new THREE.MeshPhysicalMaterial({ roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.FrontSide });
      patchShell(m, u, { coat: true });
      return m;
    };

    this.mats.shellTop = makeShell(this.uniforms);
    this.mats.shellBottom = makeShell(this.bottomUniforms);
    this.mats.coatTop = makeCoat(this.uniforms);
    this.mats.coatBottom = makeCoat(this.bottomUniforms);

    // Inner wall (gives the cracked shell visible thickness)
    const innerGeo = new THREE.SphereGeometry(0.93, seg[0] / 2, seg[1] / 2);
    this.mats.innerTop = makeShell(this.uniforms);
    this.mats.innerBottom = makeShell(this.bottomUniforms);

    this.top.add(new THREE.Mesh(sphere, this.mats.shellTop), new THREE.Mesh(sphere, this.mats.coatTop), new THREE.Mesh(innerGeo, this.mats.innerTop));
    this.bottom.add(new THREE.Mesh(sphere, this.mats.shellBottom), new THREE.Mesh(sphere, this.mats.coatBottom), new THREE.Mesh(innerGeo, this.mats.innerBottom));
    this.bomb.add(this.top, this.bottom);
  }

  private buildToppings() {
    this.toppings.forEach((t) => {
      this.top.remove(t);
      (t as THREE.Mesh).geometry?.dispose();
    });
    this.toppings = [];
    const v = this.variant;
    if (v.topping === 'none') return;

    let geo: THREE.BufferGeometry;
    let count = 0;
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.5, sheen: 0.6 });
    switch (v.topping) {
      case 'marshmallow':
        geo = new THREE.CylinderGeometry(0.062, 0.062, 0.075, 18, 1);
        count = 9; mat.roughness = 0.85; mat.sheen = 1; mat.sheenColor = new THREE.Color('#ffffff');
        break;
      case 'sprinkles':
        geo = new THREE.CapsuleGeometry(0.014, 0.07, 4, 8);
        count = 70; mat.roughness = 0.35; mat.clearcoat = 0.6;
        break;
      case 'beans': {
        geo = new THREE.SphereGeometry(0.075, 20, 14);
        geo.scale(1, 0.62, 0.78);
        count = 7; mat.roughness = 0.3; mat.clearcoat = 0.8;
        break;
      }
      case 'gold':
        geo = new THREE.PlaneGeometry(0.09, 0.065, 1, 1);
        count = 38; mat.metalness = 1; mat.roughness = 0.22; mat.side = THREE.DoubleSide;
        break;
      case 'dust':
        geo = new THREE.IcosahedronGeometry(0.008, 0);
        count = 420; mat.roughness = 0.9;
        break;
    }
    const inst = new THREE.InstancedMesh(geo!, mat, count);
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const col = new THREE.Color();
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      // distribute on the upper cap (golden-angle spiral with jitter)
      const t = (i + 0.5) / count;
      const maxPolar = v.topping === 'dust' ? 0.95 : v.topping === 'gold' ? 1.05 : 0.62;
      const polar = Math.sqrt(t) * maxPolar + (rnd() - 0.5) * 0.06;
      const az = i * 2.39996 + rnd() * 0.4;
      const n = new THREE.Vector3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az));
      const lift = v.topping === 'marshmallow' ? 1.025 : v.topping === 'beans' ? 1.035 : 1.02;
      const p = n.clone().multiplyScalar(lift);
      q.setFromUnitVectors(up, n);
      const s = 0.75 + rnd() * 0.5;
      const rot = new THREE.Quaternion().copy(q);
      const local = new THREE.Quaternion().setFromAxisAngle(up, rnd() * Math.PI * 2);
      if (v.topping === 'sprinkles') local.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
      if (v.topping === 'marshmallow') local.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2 + (rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9)));
      if (v.topping === 'gold') local.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + (rnd() - 0.5) * 0.9, 0, (rnd() - 0.5) * 0.9)));
      rot.multiply(local);
      m4.compose(p, rot, new THREE.Vector3(s, s, s));
      inst.setMatrixAt(i, m4);
      col.set(v.toppingColors[i % v.toppingColors.length]);
      inst.setColorAt(i, col);
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    this.top.add(inst);
    this.toppings.push(inst);
  }

  private buildPuddle() {
    const geo = new THREE.CircleGeometry(1, 128);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: false });
    const u = { uSpread: { value: 0 } };
    mat.onBeforeCompile = (s: Shader) => {
      s.uniforms.uSpread = u.uSpread;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform float uSpread;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
           float a = atan(vP.y, vP.x);
           float r = length(vP);
           float edge = uSpread * (0.82 + 0.1 * sin(a * 3.0 + 1.0) + 0.06 * sin(a * 7.0 + 2.0) + 0.03 * sin(a * 13.0));
           if (r > edge) discard;`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           float lip = smoothstep(edge - 0.06, edge, r);
           vec2 dir = normalize(vP + 1e-4);
           normal = normalize(normal + (viewMatrix * vec4(dir.x, 0.0, dir.y, 0.0)).xyz * lip * 1.6);`,
        );
    };
    mat.userData.u = u;
    this.puddle = new THREE.Mesh(geo, mat);
    this.puddle.position.y = -0.985;
    this.puddle.scale.setScalar(1.45);
    this.bomb.add(this.puddle);
  }

  private buildShadow() {
    const tex = radialTexture('rgba(0,0,0,0.75)', 'rgba(0,0,0,0)');
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), mat);
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.position.y = -1.0;
    this.shadow.renderOrder = -1;
    this.bomb.add(this.shadow);
  }

  private buildCore(high: boolean) {
    // Molten surface inside the lower half
    const y = 0.02;
    const r = Math.sqrt(0.93 * 0.93 - y * y);
    const geo = new THREE.CircleGeometry(r, high ? 96 : 48);
    geo.rotateX(-Math.PI / 2);
    this.liquidMat = new THREE.MeshPhysicalMaterial({ roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, emissiveIntensity: 1 });
    this.liquidMat.onBeforeCompile = (s: Shader) => {
      Object.assign(s.uniforms, this.liquidUniforms);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position.xz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec2 vP; uniform float uTime; uniform vec3 uGlow;')
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
           float rr = length(vP);
           float w1 = sin(rr * 26.0 - uTime * 2.2) * exp(-rr * 1.2);
           float w2 = sin((vP.x + vP.y) * 11.0 + uTime * 1.3) * 0.5;
           vec2 g = normalize(vP + 1e-4) * w1 * 0.16 + vec2(w2 * 0.05);
           normal = normalize(normal + (viewMatrix * vec4(g.x, 0.0, g.y, 0.0)).xyz);`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float swirl = 0.5 + 0.5 * sin(atan(vP.y, vP.x) * 3.0 + length(vP) * 9.0 - uTime * 1.6);
           totalEmissiveRadiance = uGlow * (0.02 + 0.1 * swirl * smoothstep(0.85, 0.0, length(vP)));`,
        );
    };
    const surf = new THREE.Mesh(geo, this.liquidMat);
    surf.position.y = y;
    this.core.add(surf);

    // Floaters
    const fGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.1, 18);
    const fMat = new THREE.MeshPhysicalMaterial({ color: '#fff4e6', roughness: 0.85, sheen: 1, sheenColor: new THREE.Color('#fff') });
    this.floaters = new THREE.InstancedMesh(fGeo, fMat, 7);
    this.core.add(this.floaters);

    // Steam
    const n = high ? 90 : 40;
    const pos = new Float32Array(n * 3);
    const seeds = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.9;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
      seeds[i] = Math.random();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sg.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    const sm = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: this.liquidUniforms.uTime, uAmount: { value: 0 }, uPx: { value: this.renderer.getPixelRatio() } },
      vertexShader: /* glsl */ `
        attribute float aSeed; uniform float uTime; uniform float uPx; varying float vA;
        void main(){
          float t = fract(uTime * 0.12 + aSeed);
          vec3 p = position;
          p.y += t * 2.4;
          p.x += sin(t * 6.0 + aSeed * 20.0) * 0.25 * t;
          p.z += cos(t * 5.0 + aSeed * 13.0) * 0.2 * t;
          vA = sin(t * 3.14159) * (0.6 - t * 0.4);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (90.0 + 160.0 * t) * uPx / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uAmount; varying float vA;
        void main(){
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d) * vA * uAmount * 0.16;
          gl_FragColor = vec4(vec3(1.0, 0.93, 0.86) * a, a);
        }`,
    });
    this.steam = new THREE.Points(sg, sm);
    this.steam.position.y = 0.05;
    this.steam.frustumCulled = false;
    this.core.add(this.steam);
    this.bomb.add(this.core);
  }

  private buildShards(count: number) {
    const geo = new THREE.IcosahedronGeometry(0.18, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, pos.getX(i) * (0.6 + Math.random() * 0.8), pos.getY(i) * 0.35, pos.getZ(i) * (0.7 + Math.random() * 0.6));
    geo.computeVertexNormals();
    const mat = new THREE.MeshPhysicalMaterial({ color: '#2d1409', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, flatShading: true });
    this.shards = new THREE.InstancedMesh(geo, mat, count);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random();
      const rad = 2.4 + Math.random() * 3.2;
      this.shardData.push({
        p: new THREE.Vector3(Math.cos(a) * rad * 1.6, (Math.random() - 0.5) * 5, -2 - Math.random() * 6),
        r: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        s: 0.25 + Math.random() * 0.7,
        v: 0.2 + Math.random() * 0.6,
      });
    }
    this.scene.add(this.shards);
  }

  /* -------------------------------------------------------------- public */

  applyVariant(v: BombVariant) {
    this.variant = v;
    const shell = new THREE.Color(v.shell);
    const inner = new THREE.Color(v.inner);
    for (const k of ['shellTop', 'shellBottom']) {
      const m = this.mats[k];
      m.color.copy(shell);
      m.roughness = v.shellRoughness;
    }
    for (const k of ['innerTop', 'innerBottom']) {
      this.mats[k].color.copy(inner);
      this.mats[k].roughness = 0.7;
      this.mats[k].clearcoat = 0;
    }
    for (const k of ['shellTop', 'shellBottom', 'innerTop', 'innerBottom']) {
      (this.mats[k].userData.uInner as THREE.IUniform<THREE.Color>).value.copy(inner).multiplyScalar(k.startsWith('inner') ? 0.8 : 1);
    }
    const coatOn = !!v.coat;
    for (const k of ['coatTop', 'coatBottom']) {
      const m = this.mats[k];
      m.visible = coatOn;
      if (v.coat) m.color.set(v.coat);
      m.roughness = v.coatRoughness;
      m.metalness = v.coatMetal ?? 0;
    }
    if (this.puddle) (this.puddle.material as THREE.MeshPhysicalMaterial).color.set(v.coat ?? v.shell).multiplyScalar(0.55);
    this.liquidMat.color.set(v.filling);
    this.liquidMat.emissive.set(v.glow);
    this.liquidUniforms.uGlow.value.set(v.glow);
    if (this.floaters) {
      this.floaters.visible = v.floaters !== 'none';
      (this.floaters.material as THREE.MeshPhysicalMaterial).color.set(v.floaters === 'beans' ? '#2a150b' : '#fff4e6');
      (this.floaters.material as THREE.MeshPhysicalMaterial).roughness = v.floaters === 'beans' ? 0.3 : 0.85;
      this.floaters.geometry.dispose();
      this.floaters.geometry = v.floaters === 'beans' ? new THREE.SphereGeometry(0.09, 16, 12).scale(1, 0.62, 0.78) : new THREE.CylinderGeometry(0.09, 0.09, 0.1, 18);
    }
    this.buildToppings();
    if (this.opts.still) this.renderOnce();
  }

  setVariant(v: BombVariant) {
    this.applyVariant(v);
  }

  resize() {
    const w = this.canvas.clientWidth || this.canvas.parentElement?.clientWidth || 800;
    const h = this.canvas.clientHeight || this.canvas.parentElement?.clientHeight || 800;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.opts.still || !this.running) this.renderOnce();
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.clock.start();
    const loop = () => {
      if (!this.running) return;
      this.tick();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  renderOnce() {
    this.update(this.clock.elapsedTime || 3, 0);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
    this.renderer.dispose();
  }

  /* ----------------------------------------------------------- per frame */

  private tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.update(this.clock.elapsedTime, dt);
    this.renderer.render(this.scene, this.camera);
    this.onFrame?.(this);
  }

  private update(t: number, dt: number) {
    if (this.autoMelt && !this.opts.still) this.melt = Math.min(1, this.melt + dt * 0.32);
    const melt = ease(clamp01(this.melt));
    this.uniforms.uMelt.value = melt;
    this.liquidUniforms.uTime.value = t;

    const p = this.progress;
    const crack = ease(range(p, 0.28, 0.6));
    const dive = ease(range(p, 0.62, 1));
    const drop = this.opts.still ? 1 : ease(clamp01(t / 1.4));

    // pointer smoothing
    this.pointerS.lerp(this.pointer, 1 - Math.pow(0.002, dt || 0.016));

    // spin: idle + scroll driven + drag inertia
    if (!this.dragging) this.dragVel *= Math.pow(0.04, dt || 0.016);
    this.spin += (this.opts.still ? 0 : dt * 0.18) + this.dragVel * dt;
    this.bomb.rotation.y = this.spin + p * Math.PI * 1.25 + this.pointerS.x * 0.25;
    this.bomb.rotation.x = this.pointerS.y * 0.08 + crack * 0.18;
    this.bomb.position.y = (1 - drop) * 2.2 + Math.sin(t * 1.1) * 0.025 * (1 - crack);

    // crack open
    this.top.position.set(crack * 0.25 + dive * 2.6, crack * 1.05 + dive * 2.2, crack * -0.15 - dive * 1.2);
    this.top.rotation.set(crack * -0.55, crack * 0.3, crack * 0.38);
    this.bottom.position.y = 0;
    this.core.visible = crack > 0.001;
    const steamMat = this.steam!.material as THREE.ShaderMaterial;
    steamMat.uniforms.uAmount.value = crack;
    if (this.floaters && this.floaters.visible) {
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      for (let i = 0; i < this.floaters.count; i++) {
        const a = i * 2.4 + t * 0.15;
        const r = 0.18 + (i % 3) * 0.2;
        q.setFromEuler(new THREE.Euler(Math.sin(t + i) * 0.2, i, Math.cos(t * 0.8 + i) * 0.2));
        m4.compose(new THREE.Vector3(Math.cos(a) * r, 0.04 + Math.sin(t * 1.6 + i) * 0.012, Math.sin(a) * r), q, new THREE.Vector3(1, 1, 1));
        this.floaters.setMatrixAt(i, m4);
      }
      this.floaters.instanceMatrix.needsUpdate = true;
    }

    // puddle + shadow
    if (this.puddle) {
      (this.puddle.material as THREE.Material).userData.u.uSpread.value = 0.62 + melt * 0.38;
      this.puddle.visible = !!this.variant.coat;
    }
    this.shadow.scale.setScalar(0.85 + drop * 0.15);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = drop;

    // shards drift
    if (this.shards) {
      const m4 = new THREE.Matrix4();
      const q = new THREE.Quaternion();
      this.shardData.forEach((s, i) => {
        const e = new THREE.Euler(s.r.x + t * s.v * 0.4, s.r.y + t * s.v * 0.3, s.r.z);
        q.setFromEuler(e);
        const pos = s.p.clone();
        pos.y += Math.sin(t * s.v + i) * 0.15 - p * 3 * s.v;
        pos.x += this.pointerS.x * -0.3 * (1 + s.p.z * 0.1);
        m4.compose(pos, q, new THREE.Vector3(s.s, s.s, s.s));
        this.shards!.setMatrixAt(i, m4);
      });
      this.shards.instanceMatrix.needsUpdate = true;
    }

    // camera: frame → dive into the molten core
    const f = this.framing;
    const camFrom = new THREE.Vector3(f.x, 0.55 + f.y, f.distance);
    const camTo = new THREE.Vector3(0.1, 3.1, 1.9);
    this.camera.position.lerpVectors(camFrom, camTo, dive);
    this.camera.position.x += this.pointerS.x * 0.15 * (1 - dive);
    this.camera.position.y += this.pointerS.y * 0.1 * (1 - dive);
    const lookFrom = new THREE.Vector3(f.x, f.y - 0.05, 0);
    const lookTo = new THREE.Vector3(0, 0, 0);
    this.camera.lookAt(lookFrom.lerp(lookTo, dive));
  }

  /* ---------------------------------------------------------------- drag */

  private bindDrag() {
    const el = this.canvas;
    el.style.touchAction = 'pan-y';
    el.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.dragVel = dx * 0.9;
      this.spin += dx * 0.012;
    });
    const up = () => (this.dragging = false);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
