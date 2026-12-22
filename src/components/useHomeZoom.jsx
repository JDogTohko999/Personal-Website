import React, { useEffect, useRef, useState } from 'react';

/*
  Click the tiny standing hiker (Jason) on the home page and the photo zooms out, in one smooth
  move that speeds up and slows down, until as much of it as fits is showing. Click him again out
  there and it zooms back in the same way.

  While it moves, nothing is laid out or drawn again: the photo is one layer that the graphics card
  slides and scales, and React only hears about the start and the end. Keep it that way, or the
  zoom drops frames on big screens.

  Before the first click the page is untouched: Backdrop.jsx draws the photo and this only adds an
  invisible button over him. From click 1 on it draws the full photo (public/bg5) on top, which has
  today's background set into it and everything around it graded to match (scripts/zoom-photo).
  Positions are in pixels of the mirrored film scan (2620x1738); x/y/w/h say where each of the
  Backdrop's crops sits in it, and `at` is the object-position index.css gives that crop.
*/
const SECONDS = [1.1, 1.5]; // the zoom takes between these, longer the further there is to go
// The cairn, which opens the hidden geocache (src/cache). Out of frame until the photo is zoomed out.
const CAIRN = { x0: 575, x1: 985, bottom: 1645 };
const SCAN = { w: 2620, h: 1738 };
const HIKER = { x: 2129, y: 813, w: 20, h: 42 }; // his centre and size in the scan
const CROPS = {
  wide: { x: 973.2, y: 245.8, w: 1375.1, h: 916.8, at: [0.84, 0.61], full: '/bg5/full-wide.jpg?v=2' },
  tall: { x: 1586, y: 0, w: 933, h: 1399.9, at: [0.58, 0.58], full: '/bg5/full-tall.jpg?v=2' },
};
// Dev server only: open /?outline to see the clickable outline around him.
const SHOW_OUTLINE = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has('outline');
const CAIRN_LEFT = 440; // the last click shows the scan from here or further left, so the cairn is in it
const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

// The widest window of shape `aspect` that fits in w x h (what object-fit: cover shows).
const coverWidth = ({ w, h }, aspect) => Math.min(w, h * aspect);

function useWindowSize() {
  const read = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const on = () => setSize(read());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return size;
}

// True a moment after the page has finished loading, so the big photo never competes with it.
function useSettled() {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    let t;
    const go = () => { t = setTimeout(() => setSettled(true), 800); };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => { clearTimeout(t); window.removeEventListener('load', go); };
  }, []);
  return settled;
}

