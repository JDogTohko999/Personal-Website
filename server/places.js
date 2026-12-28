import { execFile } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { promisify } from 'node:util';

/*
  What the /places/edit page talks to. Dev server only (vite.config.js): it writes straight to the
  files in this folder, and nothing is live until those are committed and pushed.
    GET   /api/places              every place
    PATCH /api/places/<id>         {description?, images?}; images may only reorder or drop photos
    POST  /api/places/<id>/photos  one photo (the raw file) -> the place, with the photo added

  A photo becomes a JPEG of at most 1800px in public/map/, plus the small copies webImage.js looks for
  (as in scripts/make-web-images.py). Turned upright, and stripped of its metadata: phones record
  where a photo was taken. The original file isn't touched. A dropped photo moves to
  .data/removed-photos/ so it isn't published. Uses sips, which comes with macOS.
*/
const run = promisify(execFile);
const MAX_BYTES = 80_000_000;
const exists = (f) => access(f).then(() => true, () => false);
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// One line per field, so a change to one place is a small diff.
const print = (places) => `[\n${places.map((p) => `  {\n${Object.entries(p).map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n')}\n  }`).join(',\n')}\n]\n`;

// Walks a JPEG's header segments. Returns the EXIF orientation and the file without its metadata
// (only the colour profile and Adobe's colour marker are kept).
export function cleanJpeg(buf) {
  if (buf.readUInt16BE(0) !== 0xffd8) throw new Error('not a JPEG');
  const keep = [buf.subarray(0, 2)];
  let orientation = 1;
  let at = 2;
  while (at < buf.length) {
    const marker = buf[at + 1];
    if (buf[at] !== 0xff) throw new Error('unreadable JPEG');
    if (marker === 0xda) { keep.push(buf.subarray(at)); break; }
    const end = at + 2 + buf.readUInt16BE(at + 2);
    const body = buf.subarray(at + 4, end);
    if (marker === 0xe1 && body.toString('latin1', 0, 4) === 'Exif') orientation = readOrientation(body.subarray(6));
    const meta = marker === 0xfe || (marker >= 0xe1 && marker <= 0xef);
    const colour = marker === 0xee || (marker === 0xe2 && body.toString('latin1', 0, 11) === 'ICC_PROFILE');
    if (!meta || colour) keep.push(buf.subarray(at, end));
    at = end;
  }
  return { orientation, clean: Buffer.concat(keep) };
}
function readOrientation(tiff) {
  try {
    const le = tiff.toString('latin1', 0, 2) === 'II';
    const u16 = (o) => (le ? tiff.readUInt16LE(o) : tiff.readUInt16BE(o));
    const ifd = le ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
    for (let i = 0, n = u16(ifd); i < n; i += 1) {
      const entry = ifd + 2 + i * 12;
      if (u16(entry) === 0x0112) return u16(entry + 8);
    }
  } catch { /* no readable orientation: leave it as it is */ }
  return 1;
}
// What sips has to do to stand each EXIF orientation upright.
const UPRIGHT = { 2: ['-f', 'horizontal'], 3: ['-r', '180'], 4: ['-f', 'vertical'], 5: ['-r', '90', '-f', 'horizontal'], 6: ['-r', '90'], 7: ['-r', '270', '-f', 'horizontal'], 8: ['-r', '270'] };

async function sizeOf(file) {
  const { stdout } = await run('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', file]);
  const edge = Math.max(...[...stdout.matchAll(/pixel(?:Width|Height): (\d+)/g)].map((m) => Number(m[1])));
  if (!(edge > 0)) throw new Error('no size');
  return edge;
}
async function jpeg(from, to, edge, quality) {
  await run('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', String(quality), '-Z', String(Math.min(edge, await sizeOf(from))), from, '--out', to]);
}

