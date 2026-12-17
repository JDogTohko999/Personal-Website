/*
  Look after the cairn at /cache.
    node scripts/geocache/wipe.mjs          lists every stone with its id
    node scripts/geocache/wipe.mjs <id>     blanks that stone's initials (the stone stays)
  Wiping needs CAIRN_ADMIN_KEY set to the same value as on Vercel. SITE=http://localhost:5173 (with the
  key "dev") points it at the dev server.
*/
const api = `${process.env.SITE || 'https://jasonchin.dev'}/api/cairn`;
const [id] = process.argv.slice(2);
const res = id
  ? await fetch(`${api}?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: { Authorization: `Bearer ${process.env.CAIRN_ADMIN_KEY || ''}` } })
  : await fetch(api);
const body = await res.json();
if (!res.ok) { console.error(body.error); process.exit(1); }
if (id) console.log('Wiped.');
else body.stones.forEach((s) => console.log(s.id, s.at.slice(0, 10), s.initials || '(wiped)'));
