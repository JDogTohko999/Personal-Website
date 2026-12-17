/*
  The stones visitors add, and the pile in the photo, in pixels of the photo (2620x1738), y down.
  No DOM and no libraries in here: the page draws from it (art.js), and the finished cairn was
  stacked with it (scripts/geocache/plan.mjs).

  A stone is a block of rock cut by flat planes, like the slabs on that saddle. surface() gives how far
  its skin is from its middle in any direction, which is all the drawing and the outlines need.
*/
export const GROUND = 1640; // where a stone that misses the cairn lands
export const PEAK = 1458; // the top of the pile in the photo
export const LEAN = 0.3; // we look slightly down on the cairn: how far nearer things drop on the screen

const random = (seed) => { let s = seed * 7919 + 17; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; };
const unit = ([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };

// [width, height, depth, seed, how many corners are knocked off]
const BLOCKS = [
  [124, 52, 96, 3, 7], [100, 62, 88, 8, 8], [90, 40, 78, 14, 6], [112, 42, 88, 21, 6], [82, 64, 76, 5, 8],
  [72, 46, 68, 33, 7], [98, 54, 84, 41, 8], [60, 38, 58, 52, 7], [88, 30, 74, 60, 5], [58, 52, 58, 71, 8],
  [108, 48, 86, 83, 7], [48, 30, 46, 95, 6],
];
const SIZE = 0.84;
const planesOf = ([bw, bh, bd, seed, cuts]) => {
  const [w, h, d] = [bw * SIZE, bh * SIZE, bd * SIZE];
  const r = random(seed);
  const tilt = () => (r() - 0.5) * 0.7;
  // six leaning sides (y up here), then corners and edges knocked off
  const planes = [
    [[1, tilt(), tilt()], w / 2], [[-1, tilt(), tilt()], w / 2], [[tilt() * 0.55, 1, tilt() * 0.8], h / 2],
    [[tilt() * 0.4, -1, tilt() * 0.4], h / 2], [[tilt(), tilt(), 1], d / 2], [[tilt(), tilt(), -1], d / 2],
  ].map(([n, far]) => [unit(n), far]);
  for (let i = 0; i < cuts; i += 1) {
    const s = [r() > 0.5 ? 1 : -1, i % 3 ? 0.9 : -0.7, r() > 0.35 ? 1 : -1];
    const n = unit([s[0] * (0.35 + r()) / w, (s[1] * (0.35 + r() * 0.8)) / h, (s[2] * (0.2 + r())) / d]);
    const corner = (Math.abs(n[0]) * w + Math.abs(n[1]) * h + Math.abs(n[2]) * d) / 2;
    planes.push([n, corner * (0.66 + r() * 0.16)]);
  }
  return planes;
};
const PLANES = BLOCKS.map(planesOf);
export function surface(stone, [x, y, z]) {
  let far = 1e9;
  for (const [n, d] of PLANES[stone]) { const c = n[0] * x + n[1] * y + n[2] * z; if (c > 1e-6) far = Math.min(far, d / c); }
  return far;
}

// The flat faces: each a list of corners, [x, y, z] with y up.
export function facesOf(stone) {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return PLANES[stone].map(([n, d], me) => {
    const side = unit(Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]]);
    const up = [n[1] * side[2] - n[2] * side[1], n[2] * side[0] - n[0] * side[2], n[0] * side[1] - n[1] * side[0]];
    let face = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => n.map((c, i) => c * d + (side[i] * a + up[i] * b) * 400));
    PLANES[stone].forEach(([m, e], other) => {
      if (other === me) return;
      const out = [];
      face.forEach((p, i) => {
        const q = face[(i + 1) % face.length];
        const a = dot(p, m) - e; const b = dot(q, m) - e;
        if (a <= 0) out.push(p);
        if ((a < 0 && b > 0) || (a > 0 && b < 0)) out.push(p.map((c, k) => c + (q[k] - c) * (a / (a - b))));
      });
      face = out;
    });
    return face;
  }).filter((f) => f.length > 2);
}

// The convex outline of points, anticlockwise from the left, thinned to at most `most` corners.
function outline(points, most) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => list.reduce((h, q) => { while (h.length > 1 && cross(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); return h; }, []).slice(0, -1);
  const hull = [...half(p), ...half([...p].reverse())];
  while (hull.length > most) {
    let best = 0; let least = Infinity;
    hull.forEach((q, i) => { const a = Math.abs(cross(hull.at(i - 1), q, hull[(i + 1) % hull.length])); if (a < least) { least = a; best = i; } });
    hull.splice(best, 1);
  }
  return hull;
}
const SNUG = 0.88; // stones touch a little inside their outlines, so they sit into each other
// poly: the outline as seen. touch: the outline the physics uses. w, h: a box round poly's middle.
export const STONES = BLOCKS.map((_, i) => {
  const skin = [];
  for (let a = 0; a < 60; a += 1) for (let b = 1; b < 30; b += 1) {
    const u = unit([Math.sin((b / 30) * Math.PI) * Math.cos((a / 30) * Math.PI), Math.cos((b / 30) * Math.PI), Math.sin((b / 30) * Math.PI) * Math.sin((a / 30) * Math.PI)]);
    const r = surface(i, u);
    skin.push([u[0] * r, -u[1] * r, u[2] * r]);
  }
  const poly = outline(skin.map(([x, y, z]) => [x, y + z * LEAN]), 18);
  return {
    poly,
    touch: outline(skin.map(([x, y]) => [x * SNUG, y * SNUG]), 12),
    w: 2 * Math.max(...poly.map((q) => Math.abs(q[0]))), h: 2 * Math.max(...poly.map((q) => Math.abs(q[1]))),
  };
});

// The outline of the whole pile, for lifting it off the saddle, and its top edge, which stones rest on.
export const PILE = '500,580 505,530 555,448 610,455 640,368 720,350 755,375 800,334 850,340 890,346 960,336 1010,353 1040,385 1075,418 1114,424 1112,500 1160,518 1190,548 1262,524 1276,610 1312,626 1348,690 1250,712 1160,700 1080,706 960,710 890,716 840,718 780,708 710,678 640,686 580,668 530,676 440,690 416,668 414,626 430,598 470,586'
  .split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => [340 + x / 2, 1290 + y / 2]);