export default function useHomeZoom({ onCairn, cairnTop, onCairnNear, children } = {}) {
  const win = useWindowSize();
  const settled = useSettled();
  const [asked, setAsked] = useState(false); // he's been clicked at least once
  const [want, setWant] = useState(0); // where the photo is headed: 1 is all the way out, 0 is back in
  const [rest, setRest] = useState(0); // where it has stopped, or null while it moves
  const at = useRef(0); // how far out it is right now, 0 to 1
  const [loaded, setLoaded] = useState(''); // the full photo that is in
  const box = useRef(null);
  const img = useRef(null);
  const plane = useRef(null);

  const aspect = win.w / win.h;
  const tall = aspect <= 4 / 5; // the same switch as Backdrop.jsx
  const crop = tall ? CROPS.tall : CROPS.wide;
  const today = coverWidth(crop, aspect); // how much of the scan the page shows before any click
  const most = coverWidth(SCAN, aspect); // how much the whole scan can show
  const seconds = clamp((most - today) / 500, ...SECONDS);

  // What the window shows when the photo is n of the way out: the scan pixel in its top left
  // corner, screen pixels per scan pixel, and how far the caption has risen.
  const view = (n) => {
    const eased = n < 0.5 ? 4 * n ** 3 : 1 - (-2 * n + 2) ** 3 / 2; // speeds up, then slows down
    const viewW = today + (most - today) * eased;
    const viewH = viewW / aspect;
    const k = win.w / viewW;
    // Phones keep him on the spot he has before the click, as far as the photo's edges allow. Wider
    // windows move him, as it zooms, to where the end shows the photo's bottom edge and the
    // cairn: what doesn't fit is cut from the sky.
    const todayLeft = crop.x + (crop.w - today) * crop.at[0];
    const todayTop = crop.y + (crop.h - today / aspect) * crop.at[1];
    const fx = (HIKER.x - todayLeft) / today;
    const fy = (HIKER.y - todayTop) / (today / aspect);
    const done = tall ? 0 : eased;
    const endX = (HIKER.x - clamp(HIKER.x - fx * most, 0, Math.min(CAIRN_LEFT, SCAN.w - most))) / most;
    const endY = (HIKER.y - (SCAN.h - most / aspect)) / (most / aspect);
    const left = clamp(HIKER.x - (fx + (endX - fx) * done) * viewW, 0, SCAN.w - viewW);
    const top = clamp(HIKER.y - (fy + (endY - fy) * done) * viewH, 0, SCAN.h - viewH);
    // On phones the saddle climbs toward the links as the photo zooms out, so the caption rises with it.
    const rise = tall ? Math.min(0, (HIKER.y - top) * k - fy * win.h) : 0;
    return { left, top, k, rise };
  };
  // The photo is laid out once, at its closest, and only ever shrunk from there, so it stays sharp.
  const k0 = win.w / today;
  const place = (n) => {
    const v = view(n);
    const move = `translate3d(${-v.left * v.k}px, ${-v.top * v.k}px, 0)`;
    if (img.current) img.current.style.transform = `${move} scale(${v.k / k0})`;
    if (plane.current) plane.current.style.transform = `${move} scale(${v.k})`;
    box.current?.closest('.home')?.style.setProperty('--rise', `${v.rise}px`);
    return v;
  };
  const placeNow = useRef(place);
  placeNow.current = place;

  // A click made before the photo is in and decoded waits for it.
  const ready = asked && loaded === crop.full;
  useEffect(() => {
    if (!ready || at.current === want) { if (ready) setRest(want); return undefined; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { at.current = want; placeNow.current(want); setRest(want); return undefined; }
    setRest(null);
    let id; let last = performance.now();
    const step = (now) => {
      const moved = Math.min(now - last, 50) / 1000 / seconds; // a stalled frame doesn't skip ahead
      at.current = want ? Math.min(1, at.current + moved) : Math.max(0, at.current - moved);
      last = now;
      placeNow.current(at.current);
      if (at.current === want) setRest(want);
      else id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [ready, seconds, want]);

  const n = rest ?? at.current;
  const { left, top, k, rise } = view(ready ? n : 0);
  useEffect(() => { placeNow.current(ready ? at.current : 0); }); // after a resize or a re-render, back where it was

  // The stones on the saddle are held still while the photo moves, so drawing them can't stall it.
  const held = useRef(children);
  if (rest !== null) held.current = children;

  // The button hugs him; index.css gives it a roomier invisible tap area for fingers.
  const w = HIKER.w * k + 8;
  const h = HIKER.h * k + 8;
  const c = { left: (CAIRN.x0 - left) * k, top: (cairnTop - top) * k, width: (CAIRN.x1 - CAIRN.x0) * k, height: (CAIRN.bottom - cairnTop) * k };
  const cairnShows = ready && rest === 1 && c.left > -c.width * 0.3 && c.top + c.height * 0.6 < win.h;
  const warm = () => { if (!tall) onCairnNear?.(); }; // time to fetch the stones: before the click, not during the zoom
  const layer = (
    <>
      {(settled || asked) && (
        <div className="zoomed" ref={box} data-on={(ready && rest !== 0) || undefined} aria-hidden="true">
          <img
            key={crop.full} ref={img} src={crop.full} alt="" draggable={false}
            onLoad={(e) => { const el = e.currentTarget; (el.decode ? el.decode().catch(() => {}) : Promise.resolve()).then(() => setLoaded(crop.full)); }}
            style={{ width: SCAN.w * k0, height: SCAN.h * k0 }}
          />
          <div className="zoomed-plane" ref={plane}>{held.current}</div>
          <div className="grain" />
        </div>
      )}
      {rest !== null && most > today && (
        <button
          type="button" className="zoom-me" data-outline={SHOW_OUTLINE() || undefined} aria-label={want ? 'Zoom the photo back in' : 'Zoom the photo out'}
          onPointerEnter={warm} onFocus={warm} onClick={() => { warm(); setAsked(true); setWant(want ? 0 : 1); }}
          style={{ left: (HIKER.x - left) * k - w / 2, top: (HIKER.y - top) * k - h / 2, width: w, height: h }}
        />
      )}
      {cairnShows && <button type="button" className="cairn-me" data-outline={SHOW_OUTLINE() || undefined} aria-label="A cairn" onClick={onCairn} style={c} />}
    </>
  );
  return { layer, frame: { left, top, k, full: crop.full } };
}
