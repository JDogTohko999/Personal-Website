import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { SCAN, Tag, calm, clamp, homeView, size, toScan, toScreen, useCamera } from './shared.jsx';
import { GROUND, STONES } from './stones.js';
import { PLAN } from './plan.js';
import { REPLY, RULES, rude } from './rude.js';
import { Stones, call, put, topOf } from './useCairn.jsx';

/*
  The hidden geocache, opened by clicking the cairn on the home page. The camera moves in on the cairn
  while the saddle fades to a plain backdrop; the visitor adds a stone and signs it; closing puts the
  cairn back on the saddle with the new stone on it (the home page draws the same list).
  The finished cairn is planned (plan.js): each visitor gets the next stone in it and drags it into place.
*/
const SNAP = 34; // how near its place, in photo pixels, the next stone locks in
const CX = 752;
const day = (at) => new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const outline = (s) => STONES[s.stone].poly.map(([x, y]) => [(s.flip ? -x : x) + STONES[s.stone].w / 2, y + STONES[s.stone].h / 2]);
const clip = (s) => `polygon(${outline(s).map(([x, y]) => `${x}px ${y}px`).join(',')})`;

// Frames the pile with room above it and the controls below; pulls back as it grows.
const viewOf = (stones) => () => {
  const { w, h } = size();
  const k = Math.min(w / (w < 700 ? 520 : 760), (h * 0.76) / (GROUND - topOf(stones) + 110), 2.6);
  return { cx: CX, cy: GROUND - (h / k) * 0.26, k };
};

// What sits over a drawn stone: its button, and initials. Hangs off the stone's middle, so it turns with it.
const Over = React.forwardRef(function Over({ s, children, ...rest }, ref) {
  const { w, h } = STONES[s.stone];
  return <div ref={ref} className="gc-stone" {...rest}><div style={{ width: w, height: h, left: -w / 2, top: -h / 2 }}>{children}</div></div>;
});

