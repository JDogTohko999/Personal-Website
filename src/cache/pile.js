import { PILE } from './stones.js';

// Lifts the whole pile out of the photo. Runs once; resolves to {url, x, y, w, h}. The photo is decoded
// off the main thread, so nothing on the page hitches.
async function lift(src) {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`photo: ${res.status}`);
  const photo = await createImageBitmap(await res.blob());
  const xs = PILE.map((p) => p[0]); const ys = PILE.map((p) => p[1]);
  const x = Math.min(...xs) - 6; const y = Math.min(...ys) - 6;
  const w = Math.max(...xs) + 6 - x; const h = Math.max(...ys) + 6 - y;
  const c = Object.assign(document.createElement('canvas'), { width: Math.ceil(w * 2), height: Math.ceil(h * 2) });
  const ctx = c.getContext('2d');
  ctx.setTransform(2, 0, 0, 2, -x * 2, -y * 2);
  ctx.filter = 'blur(1.2px)'; // a soft edge (ignored where canvas filters aren't supported)
  ctx.beginPath();
  PILE.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.filter = 'none';
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(photo, x, y, w, h, x, y, w, h);
  photo.close();
  return { url: URL.createObjectURL(await new Promise((r) => { c.toBlob(r); })), x, y, w, h };
}
let lifted;
export function liftPile(src) {
  lifted ||= lift(src).catch((e) => { lifted = undefined; throw e; });
  return lifted;
}
