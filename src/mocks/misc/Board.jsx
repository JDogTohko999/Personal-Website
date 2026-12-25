import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import TourGlobe from '../../components/TourGlobe.jsx';
import { ITEMS, Still, TYPES, Wave, Words } from './items.jsx';
import Shell, { useMedia, useViewer } from './Shell.jsx';

/* Mock 3. A cork bulletin board. Each type is a different object: ticket stubs, film strips, taped-up
   prints, pinned paper, and the globe on a sheet of its own. Drag them about, click to open, or have
   them sorted by type. Positions are [x, y, degrees] for each object's centre, on a board 1200 (wide)
   or 400 (phone) units across. */
const WIDE = {
  w: 1200, h: 672, size: 1,
  loose: {
    'note-1': [130, 148, -3], 'art-1': [374, 130, 2], 'song-1': [628, 104, -3], 'clip-1': [862, 128, 2], 'song-3': [1068, 112, 5],
    'clip-2': [156, 395, -3], 'art-3': [398, 440, 3], globe: [648, 375, -1], 'art-2': [908, 372, -2], 'note-3': [1086, 318, 4],
    'song-2': [178, 578, 4], 'note-2': [1040, 562, 3],
  },
  sorted: {
    'song-1': [135, 145, 0], 'song-2': [135, 300, 0], 'song-3': [135, 455, 0],
    'clip-1': [390, 156, 0], 'clip-2': [390, 330, 0],
    'art-1': [634, 150, 0], 'art-2': [634, 346, 0], 'art-3': [634, 556, 0],
    'note-1': [838, 180, 0], 'note-2': [880, 432, 0], 'note-3': [850, 562, 0],
    globe: [1064, 212, 0],
  },
  labels: { music: [135, 45], video: [390, 45], art: [634, 45], writing: [838, 45], travels: [1064, 45] },
};
const PHONE = {
  w: 400, h: 1030, size: 0.74,
  loose: {
    'song-1': [100, 75, -7], 'art-1': [290, 105, 4], 'note-1': [90, 235, 4], globe: [294, 292, 2],
    'clip-1': [110, 412, -4], 'art-2': [85, 570, -5], 'song-2': [300, 462, 6], 'note-2': [285, 590, 4],
    'clip-2': [275, 725, 4], 'song-3': [100, 760, -6], 'art-3': [105, 910, 5], 'note-3': [295, 890, -4],
  },
  sorted: {
    'song-1': [105, 95, 0], 'song-2': [295, 95, 0], 'song-3': [105, 203, 0],
    'clip-1': [110, 350, 0], 'clip-2': [110, 474, 0], globe: [298, 402, 0],
    'art-1': [105, 626, 0], 'art-2': [305, 652, 0], 'art-3': [105, 772, 0],
    'note-1': [95, 935, 0], 'note-2': [290, 862, 0], 'note-3': [290, 965, 0],
  },
  labels: { music: [105, 28], video: [110, 276], travels: [298, 276], art: [105, 550], writing: [290, 792] },
};

const Pin = () => <span className="mb-pin" />;

function Thing({ item }) {
  if (item.type === 'music') {
    return (
      <>
        <span className="mb-ticket"><span><b>{item.title}</b><i>{item.by}</i></span><Wave /></span>
        <Pin />
      </>
    );
  }
  if (item.type === 'video') return <><span className="mb-film"><Still item={item} /></span><Pin /></>;
  if (item.type === 'art') return <span className="mb-print" style={{ '--ratio': item.ratio }}><item.Art /></span>;
  if (item.type === 'travels') {
    return (
      <>
        <span className="mb-map">
          <TourGlobe aspect="1" zoomIn={1} frame={false} interactive={false} showCaption={false} showControls={false} />
          <span><b>{item.title}</b><i>{item.by}</i></span>
        </span>
        <Pin />
      </>
    );
  }
  return <><span className={`mb-paper mb-${item.id}`}><Words item={item} /></span><Pin /></>;
}

export default function Board() {
  const phone = useMedia('(max-width: 760px)');
  const plan = phone ? PHONE : WIDE;
  const board = useRef(null);
  const [u, setU] = useState(0); // Pixels per board unit; nothing is drawn until it is measured.
  const [sorted, setSorted] = useState(false);
  const [moved, setMoved] = useState({});
  const [top, setTop] = useState([]);
  const [held, setHeld] = useState(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const [open, viewer] = useViewer();

  useLayoutEffect(() => {
    setU(board.current.clientWidth / plan.w);
    const ro = new ResizeObserver(([e]) => setU(e.contentRect.width / plan.w));
    ro.observe(board.current);
    return () => ro.disconnect();
  }, [plan]);
  useEffect(() => setMoved({}), [plan]);

  const at = (id) => (sorted ? plan.sorted[id] : moved[id] || plan.loose[id]);
  const down = (e, id) => {
    if (e.button) return;
    dragged.current = false;
    if (sorted) return;
    e.currentTarget.setPointerCapture(e.pointerId); // From the start, so a fast flick isn't lost.
    const [x, y, r] = at(id);
    drag.current = { id, x, y, r, px: e.clientX, py: e.clientY };
    setTop((t) => [...t.filter((k) => k !== id), id]);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.px; const dy = e.clientY - d.py;
    if (!dragged.current && Math.hypot(dx, dy) < 6) return;
    if (!dragged.current) { dragged.current = true; setHeld(d.id); }
    const keep = (v, max) => Math.max(20, Math.min(max - 20, v));
    setMoved((m) => ({ ...m, [d.id]: [keep(d.x + dx / u, plan.w), keep(d.y + dy / u, plan.h), d.r] }));
  };
  const up = () => { drag.current = null; setHeld(null); };

  return (
    <Shell title="Misc" className="mb">
      <main id="content" className="mb-main" tabIndex={-1}>
        <div className="mb-bar">
          <h1>Misc</h1>
          <button type="button" className="word" aria-pressed={sorted} onClick={() => setSorted(!sorted)}>{sorted ? 'spread out' : 'sort by type'}</button>
          {!sorted && Object.keys(moved).length > 0 && <button type="button" className="word" onClick={() => setMoved({})}>put back</button>}
        </div>
        <div className="mb-board" ref={board} data-sorted={sorted || undefined} style={{ aspectRatio: `${plan.w} / ${plan.h}` }}>
          {u > 0 && TYPES.map((t) => <span key={t.id} className="mb-label" aria-hidden={!sorted} style={{ left: plan.labels[t.id][0] * u, top: plan.labels[t.id][1] * u }}>{t.label}</span>)}
          {u > 0 && ITEMS.map((item) => {
            const [x, y, r] = at(item.id);
            return (
              <button
                key={item.id} type="button" className="mb-thing" data-type={item.type} data-held={held === item.id || undefined}
                aria-label={`${item.title}, ${item.by}. Open.`}
                style={{ transform: `translate(${x * u}px, ${y * u}px) translate(-50%, -50%) rotate(${r}deg) scale(${u * plan.size})`, zIndex: 1 + top.indexOf(item.id) + 1 }}
                onPointerDown={(e) => down(e, item.id)} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
                onClick={() => { if (!dragged.current) open(item); dragged.current = false; }}
              >
                <span className="mb-hang"><Thing item={item} /></span>
              </button>
            );
          })}
        </div>
      </main>
      {viewer}
    </Shell>
  );
}
