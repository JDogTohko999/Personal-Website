import React, { useEffect, useState } from 'react';

/*
  Click the tiny standing hiker (Jason) on the home page and the photo jumps out by STEP photo
  pixels on every side. No animation, on purpose. He stays clickable at each new size until the
  whole photo is showing.

  Before the first click the page is untouched: Backdrop.jsx draws the photo and this only adds an
  invisible button over him. From click 1 on it draws the full photo (public/bg5) on top, which has
  today's background set into it and everything around it graded to match (scripts/zoom-photo).
  Positions are in pixels of the mirrored film scan (2620x1738); x/y/w/h say where each of the
  Backdrop's crops sits in it, and `at` is the object-position index.css gives that crop.
*/
const STEP = 35; // Jason's pick
const SCAN = { w: 2620, h: 1738 };
const HIKER = { x: 2129, y: 813, w: 20, h: 42 }; // his centre and size in the scan
const CROPS = {
  wide: { x: 973.2, y: 245.8, w: 1375.1, h: 916.8, at: [0.84, 0.61], full: '/bg5/full-wide.jpg?v=2' },
  tall: { x: 1586, y: 0, w: 933, h: 1399.9, at: [0.58, 0.58], full: '/bg5/full-tall.jpg?v=2' },
};
// Dev server only: open /?outline to see the clickable outline around him.
const SHOW_OUTLINE = () => import.meta.env.DEV && new URLSearchParams(window.location.search).has('outline');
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

export default function useHomeZoom() {
  const win = useWindowSize();
  const settled = useSettled();
  const [clicks, setClicks] = useState(0);
  const [loaded, setLoaded] = useState(''); // the full photo that is in

  const aspect = win.w / win.h;
  const tall = aspect <= 4 / 5; // the same switch as Backdrop.jsx
  const crop = tall ? CROPS.tall : CROPS.wide;
  const today = coverWidth(crop, aspect); // how much of the scan the page shows before any click
  const most = coverWidth(SCAN, aspect); // how much the whole scan can show
  const total = Math.ceil((most - today) / (2 * STEP) - 1e-6);
  // A click made before the photo is in waits for it.
  const n = loaded === crop.full ? Math.min(clicks, total) : 0;

  const viewW = Math.min(today + 2 * STEP * n, most);
  const viewH = viewW / aspect;
  const k = win.w / viewW; // screen pixels per scan pixel
  // Keep him on the spot he has before any click, as far as the photo's edges allow.
  const todayLeft = crop.x + (crop.w - today) * crop.at[0];
  const todayTop = crop.y + (crop.h - today / aspect) * crop.at[1];
  const fx = (HIKER.x - todayLeft) / today;
  const fy = (HIKER.y - todayTop) / (today / aspect);
  const left = clamp(HIKER.x - fx * viewW, 0, SCAN.w - viewW);
  const top = clamp(HIKER.y - fy * viewH, 0, SCAN.h - viewH);

  // On phones the hill climbs toward the links as the photo zooms out, so the caption rises with it.
  const rise = tall ? Math.min(0, (HIKER.y - top) * k - fy * win.h) : 0;

  // The button hugs him; index.css gives it a roomier invisible tap area for fingers.
  const w = HIKER.w * k + 8;
  const h = HIKER.h * k + 8;
  const layer = (
    <>
      {(settled || clicks > 0) && (
        <div className="zoomed" data-on={n > 0 || undefined} aria-hidden="true">
          <img
            key={crop.full} src={crop.full} alt="" draggable={false} onLoad={() => setLoaded(crop.full)}
            style={{ left: -left * k, top: -top * k, width: SCAN.w * k, height: SCAN.h * k }}
          />
          <div className="grain" />
        </div>
      )}
      {clicks < total && (
        <button
          type="button" className="zoom-me" data-outline={SHOW_OUTLINE() || undefined} aria-label="Zoom the photo out" onClick={() => setClicks(Math.min(clicks, total) + 1)}
          style={{ left: (HIKER.x - left) * k - w / 2, top: (HIKER.y - top) * k - h / 2, width: w, height: h }}
        />
      )}
    </>
  );
  return { layer, rise };
}
