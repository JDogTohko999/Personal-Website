import { Chain, Edge, Polygon, Settings, Vec2, World } from 'planck';
import { GROUND, STONES } from '../../src/cache/stones.js';

/*
  The cairn as a physics world (planck, a Box2D port). plan.mjs drops stones in it to design a
  cairn that really balances; the site itself doesn't use it.

  Everything outside this file is in pixels of the photo (2620x1738) and radians. Stones already left
  are fixed in place, so a newcomer can lean on them but never knock them down.
*/
Settings.maxPolygonVertices = 14;
const M = 30; // photo pixels per metre
// The top edge of the real cairn, left to right, closed down to the ground at both ends.
const trace = (s) => s.split(' ').map((p) => p.split(',').map(Number)).map(([x, y]) => [520 + x / 3, 1420 + y / 3]); // traced on a 3x crop
const CAIRN = trace('198,660 200,480 215,430 290,282 375,290 402,190 440,152 572,150 600,168 690,126 790,114 875,120 980,146 1015,190 1060,236 1128,245 1135,370 1240,412 1350,402 1368,520 1480,640 1482,660');

const STEP = 1 / 60;
const STILL = 50; // steps without movement before a stone counts as balanced
const v = (x, y) => Vec2(x / M, y / M);
const shape = ({ stone, flip }) => Polygon(STONES[stone].touch.map(([x, y]) => v(flip ? -x : x, y)));
const FIXTURE = { density: 1, friction: 0.8, restitution: 0.03 };

export function createCairn(stones) {
  const world = new World({ gravity: Vec2(0, 26) });
  const saddle = world.createBody();
  saddle.createFixture(Chain(CAIRN.map(([x, y]) => v(x, y))), { friction: 0.9 });
  const ground = world.createBody();
  ground.createFixture(Edge(v(-400, GROUND), v(3000, GROUND)), { friction: 0.9 });
  stones.forEach((s) => world.createBody({ position: v(s.x, s.y), angle: s.a }).createFixture(shape(s), FIXTURE));

  let body = null; let still = 0; let steps = 0; let down = 0;
  const onGround = () => {
    for (let c = body.getContactList(); c; c = c.next) if (c.other === ground && c.contact.isTouching()) return true;
    return false;
  };
  return {
    put(s) {
      if (body) world.destroyBody(body);
      still = 0; steps = 0; down = 0;
      body = world.createBody({ type: 'dynamic', bullet: true, position: v(s.x, s.y), angle: s.a, angularDamping: 0.6 });
      body.createFixture(shape(s), FIXTURE);
    },
    step() { world.step(STEP, 10, 8); steps += 1; },
    get at() { const p = body.getPosition(); return { x: p.x * M, y: p.y * M, a: body.getAngle() }; },
    // 'moving', then 'balanced' or 'fell'. A stone that fell rolls on for a moment first.
    get state() {
      if (down || onGround()) { down += 1; return down > 45 ? 'fell' : 'moving'; }
      const slow = body.getLinearVelocity().length() < 0.05 && Math.abs(body.getAngularVelocity()) < 0.05;
      still = slow ? still + 1 : 0;
      if (still > STILL) return 'balanced';
      return steps > 900 ? 'fell' : 'moving';
    },
  };
}

// Would this stone stay where it is said to be? Lets it go there and sees whether it moves.
export function holds(stones, s) {
  const c = createCairn(stones);
  c.put(s);
  for (let i = 0; i < 120; i += 1) {
    c.step();
    if (c.state === 'fell') return false;
    const p = c.at;
    const turned = Math.abs(Math.atan2(Math.sin(p.a - s.a), Math.cos(p.a - s.a))); // whole turns don't count
    if (Math.hypot(p.x - s.x, p.y - s.y) > 7 || turned > 0.22) return false;
  }
  return c.state === 'balanced';
}
