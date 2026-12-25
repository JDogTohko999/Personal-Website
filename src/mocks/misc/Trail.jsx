import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import TourGlobe from '../../components/TourGlobe.jsx';
import { Still, TYPES, Words, byId } from './items.jsx';
import Shell, { useViewer } from './Shell.jsx';

/* Mock 4. A walk. Scrolling down moves you along a ridge from morning to night, one stretch per type:
   signposts for music, screens for videos, framed prints, reading boards for short writing, and the
   globe up where the moon would be. The profile at the bottom shows where you are; its words jump.
   The world is drawn in units: 900 tall, WORLD wide, scaled to the window's height. */
const TALL = 900;
const WORLD = 6500;
const ground = (x) => 668 - 62 * Math.sin(x / 640 + 0.5) - 26 * Math.sin(x / 241) - 9 * Math.sin(x / 83 + 2) - 52 * (x / WORLD);
const path = (f, step = 20, to = WORLD + 120) => { let d = `M0 ${TALL}`; for (let x = 0; x <= to; x += step) d += `L${x} ${f(x).toFixed(1)}`; return `${d}L${to} ${TALL}Z`; };
const far = (x) => 520 - 70 * Math.sin(x / 520 + 2) - 34 * Math.sin(x / 190) - 12 * Math.sin(x / 71 + 1);
const near = (x) => 600 - 52 * Math.sin(x / 430 + 4) - 28 * Math.sin(x / 150 + 1) - 9 * Math.sin(x / 47);

const MOON = 5990;
// Where the walk stops: the end of the world, or on a narrow window with the moon in the middle.
const runOf = ({ u, w }) => Math.min(WORLD * u, MOON * u + w / 2) - w;
const STOPS = { music: 820, video: 1950, art: 3090, writing: 4330, travels: 5650 };
const PUT = {
  'song-1': 940, 'song-2': 1230, 'song-3': 1520,
  'clip-1': 2180, 'clip-2': 2700,
  'art-1': 3310, 'art-2': 3680, 'art-3': 4000,
  'note-1': 4560, 'note-2': 4910, 'note-3': 5230,
};
const ROCKS = Array.from({ length: 170 }, (_, i) => {
  const x = (i * 947.3) % WORLD; const deep = ((i * 61) % 100) / 100;
  return [x, ground(x) + 14 + deep * 190, 3 + ((i * 37) % 11) + deep * 9];
});

function Stand({ item, open }) {
  const x = PUT[item.id];
  return (
    <button type="button" className={`mt-stand mt-${item.type} mt-${item.id}`} style={{ left: x, top: ground(x) + 8 }} onClick={() => open(item)} aria-label={`${item.title}, ${item.by}. Open.`}>
      {item.type === 'music' && <span className="mt-sign"><b>{item.title}</b><i>{item.by}</i></span>}
      {item.type === 'video' && <span className="mt-screen"><Still item={item} /></span>}
      {item.type === 'art' && <span className="mt-frame" style={{ aspectRatio: item.ratio }}><item.Art /></span>}
      {item.type === 'writing' && <span className="mt-board"><Words item={item} /></span>}
    </button>
  );
}