export function placesApi(root) {
  const data = join(root, 'src/data/places.json');
  const manifest = join(root, 'src/components/webImages.json');
  const pub = (src) => join(root, 'public', src);
  const read = async (file) => JSON.parse(await readFile(file, 'utf8'));
  const write = async (file, text) => { await writeFile(`${file}.new`, text); await rename(`${file}.new`, file); };
  let last = Promise.resolve();
  const oneAtATime = (job) => { const next = last.then(job); last = next.catch(() => {}); return next; };

  async function addPhoto(place, bytes) {
    const dir = await mkdtemp(join(tmpdir(), 'place-photo-'));
    try {
      const raw = join(dir, 'in');
      const full = join(dir, 'full.jpg');
      await writeFile(raw, bytes);
      try {
        await jpeg(raw, full, 1800, 84);
      } catch {
        throw Object.assign(new Error('That file couldn’t be read as a photo.'), { status: 415 });
      }
      let { orientation, clean } = cleanJpeg(await readFile(full));
      if (UPRIGHT[orientation]) {
        await writeFile(full, clean);
        const turn = UPRIGHT[orientation];
        for (let i = 0; i < turn.length; i += 2) await run('sips', [turn[i], turn[i + 1], '-s', 'formatOptions', '90', full]);
        ({ clean } = cleanJpeg(await readFile(full)));
      }
      await writeFile(full, clean);

      const name = slug(place.name) || `place-${place.id}`;
      let n = 1;
      const taken = async (k) => (await exists(pub(`map/${name}-${k}.jpg`))) || exists(join(root, '.data/removed-photos', `${name}-${k}.jpg`));
      while (await taken(n)) n += 1;
      const src = `/map/${name}-${n}.jpg`;

      const made = await read(manifest);
      const edge = await sizeOf(full);
      for (const [tier, size, quality] of [['thumb', 640, 80], ['tiny', 200, 76]]) {
        if (edge <= size) continue;
        const small = join(dir, `${tier}.jpg`);
        await jpeg(full, small, size, quality);
        const dest = `/web/${tier}${src}`;
        await mkdir(dirname(pub(dest)), { recursive: true });
        await writeFile(pub(dest), cleanJpeg(await readFile(small)).clean);
        made[tier][src] = dest;
      }
      await writeFile(pub(src), clean);
      await write(manifest, `${JSON.stringify(made, null, 1)}\n`);
      return src;
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }

  async function dropPhoto(src) {
    const made = await read(manifest);
    for (const tier of Object.keys(made)) {
      if (made[tier][src]) await rm(pub(made[tier][src]), { force: true });
      delete made[tier][src];
    }
    await write(manifest, `${JSON.stringify(made, null, 1)}\n`);
    const bin = join(root, '.data/removed-photos');
    await mkdir(bin, { recursive: true });
    if (await exists(pub(src))) await rename(pub(src), join(bin, basename(src)));
  }

  return async (req, res) => {
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(body)); };
    try {
      const [, id, photos] = /^\/(?:(\d+)(\/photos)?)?\/?$/.exec(new URL(req.url, 'http://localhost').pathname) || [null, 'none'];
      if (req.method === 'GET' && id === undefined) { send(200, await read(data)); return; }
      // Only this site's own page may write: other sites can send requests to localhost too.
      const from = req.headers.origin && new URL(req.headers.origin);
      if (!from || from.host !== req.headers.host || !['localhost', '127.0.0.1', '[::1]'].includes(from.hostname)) { send(403, { error: 'Open the editor on this computer to make changes.' }); return; }

      const chunks = [];
      let bytes = 0;
      for await (const c of req) {
        bytes += c.length;
        if (bytes > MAX_BYTES) { send(413, { error: 'That file is too big (80 MB at most).' }); return; }
        chunks.push(c);
      }
      const body = Buffer.concat(chunks);
      await oneAtATime(async () => {
        const places = await read(data);
        const place = places.find((p) => p.id === Number(id));
        if (!place) { send(404, { error: 'No place with that id.' }); return; }
        if (req.method === 'POST' && photos) {
          place.images = [...place.images, await addPhoto(place, body)];
          await write(data, print(places));
        } else if (req.method === 'PATCH' && !photos) {
          const change = JSON.parse(body.toString('utf8'));
          const dropped = [];
          if (typeof change.description === 'string') place.description = change.description.trim();
          if (Array.isArray(change.images)) {
            const next = [...new Set(change.images)].filter((src) => place.images.includes(src));
            dropped.push(...place.images.filter((src) => !next.includes(src)));
            place.images = next;
            // A caption, a picture tucked behind and a joined video go with their photo.
            for (const key of ['captions', 'behind', 'twins']) {
              if (!place[key]) continue;
              place[key] = Object.fromEntries(Object.entries(place[key]).filter(([src]) => next.includes(src)));
              if (!Object.keys(place[key]).length) delete place[key];
            }
          }
          await write(data, print(places));
          for (const src of dropped) if (!places.some((p) => p.images.includes(src))) await dropPhoto(src);
        } else { send(405, { error: 'Not supported.' }); return; }
        send(200, place);
      });
    } catch (e) {
      if (!e.status) console.error('places', e);
      send(e.status || 500, { error: e.status ? e.message : 'That didn’t save. The dev server’s log says why.' });
    }
  };
}
