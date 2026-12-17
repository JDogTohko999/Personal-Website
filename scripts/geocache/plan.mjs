// Designs the finished cairn (src/cache/plan.js): drops thousands of stones with the real physics and
// keeps, one at a time, the one that best fills a tapering cairn. `node scripts/geocache/plan.mjs [seed]`
import { writeFileSync } from 'node:fs';
import { createCairn, holds } from './physics.js';
import { PEAK, STONES } from '../../src/cache/stones.js';

const COUNT = 36; const CX = 752; const HALF = 215; const TALL = 470;
let seed = Number(process.argv[2] || 55);
const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const half = (y) => Math.max(9, 212 * (1 - Math.max(0, 1535 - y) / TALL)); // the outline it should keep to: the pile's own slopes, carried on up
const plan = [];
for (let n = 0; n < COUNT; n += 1) {
  let best = null;
  const top = Math.min(PEAK, ...plan.map((s) => s.y - STONES[s.stone].h / 2));
  for (let i = 0; i < 260; i += 1) {
    const s = { stone: Math.floor(rand() * STONES.length), flip: rand() > 0.5, x: CX + (rand() * 2 - 1) * HALF, y: top - 50, a: (rand() - 0.5) * 0.7 };
    if (plan.at(-1)?.stone === s.stone) continue;
    const c = createCairn(plan);
    c.put(s);
    while (c.state === 'moving') c.step();
    if (c.state === 'fell') continue;
    const at = c.at; const w = STONES[s.stone].w / 2;
    if (Math.abs(Math.sin(at.a / 2)) > 0.3) continue; // upside down, its light would be wrong
    const out = Math.max(0, Math.abs(at.x - CX) + w * 0.55 - half(at.y));
    if (at.y > PEAK + 75) continue; // off the shoulder of the pile
    const score = at.y - out * 2.4 - Math.abs(Math.sin(at.a)) * 45 + (w * STONES[s.stone].h) * 0.014 * (1 - 1.7 * (n / COUNT));
    if (!best || score > best.score) {
      const r = { stone: s.stone, flip: s.flip, x: +at.x.toFixed(1), y: +at.y.toFixed(1), a: +Math.atan2(Math.sin(at.a), Math.cos(at.a)).toFixed(3) };
      if (holds(plan, r)) best = { score, r };
    }
  }
  if (!best) { console.log('stuck at', n); break; }
  plan.push(best.r);
}
console.log(plan.length, 'stones, top', Math.min(...plan.map((s) => s.y)));
writeFileSync(new URL('../../src/cache/plan.js', import.meta.url), `// The finished cairn, in the order visitors build it. Made by scripts/geocache/plan.mjs.\nexport const PLAN = [\n${plan.map((s) => `  ${JSON.stringify(s)},`).join('\n')}\n];\n`);
