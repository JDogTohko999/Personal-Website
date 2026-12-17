import {
  BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, HemisphereLight, LinearSRGBColorSpace, Matrix4, Mesh, MeshLambertMaterial,
  OrthographicCamera, PCFSoftShadowMap, Scene, Vector3, WebGLRenderer,
} from 'three';
import { LEAN, PEAK, PILE, STONES, facesOf } from './stones.js';

/*
  Draws the visitors' stones so they belong to the pile in the photo: solid rock, lit by the same sun
  (high, behind the cairn and to its left, so tops catch it and the near sides are almost black),
  casting shadows on each other, in colours sampled from the pile, at the photo's own softness.
*/
const PX = 2; // drawn pixels per photo pixel; the photo itself has one
const AREA = { x: 430, w: 760, bottom: 1738 };
const sun = new Vector3(-0.42, 0.95, -0.14).normalize();

// Value noise, for the rough skin.
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y, z) => {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const f = (t) => t * t * (3 - 2 * t);
  const [u, v, w] = [f(x - i), f(y - j), f(z - k)];
  const mix = (a, b, t) => a + (b - a) * t;
  const row = (dj, dk) => mix(hash(i, j + dj, k + dk), hash(i + 1, j + dj, k + dk), u);
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w) - 0.5;
};

// Chipped edges and an uneven face. The stones on that saddle split in layers, so it changes fastest upwards.
const weather = (p, stone) => {
  const at = p.map((c) => c + stone * 57);
  const k = 1 + (noise(at[0] / 19, at[1] / 12, at[2] / 19) * 5.5 + noise(at[0] / 7, at[1] / 4.5, at[2] / 7) * 2.4 - 0.5) / Math.max(12, Math.hypot(...p));
  return p.map((c) => c * k);
};
function build(stone) {
  const out = [];
  const half = (a, b) => a.map((c, i) => (c + b[i]) / 2);
  const long = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Cut each flat face into small triangles, always across the longest side so neighbours still meet.
  const split = (a, b, c) => {
    const [ab, bc, ca] = [long(a, b), long(b, c), long(c, a)];
    if (Math.max(ab, bc, ca) < 6) { out.push(...weather(a, stone), ...weather(b, stone), ...weather(c, stone)); return; }
    if (ab >= bc && ab >= ca) { const m = half(a, b); split(a, m, c); split(m, b, c); } else if (bc >= ca) { const m = half(b, c); split(a, b, m); split(a, m, c); } else { const m = half(c, a); split(a, b, m); split(m, b, c); }
  };
  facesOf(stone).forEach((f) => {
    const mid = f[0].map((_, i) => f.reduce((t, p) => t + p[i], 0) / f.length);
    f.forEach((p, i) => split(mid, p, f[(i + 1) % f.length]));
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(out), 3));
  g.setAttribute('seed', new BufferAttribute(new Float32Array(out.length / 3).fill(stone), 1));
  g.computeVertexNormals(); // no shared corners, so every small face stays flat
  return g;
}

