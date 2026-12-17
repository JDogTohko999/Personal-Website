import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export const SCAN = { w: 2620, h: 1738 }; // the photo, in its own pixels (see useHomeZoom.jsx)
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
export const size = () => ({ w: document.documentElement.clientWidth, h: window.innerHeight });

// A camera {cx, cy, k}: the scan point in the middle of the screen, and screen px per scan px.
export const toScreen = ({ cx, cy, k }, x, y) => { const { w, h } = size(); return [(x - cx) * k + w / 2, (y - cy) * k + h / 2]; };
export const toScan = ({ cx, cy, k }, x, y) => { const { w, h } = size(); return [(x - w / 2) / k + cx, (y - h / 2) / k + cy]; };
export const homeView = (frame) => () => { const { w, h } = size(); return { k: frame.k, cx: frame.left + w / 2 / frame.k, cy: frame.top + h / 2 / frame.k }; };

// Moves every element given to `plane(i)` with one camera, starting where the home page has the photo.
// fly(() => ({cx, cy, k}), ms) resolves on arrival; a new flight takes over from the last.
export function useCamera(frame) {
  const els = useRef([]);
  const cam = useRef(null);
  if (!cam.current) cam.current = homeView(frame)();
  const aim = useRef(null);
  const flight = useRef(0);
  const [, redraw] = useState(0);
  const apply = useCallback(() => {
    const { cx, cy, k } = cam.current;
    const { w, h } = size();
    els.current.forEach((el) => { if (el) el.style.transform = `translate(${w / 2 - cx * k}px, ${h / 2 - cy * k}px) scale(${k})`; });
  }, []);
  const fly = useCallback((to, ms) => new Promise((done) => {
    const me = flight.current + 1;
    flight.current = me;
    aim.current = to;
    const a = { ...cam.current };
    const start = performance.now();
    const loop = (now) => {
      if (flight.current !== me) { done(false); return; }
      const p = calm() ? 1 : clamp((now - start) / ms, 0, 1);
      const e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
      const b = to();
      // k moves geometrically and the centre follows it, so the approach reads as one move.
      const k = a.k * (b.k / a.k) ** e;
      const m = Math.abs(b.k / a.k - 1) < 0.02 ? e : (1 / k - 1 / a.k) / (1 / b.k - 1 / a.k);
      cam.current = { k, cx: a.cx + (b.cx - a.cx) * m, cy: a.cy + (b.cy - a.cy) * m };
      apply();
      if (p < 1) requestAnimationFrame(loop); else { redraw((n) => n + 1); done(true); }
    };
    requestAnimationFrame(loop);
  }), [apply]);
  useEffect(() => {
    apply();
    const on = () => { if (aim.current) cam.current = aim.current(); apply(); redraw((n) => n + 1); };
    window.addEventListener('resize', on);
    return () => { flight.current += 1; window.removeEventListener('resize', on); };
  }, [apply]);
  const plane = useMemo(() => [0, 1].map((i) => (el) => { els.current[i] = el; }), []);
  return { plane, fly, cam };
}

// Who left a stone and when, pinned above (or below) a point on the screen.
export function Tag({ at, title, children }) {
  const { w } = size();
  const half = Math.min(130, w / 2 - 12);
  return (
    <div className="gc-tag" role="status" data-below={at[1] < 130 || undefined} style={{ left: clamp(at[0], half + 12, w - half - 12), top: at[1], maxWidth: half * 2 }}>
      <p><b>{title}</b></p>
      {children}
    </div>
  );
}
