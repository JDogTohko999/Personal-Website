import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { PLAN } from '../src/cache/plan.js';
import { REPLY, rude } from '../src/cache/rude.js';

/*
  The cairn's API, shared by the live site (api/cairn.js, Upstash Redis) and the dev server
  (vite.config.js, a local file).
    GET                the stones, oldest first
    POST               leave one: {turn, initials}. turn is how many stones the visitor saw. The
                       stone and its place come from the plan, so if someone got there first it's refused
                       Rude initials (src/cache/rude.js) are refused. If the list grows later, a stone it now
                       covers is dropped if it's the newest, and otherwise shown unsigned
    DELETE ?id=        blank someone's initials (the stone stays, since others may rest on it);
                       needs the CAIRN_ADMIN_KEY. See scripts/geocache/wipe.mjs
*/
const PER_DAY = 5; // stones one address can leave in a day
const json = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function parse(b) {
  if (!b || typeof b !== 'object' || !Number.isInteger(b.turn)) return null;
  const initials = String(b.initials ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  return initials ? { turn: b.turn, initials } : null;
}
const isAdmin = (req, key) => {
  const given = Buffer.from(req.headers.get('authorization')?.replace(/^Bearer /, '') || '');
  const want = Buffer.from(key || '');
  return want.length > 0 && given.length === want.length && timingSafeEqual(given, want);
};

// The stones as visitors should see them. Rude ones on top don't count; rude ones lower down, which
// others rest on, lose their initials.
const shown = (stones) => {
  const keep = [...stones];
  while (keep.length && rude(keep.at(-1).initials)) keep.pop();
  return keep.map((s) => (rude(s.initials) ? { ...s, initials: '' } : s));
};

export async function handleCairn(req, { store, ip, adminKey }) {
  if (!store) return json(503, { error: 'The cairn has no database yet.' });
  try {
    if (req.method === 'GET') return json(200, { stones: shown(await store.all()) });

    if (req.method === 'POST') {
      const s = parse(await req.json().catch(() => null));
      if (!s) return json(400, { error: 'That stone couldn’t be read. Add your initials and try again.' });
      if (rude(s.initials)) return json(400, { error: REPLY, rude: true });
      return await store.locked(async () => {
        const all = await store.all();
        const stones = shown(all);
        await Promise.all(all.slice(stones.length).map((gone) => store.remove(gone.id))); // rude ones on top go for good
        const next = PLAN[stones.length];
        if (!next) return json(409, { error: 'Someone else just placed the last stone. The cairn is finished.', stones });
        if (s.turn !== stones.length) return json(409, { error: 'Someone else just placed that stone. Here’s the one after it.', stones });
        const who = createHash('sha256').update(`cairn ${ip}`).digest('hex').slice(0, 24);
        if (await store.count(who) > PER_DAY) return json(429, { error: `That’s ${PER_DAY} stones today. Come back tomorrow to leave another.` });
        const stone = { ...next, initials: s.initials, id: randomUUID(), at: new Date().toISOString() };
        await store.save(stone);
        return json(201, { stone });
      });
    }

    if (req.method === 'DELETE') {
      if (!isAdmin(req, adminKey)) return json(401, { error: 'Wrong key.' });
      const id = new URL(req.url).searchParams.get('id');
      const stone = (await store.all()).find((s) => s.id === id);
      if (!stone) return json(404, { error: 'No stone with that id.' });
      const wiped = { ...stone, initials: '' };
      await store.save(wiped);
      return json(200, { stone: wiped });
    }
    return json(405, { error: 'Not supported.' });
  } catch (e) {
    console.error('cairn', e);
    return json(500, { error: 'The cairn couldn’t be reached. Try again in a moment.' });
  }
}

const byDate = (stones) => stones.sort((a, b) => (a.at < b.at ? -1 : 1));
const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });

// Upstash Redis over its REST API, with the variable names its Vercel integration sets.
export function redisStore(env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const run = async (...command) => {
    const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(command) });
    const body = await res.json();
    if (!res.ok || body.error) throw new Error(`redis ${command[0]}: ${body.error || res.status}`);
    return body.result;
  };
  return {
    all: async () => byDate((await run('HVALS', 'cairn:stones')).map((s) => JSON.parse(s))),
    save: (s) => run('HSET', 'cairn:stones', s.id, JSON.stringify(s)),
    remove: (id) => run('HDEL', 'cairn:stones', id),
    count: async (who) => {
      const key = `cairn:day:${new Date().toISOString().slice(0, 10)}:${who}`;
      const n = await run('INCR', key);
      if (n === 1) await run('EXPIRE', key, 90000);
      return n;
    },
    // One stone at a time, so two people can't set theirs down in the same place at once.
    async locked(job) {
      const mine = randomUUID();
      for (let i = 0; ; i += 1) {
        if (await run('SET', 'cairn:lock', mine, 'NX', 'EX', '10')) break;
        if (i > 40) throw new Error('cairn lock: timed out');
        await pause(150);
      }
      try { return await job(); } finally { if (await run('GET', 'cairn:lock') === mine) await run('DEL', 'cairn:lock'); }
    },
  };
}

// The dev server's stand-in: a JSON file. Every browser on this computer shares it.
export async function fileStore(path) {
  const { mkdir, readFile, writeFile } = await import('node:fs/promises');
  const { dirname } = await import('node:path');
  const read = async () => { try { return JSON.parse(await readFile(path, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
  let last = Promise.resolve();
  return {
    all: async () => byDate(await read()),
    save: async (s) => { await mkdir(dirname(path), { recursive: true }); await writeFile(path, JSON.stringify([...(await read()).filter((o) => o.id !== s.id), s], null, 1)); },
    remove: async (id) => { await writeFile(path, JSON.stringify((await read()).filter((o) => o.id !== id), null, 1)); },
    count: async () => 1, // no daily limit while testing
    locked(job) { const next = last.then(job); last = next.catch(() => {}); return next; },
  };
}
