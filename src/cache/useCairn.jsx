import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import './cache.css';
import { PEAK, STONES } from './stones.js';

const FULL = '/bg5/full-wide.jpg?v=2';

export const topOf = (stones) => Math.min(PEAK, ...stones.map((s) => s.y - STONES[s.stone].h / 2));
export const put = (p) => `translate(${p.x}px, ${p.y}px) rotate(${p.a}rad)`;

export async function call(options) {
  const res = await fetch('/api/cairn', options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || 'The cairn couldn’t be reached. Try again in a moment.'), { stones: body.stones, rude: body.rude });
  return body;
}

// The pile cut from the photo, and the tools that draw stones on it (which bring a 3D library along).
let art;
const loadArt = () => {
  document.fonts.load("27px 'Reenie Beanie'").catch(() => {}); // so initials don't change face as they're typed
  art ||= Promise.all([import('./art.js'), import('./pile.js')])
    .then(async ([tools, { liftPile }]) => ({ ...tools, pile: await liftPile(FULL) }))
    .catch((e) => { art = undefined; throw new Error(/webgl/i.test(e.message) ? 'This browser can’t draw the cairn. Try another one.' : 'The cairn didn’t load. Try again in a moment.'); });
  return art;
};

// The shared list of stones, plus what draws them. Nothing is fetched until load() is called.
export function useCairn() {
  const [stones, setStones] = useState([]);
  const [art, setArt] = useState(null);
  const load = useCallback(async () => {
    const [body, tools] = await Promise.all([call(), loadArt()]);
    setStones(body.stones); setArt(tools);
    return body.stones;
  }, []);
  const quiet = useCallback(() => { load().catch(() => {}); }, [load]);
  return { stones, setStones, art, load: quiet, fetch: load };
}

// Every stone on the cairn, drawn over the pile in the photo. `hand` is a ref to the stone being carried,
// if there is one: {stone, flip, x, y, a}. Call redraw.current() after moving it.
export function Stones({ art, list, hand, redraw }) {
  const canvas = useRef(null);
  const box = art?.boxFor(list);
  const paint = () => { if (canvas.current) art.draw(canvas.current, list, hand?.current, box); };
  if (redraw) redraw.current = paint;
  useLayoutEffect(paint);
  return art && <canvas ref={canvas} className="gc-stones" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />;
}