export default function Trail() {
  const [open, viewer] = useViewer();
  const track = useRef(null);
  const view = useRef(null);
  const at = useRef({ u: 1, w: 0 });
  const el = useRef({});
  const keep = (k) => (n) => { el.current[k] = n; };
  const hills = useMemo(() => ({ ground: path(ground, 12), far: path(far), near: path(near) }), []);

  useLayoutEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const { u, w } = at.current;
      const run = runOf(at.current);
      const gone = Math.max(0, Math.min(run, window.scrollY));
      const p = gone / run;
      const E = el.current;
      E.world.style.transform = `translate3d(${-gone}px,0,0) scale(${u})`;
      E.far.style.transform = `translate3d(${-gone * 0.25}px,0,0) scale(${u})`;
      E.near.style.transform = `translate3d(${-gone * 0.55}px,0,0) scale(${u})`;
      E.noon.style.opacity = Math.max(0, 1 - Math.abs(p - 0.42) * 2.9);
      E.dusk.style.opacity = Math.max(0, Math.min(1, (p - 0.5) / 0.28));
      E.night.style.opacity = Math.max(0, Math.min(1, (p - 0.74) / 0.22));
      E.shade.style.opacity = Math.max(0, Math.min(0.55, (p - 0.6) * 1.5));
      // The hiker crosses the screen slowly, so the start and the end both have room.
      const hx = (gone + w * (0.14 + 0.5 * p)) / u;
      const slope = Math.atan2(ground(hx + 8) - ground(hx - 8), 16);
      E.hiker.style.transform = `translate(${hx}px, ${ground(hx) + 3}px) rotate(${slope * 0.25}rad)`;
      E.hiker.style.setProperty('--step', `${Math.sin(hx / 9) * 24}deg`);
      E.dot.style.left = `${(hx / WORLD) * 100}%`;
      E.done.setAttribute('width', hx);
      E.root.dataset.night = p > 0.66 ? 'yes' : 'no';
    };
    const ask = () => { if (!frame) frame = requestAnimationFrame(draw); };
    const size = () => {
      const { clientWidth: w, clientHeight: h } = view.current;
      const first = !at.current.w;
      const share = first ? 0 : Math.min(1, Math.max(0, window.scrollY / runOf(at.current)));
      at.current = { u: h / TALL, w };
      track.current.style.height = `${runOf(at.current) + h}px`;
      if (!first) window.scrollTo(0, share * runOf(at.current));
      draw();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(view.current);
    window.addEventListener('scroll', ask, { passive: true });
    return () => { ro.disconnect(); window.removeEventListener('scroll', ask); cancelAnimationFrame(frame); };
  }, []);

  const go = (x, smooth = true) => {
    const { u } = at.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: Math.max(0, Math.min(runOf(at.current), (x - 60) * u)), behavior: smooth && !calm ? 'smooth' : 'auto' });
  };
  // Tabbing to something off screen walks there.
  useEffect(() => {
    const on = (e) => {
      const stand = e.target.closest?.('.mt-stand, .mt-moon');
      if (!stand || !stand.matches(':focus-visible')) return;
      view.current.scrollLeft = 0;
      go(stand.offsetLeft - at.current.w / at.current.u / 2 + 60, false);
    };
    const v = view.current;
    v.addEventListener('focusin', on);
    return () => v.removeEventListener('focusin', on);
  }, []);

  return (
    <Shell title="Misc" photo={false} className="mt">
      <main id="content" className="mt-track" ref={track} tabIndex={-1}>
        <div className="mt-view" ref={(n) => { view.current = n; el.current.root = n; }}>
          <div className="mt-sky" /><div className="mt-sky mt-noon" ref={keep('noon')} /><div className="mt-sky mt-dusk" ref={keep('dusk')} /><div className="mt-sky mt-night" ref={keep('night')} />
          <svg className="mt-hill" ref={keep('far')} width={WORLD} height={TALL} aria-hidden="true"><path d={hills.far} fill="#6f8f88" /></svg>
          <svg className="mt-hill" ref={keep('near')} width={WORLD} height={TALL} aria-hidden="true"><path d={hills.near} fill="#4d6a5f" /></svg>
          <div className="mt-world" ref={keep('world')} style={{ width: WORLD, height: TALL }}>
            <button type="button" className="mt-moon" style={{ left: MOON }} onClick={() => open(byId.globe)} aria-label="Travels: open the globe">
              <TourGlobe aspect="1" frame={false} interactive={false} showCaption={false} showControls={false} />
            </button>
            {Object.keys(PUT).map((id) => <Stand key={id} item={byId[id]} open={open} />)}
            <svg className="mt-ground" width={WORLD + 120} height={TALL} aria-hidden="true">
              <path d={hills.ground} fill="#4d4a26" />
              {ROCKS.map(([x, y, s]) => <path key={x} d={`M${x - s} ${y}l${s * 0.6} ${-s * 0.7}l${s * 0.9} ${s * 0.15}l${s * 0.6} ${s * 0.6}Z`} fill={s > 13 ? '#6f6a3f' : '#38361b'} />)}
            </svg>
            <div className="mt-hiker" ref={keep('hiker')} aria-hidden="true">
              <svg viewBox="-14 -46 28 48" width="42" height="72">
                <path className="mt-leg" d="M0 -18V0" /><path className="mt-leg mt-leg-b" d="M0 -18V0" />
                <path d="M0 -18V-33" strokeWidth="7" /><path d="M-6.5 -20V-32" strokeWidth="7" stroke="#7a3f26" />
                <circle cy="-40" r="4.2" fill="#14170f" stroke="none" /><path d="M1 -30L8 -23" strokeWidth="2.6" /><path d="M8 -26V1" strokeWidth="1.2" />
              </svg>
            </div>
            <h1 className="mt-title">Misc</h1>
            <p className="mt-hint">scroll to walk</p>
            {TYPES.map((t) => <h2 key={t.id} className="mt-name" data-type={t.id} style={{ left: STOPS[t.id] }}>{t.label}</h2>)}
          </div>
          <div className="mt-shade" ref={keep('shade')} />
          <div className="grain" />
          <div className="mt-profile">
            <svg viewBox={`0 520 ${WORLD} 260`} preserveAspectRatio="none" aria-hidden="true">
              <clipPath id="mt-done"><rect ref={keep('done')} y="0" height={TALL} width="0" /></clipPath>
              <path d={hills.ground} fill="currentColor" opacity="0.28" />
              <path d={hills.ground} fill="currentColor" opacity="0.55" clipPath="url(#mt-done)" />
            </svg>
            <span className="mt-dot" ref={keep('dot')} aria-hidden="true" />
            <nav aria-label="Stretches">
              {TYPES.map((t) => <button key={t.id} type="button" style={{ left: `${(STOPS[t.id] / WORLD) * 100}%` }} onClick={() => go(STOPS[t.id])}>{t.label}</button>)}
            </nav>
          </div>
        </div>
      </main>
      {viewer}
    </Shell>
  );
}