// Light in, photo colour out: black-brown in shadow, through olive, to the pale lit faces.
function paint(m) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float seed; varying vec3 vAt; varying float vSeed;\nvoid main() { vAt = position; vSeed = seed;');
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', `varying vec3 vAt; varying float vSeed;
        float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
        void main() {`)
      .replace('#include <opaque_fragment>', `
        vec3 q = vAt + vSeed * 31.;
        float mottle = (n3(q / 15.) - .5) * .75 + (n3(q / vec3(7., 3.5, 7.)) - .5) * .6 + (n3(q / 1.7) - .5) * .8;
        float l = outgoingLight.r;
        l = clamp(l * (1. + mottle) + mottle * .045, 0., 1.);
        vec3 dark = vec3(50., 40., 4.) / 255., mid = vec3(102., 88., 44.) / 255., lit = vec3(146., 131., 86.) / 255., pale = vec3(182., 171., 128.) / 255.;
        vec3 c = l < .3 ? mix(dark, mid, l / .3) : l < .62 ? mix(mid, lit, (l - .3) / .32) : mix(lit, pale, (l - .62) / .38);
        gl_FragColor = vec4(c, 1.);`);
  };
  return m;
}

let studio;
function open() {
  if (studio) return studio;
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.outputColorSpace = LinearSRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.setClearColor(new Color(0, 0, 0), 0);
  const scene = new Scene();
  const light = new DirectionalLight(0xffffff, 2.4);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.bias = -0.0006; light.shadow.normalBias = 0.6; light.shadow.radius = 2.2;
  const fill = new DirectionalLight(0xffffff, 0.12);
  fill.position.set(0.9, 0.75, 0.35);
  scene.add(light, light.target, new HemisphereLight(0xffffff, 0x000000, 0.05), fill); // the sky's share, and light off the saddle
  const camera = new OrthographicCamera();
  studio = { renderer, scene, light, camera, shapes: STONES.map((_, i) => i).map(build), skin: paint(new MeshLambertMaterial({ color: 0xffffff, side: DoubleSide })), pool: [] };
  return studio;
}

// How far forward each stone sits. The cairn is round and narrows upwards, so stones at its edges and
// higher up sit further back, and the ones below show their tops.
const depth = (s) => {
  const round = Math.max(18, 150 - Math.max(0, PEAK - s.y) * 0.34); // the cairn's radius at this height
  const across = Math.min(0.95, Math.abs(s.x - 752) / round);
  return round * Math.sqrt(1 - across * across) * 0.75 + (((s.stone * 11) % 5) - 2) * 4 + (s.lift || 0);
};

// Renders stones into a canvas showing the box {x, y, w, h} of the photo. Returns the shared canvas.
function shoot(stones, box) {
  const st = open();
  const W = Math.ceil(box.w * PX); const H = Math.ceil(box.h * PX);
  if (st.renderer.domElement.width !== W || st.renderer.domElement.height !== H) st.renderer.setSize(W, H, false);
  while (st.pool.length < stones.length) {
    const m = new Mesh(st.shapes[0], st.skin);
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    st.scene.add(m); st.pool.push(m);
  }
  st.pool.forEach((m, i) => {
    const s = stones[i];
    m.visible = !!s;
    if (!s) return;
    m.geometry = st.shapes[s.stone];
    const z = s.z ?? depth(s);
    m.position.set(s.x, -s.y + z * LEAN, z); // where it sits in the picture doesn't change with z
    m.rotation.set(0, 0, -s.a);
    m.scale.set(s.flip ? -1 : 1, 1, 1);
  });
  const cx = box.x + box.w / 2; const cy = -(box.y + box.h / 2);
  const c = st.camera;
  c.left = -box.w / 2; c.right = box.w / 2; c.top = box.h / 2; c.bottom = -box.h / 2; c.near = 1; c.far = 1200;
  c.position.set(cx, cy, 600);
  c.updateProjectionMatrix();
  // Looking slightly down, without moving anything: nearer points slide down the picture.
  const slide = new Matrix4().set(1, 0, 0, 0, 0, 1, -LEAN, -600 * LEAN, 0, 0, 1, 0, 0, 0, 0, 1);
  c.projectionMatrix.multiply(slide);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const reach = Math.max(box.w, box.h) * 0.62;
  st.light.target.position.set(cx, cy, 0);
  st.light.position.set(cx, cy, 0).addScaledVector(sun, 1400);
  Object.assign(st.light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 100, far: 2800 });
  st.light.shadow.camera.updateProjectionMatrix();
  st.renderer.render(st.scene, c);
  return st.renderer.domElement;
}

const trace = (ctx, pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
const seen = (s) => { const c = Math.cos(s.a); const n = Math.sin(s.a); return STONES[s.stone].poly.map(([px, y]) => { const x = s.flip ? -px : px; return [s.x + x * c - y * n, s.y + x * n + y * c]; }); };

// The holes between stones, at a quarter of the photo's size: close up the outline of everything
// (grow it, then shrink it back) and keep what that filled in.
const CELL = 3; const GAP = 6; // cells
function holes(stones, box) {
  const w = Math.ceil(box.w / CELL); const h = Math.ceil(box.h / CELL);
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = c.getContext('2d', { willReadFrequently: true });
  g.setTransform(1 / CELL, 0, 0, 1 / CELL, -box.x / CELL, -box.y / CELL);
  trace(g, PILE); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.lineWidth = 12; g.stroke(); g.globalCompositeOperation = 'source-over'; // up to just inside its edge
  const pile = g.getImageData(0, 0, w, h).data;
  [PILE, ...stones.map(seen)].forEach((p) => { trace(g, p); g.fill(); });
  const px = g.getImageData(0, 0, w, h);
  const far = (inside) => { // distance to the nearest cell where `inside` is true
    const d = new Float32Array(w * h).map((_, i) => (inside(i) ? 0 : 1e6));
    const pass = (i, j, s) => { if (d[j] + s < d[i]) d[i] = d[j] + s; };
    for (let y = 1; y < h; y += 1) for (let x = 1; x < w - 1; x += 1) { const i = y * w + x; pass(i, i - 1, 1); pass(i, i - w, 1); pass(i, i - w - 1, 1.41); pass(i, i - w + 1, 1.41); }
    for (let y = h - 2; y >= 0; y -= 1) for (let x = w - 2; x > 0; x -= 1) { const i = y * w + x; pass(i, i + 1, 1); pass(i, i + w, 1); pass(i, i + w + 1, 1.41); pass(i, i + w - 1, 1.41); }
    return d;
  };
  const solid = new Uint8Array(w * h).map((_, i) => (px.data[i * 4 + 3] > 100 ? 1 : 0));
  const grown = far((i) => solid[i]);
  const back = far((i) => grown[i] > GAP);
  for (let i = 0; i < w * h; i += 1) { px.data.set([46, 37, 4, back[i] > GAP + 2.2 && pile[i * 4 + 3] < 100 ? 255 : 0], i * 4); }
  g.putImageData(px, 0, 0);
  return c;
}

const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let still = { key: '' };
// The part of the photo the drawing covers, with room to carry a stone.
export function boxFor(stones) {
  const top = Math.max(0, Math.min(1290, ...stones.map((s) => s.y - 230)));
  return { x: AREA.x, y: top, w: AREA.w, h: AREA.bottom - top };
}

// Draws the stones (settled ones, plus the one in hand if any) into `canvas`, to lie over the pile.
export function draw(canvas, stones, hand, box) {
  const W = Math.ceil(box.w * PX); const H = Math.ceil(box.h * PX);
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const key = JSON.stringify([box, stones.map((s) => [s.stone, s.flip, s.x, s.y, s.a])]);
  if (still.key !== key) still = { key, holes: stones.length ? holes(stones, box) : null };
  const ctx = canvas.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const all = hand ? [...stones, hand] : stones;
  if (!all.length) return;
  // Shadows on the pile itself: each stone's outline, slid away from the sun, kept to the pile.
  const shade = sheet(W, H); const sh = shade.getContext('2d');
  sh.setTransform(PX, 0, 0, PX, -box.x * PX, -box.y * PX);
  sh.filter = `blur(${2.2 * PX}px)`;
  sh.fillStyle = 'rgba(40, 31, 2, 0.9)';
  all.forEach((s) => { trace(sh, seen({ ...s, x: s.x + 7, y: s.y + 13 })); sh.fill(); });
  sh.filter = 'none';
  sh.globalCompositeOperation = 'destination-in';
  trace(sh, PILE); sh.fill();
  ctx.drawImage(shade, 0, 0);
  if (still.holes) { ctx.filter = 'blur(3px)'; ctx.drawImage(still.holes, 0, 0, W, H); }
  ctx.filter = 'blur(1.3px)'; // the photo's own softness
  ctx.drawImage(shoot(all, box), 0, 0);
  ctx.filter = 'none';
}