export default function Cairn() {
  const { frame, cairn, setTucked } = useOutletContext();
  const { stones, setStones, art, fetch: load } = cairn;
  const go = useNavigate();
  const { plane, fly, cam } = useCamera(frame);
  const [stage, setStage] = useState('saddle'); // saddle, up (the cairn is lifted out)
  const [mode, setMode] = useState('wait'); // wait, idle, locking, placed, saving, done
  const [held, setHeld] = useState(null); // the stone in hand
  const [say, setSay] = useState('');
  const [rolled, setRolled] = useState(false); // the "banned list" is playing
  const rolledNow = useRef(false);
  rolledNow.current = rolled;
  const [initials, setInitials] = useState('');
  const [reading, setReading] = useState(null);
  const [mine, setMine] = useState(null);
  const moving = useRef(null); // the held stone's handle, which follows the drawing
  const hand3d = useRef(null); // the held stone, as the drawing wants it
  const redraw = useRef(() => {});
  const at = useRef({ x: 0, y: 0, a: 0 }); // where it is
  const first = useRef(null);
  const closing = useRef(false);
  const latest = useRef({});
  const place = (p) => {
    at.current = p;
    hand3d.current = { ...held, ...p };
    if (moving.current) moving.current.style.transform = put(p);
    redraw.current();
  };
  hand3d.current = held && { ...held, ...at.current };

  // ---- opening and closing ----
  const offer = useCallback((list) => {
    const next = PLAN[list.length];
    if (!next) { setHeld(null); setMode('idle'); return; }
    const { w } = size();
    at.current = w < 700 ? { x: CX, y: GROUND + 62, a: 0 } : { x: CX + 305, y: GROUND - STONES[next.stone].h / 2 - 4, a: 0 };
    setHeld(next); setMode('idle');
  }, []);
  useEffect(() => {
    let on = true;
    closing.current = false;
    (async () => {
      const ready = load().catch((e) => e);
      setStage('up');
      const before = latest.current.stones || [];
      await fly(viewOf(before), 1500);
      const list = await ready;
      if (!on || closing.current) return;
      if (list instanceof Error) { setSay(list.message); setMode('broken'); return; }
      if (topOf(list) !== topOf(before)) await fly(viewOf(list), 500);
      if (on && !closing.current) offer(list);
    })();
    return () => { on = false; };
  }, [load, fly, offer]);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    setReading(null); setHeld(null); setMode('wait'); setStage('saddle');
    if (await fly(homeView(frame), 1300)) { go('/'); setTucked(false); }
  }, [fly, frame, go, setTucked]);

  // ---- dragging the stone to its place ----
  const grab = useRef(null);
  const lock = async () => {
    grab.current = null;
    const from = { ...at.current };
    setMode('locking');
    const start = performance.now();
    const step = (now) => {
      const p = calm() ? 1 : clamp((now - start) / 240, 0, 1);
      const e = 1 - (1 - p) ** 3;
      place({ x: from.x + (held.x - from.x) * e, y: from.y + (held.y - from.y) * e, a: from.a + (held.a - from.a) * e, lift: (from.lift || 0) * (1 - e) });
      if (p < 1) requestAnimationFrame(step); else setMode('placed');
    };
    requestAnimationFrame(step);
  };
  const dragStart = (e) => {
    if (mode !== 'idle' || !held) return;
    e.preventDefault(); e.stopPropagation();
    const [x, y] = toScan(cam.current, e.clientX, e.clientY);
    grab.current = { dx: at.current.x - x, dy: at.current.y - y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const dragMove = (e) => {
    if (!grab.current) return;
    const [x, y] = toScan(cam.current, e.clientX, e.clientY);
    const { box } = latest.current; // the drawing's edges
    const p = { x: clamp(x + grab.current.dx, box.x + 70, box.x + box.w - 70), y: clamp(y + grab.current.dy, box.y + 45, box.y + box.h - 45) };
    const far = Math.hypot(p.x - held.x, p.y - held.y);
    place({ ...p, a: held.a * clamp(1 - (far - SNAP) / 220, 0, 1), lift: clamp(far / 120, 0, 1) * 70 }); // turns to fit as it gets near
    if (far < SNAP) lock();
  };
  const dragEnd = () => { if (grab.current && Math.hypot(at.current.x - held.x, at.current.y - held.y) < SNAP * 2.2) lock(); grab.current = null; };

  // ---- signing ----
  latest.current = { stones, close, box: art?.boxFor(stones) };
  useEffect(() => { if (mode === 'placed') { first.current?.focus({ preventScroll: true }); first.current?.select(); } }, [mode]);
  const save = async (e) => {
    e.preventDefault();
    if (!initials || mode !== 'placed') return;
    const scold = () => { setSay(REPLY); setMode('placed'); };
    if (rude(initials)) { scold(); return; }
    setMode('saving'); setSay('');
    try {
      const { stone } = await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ turn: stones.length, initials }) });
      const list = [...stones, stone];
      setStones(list); setMine(stone); setHeld(null); setMode('done');
      if (topOf(list) < topOf(stones)) fly(viewOf(list), 700);
    } catch (err) {
      if (err.rude) { scold(); return; }
      if (!err.stones) { setSay(err.message); setMode('placed'); return; }
      setStones(err.stones);
      if (topOf(err.stones) < topOf(stones)) fly(viewOf(err.stones), 500);
      offer(err.stones);
      setSay(err.message);
    }
  };

  useEffect(() => {
    const down = (e) => {
      if (e.key !== 'Escape') return;
      if (rolledNow.current) setRolled(false); else latest.current.close();
    };
    window.addEventListener('keydown', down);
    return () => window.removeEventListener('keydown', down);
  }, []);

  // ---- drawing ----
  const calmNow = mode === 'idle' || mode === 'done';
  const read = (s) => () => { if (calmNow && !grab.current) setReading(s); };
  const spot = (s) => toScreen(cam.current, s.x, s.y - STONES[s.stone].h / 2 - 4);
  const next = mode === 'idle' && held;
  const mark = initials && (mode === 'placed' || mode === 'saving') && held;
  const hint = held ? 'This stone is yours. Drag it onto the cairn.' : 'This cairn is finished. Hover over a stone to see who left it.';

  return (
    <div className="gc" data-stage={stage}>
      <div className="gc-plane" ref={plane[0]} style={{ width: SCAN.w, height: SCAN.h }}>
        <img src={frame.full} alt="" draggable={false} width={SCAN.w} height={SCAN.h} />
      </div>
      <div className="grain" />
      {/* Clicking anywhere off the cairn puts it back. */}
      <div className="gc-backdrop" onClick={() => { if (calmNow) close(); }} />
      <div className="gc-plane gc-lifted" ref={plane[1]}>
        {art && (
          <>
            <div className="gc-shade" style={{ left: art.pile.x - 40, top: GROUND - 34, width: art.pile.w + 80 }} />
            <img className="gc-pile" src={art.pile.url} alt="" draggable={false} style={{ left: art.pile.x, top: art.pile.y, width: art.pile.w, height: art.pile.h }} />
            <Stones art={art} list={stones} hand={hand3d} redraw={redraw} />
            {stones.map((s) => (
              <Over key={s.id} s={s} style={{ transform: put(s) }}>
                <button
                  type="button" style={{ clipPath: clip(s) }} aria-label={`Stone left by ${s.initials || 'someone'} on ${day(s.at)}`}
                  onPointerEnter={read(s)} onPointerLeave={(e) => { if (e.pointerType === 'mouse') setReading(null); }} onFocus={read(s)} onBlur={() => setReading(null)} onClick={read(s)}
                />
                {mine?.id === s.id && mode === 'done' && <b className="gc-mark" style={{ rotate: `${-s.a}rad` }}>{s.initials}</b>}
              </Over>
            ))}
            {next && (
              <svg className="gc-place" style={{ transform: put(held) }} aria-hidden="true">
                <polygon points={STONES[held.stone].poly.map(([x, y]) => `${held.flip ? -x : x},${y}`).join(' ')} />
              </svg>
            )}
            {held && (
              <Over ref={moving} s={held} data-held data-grab={next ? '' : undefined} style={{ transform: put(at.current) }} onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}>
                {next && <button type="button" className="gc-take" aria-label="Your stone. Press Enter to set it in place, or drag it onto the cairn." onClick={(e) => { if (e.detail === 0) lock(); }} />}
                {mark && <b className="gc-mark" style={{ rotate: `${-at.current.a}rad` }}>{initials}</b>}
              </Over>
            )}
          </>
        )}
      </div>

      {mode === 'broken' && <div className="gc-foot"><p role="alert">{say}</p></div>}
      {mode === 'idle' && <div className="gc-foot"><p role="status">{say || hint}</p></div>}
      {(mode === 'placed' || mode === 'saving') && (
        <form className="gc-foot gc-sign" onSubmit={save}>
          <label><span>Initials</span>
            <input ref={first} value={initials} onChange={(e) => { setSay(''); setInitials(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3)); }} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
          </label>
          <p role="status">{say || day(Date.now())}{say === REPLY && <a className="gc-rules" href={RULES.href} target="_blank" rel="noreferrer" onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); setRolled(true); }}>{RULES.label}</a>}</p>
          <button type="submit" className="gc-go" disabled={!initials || mode === 'saving'}>Leave the stone</button>
        </form>
      )}
      {mode === 'done' && <div className="gc-foot"><p role="status">Your stone is part of the cairn.</p><button type="button" className="gc-go" onClick={close}>Put it back on the saddle</button></div>}
      {calmNow && reading && <Tag at={spot(reading)} title={reading.initials || 'Unsigned'}><p>{day(reading.at)}</p></Tag>}
      {stage === 'up' && <button type="button" className="gc-close" onClick={close}>Back to the saddle</button>}
      {rolled && (
        <div className="gc-roll" role="dialog" aria-modal="true" aria-label="The banned list" onClick={() => setRolled(false)}>
          <iframe src={RULES.embed} title="The banned list" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          <button type="button" autoFocus onClick={() => setRolled(false)}>Close</button>
        </div>
      )}
      {import.meta.env.DEV && stage === 'up' && (
        <button type="button" className="gc-clear" onClick={async () => { await fetch('/api/cairn?all', { method: 'DELETE' }); setMine(null); setStones([]); setSay(''); offer([]); fly(viewOf([]), 500); }}>Clear stones</button>
      )}
    </div>
  );
}
