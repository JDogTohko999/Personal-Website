import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TourGlobe from '../../components/TourGlobe.jsx';
import { ITEMS, Still, Wave, Words } from './items.jsx';
import Shell, { useViewer } from './Shell.jsx';

/* The gallery again, with what Christine Corry's scrapbook does (christinecorry.com/scrapbook) added to
   Evie's: four tight columns, pictures with no frame or caption until you point at them, small text
   cards for songs and writing, and a shuffle. Evie's friends' tags and per-type cards stay. */
const mix = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

function Piece({ item, open }) {
  if (item.type === 'music') {
    return (
      <a className="mg-card mh-song" href="#song" onClick={(e) => e.preventDefault()}>
        <span className="mg-title">{item.title}</span><span className="mg-by">{item.by}</span>
        <span className="mh-listen"><span><i aria-hidden="true" />listen</span><Wave /></span>
      </a>
    );
  }
  if (item.type === 'writing') {
    return <article className="mg-card mh-text"><h3 className="mg-title">{item.title}</h3><span className="mg-by">{item.by}</span><Words item={item} /></article>;
  }
  if (item.type === 'travels') {
    return (
      <figure className="mh-globe">
        <TourGlobe aspect="1" zoomIn={1} frame={false} showCaption={false} showControls={false} />
        <figcaption><Link className="mg-title" to="/travels">{item.title}</Link><span className="mg-by">{item.by}</span></figcaption>
      </figure>
    );
  }
  const video = item.type === 'video';
  return (
    <button type="button" className="mh-picture" style={{ aspectRatio: video ? 16 / 9 : item.ratio }} aria-label={`${video ? 'Play' : 'Open'} ${item.title}, ${item.by}`} onClick={() => open(item)}>
      <Still item={item} />
      {video && <span className="mg-play" aria-hidden="true" />}
      <span className="mh-cap" aria-hidden="true"><em>{item.title}</em> {item.by}</span>
    </button>
  );
}

export default function Gallery2() {
  const [items, setItems] = useState(ITEMS);
  const wall = useRef(null);
  const before = useRef(null);
  const [open, viewer] = useViewer();

  const shuffle = () => {
    before.current = new Map([...wall.current.children].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
    setItems(mix);
  };
  // Each piece slides from where it was to where it landed.
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const el of wall.current.children) {
      const a = was.get(el.dataset.id); const b = el.getBoundingClientRect();
      el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' });
    }
  }, [items]);

  return (
    <Shell title="Misc">
      <div className="sheet mg-sheet">
        <main id="content" tabIndex={-1}>
          <div className="mh-top"><h1 className="page-title">Misc</h1><button type="button" className="word" onClick={shuffle}>shuffle</button></div>
          <div className="mh-wall" ref={wall}>
            {items.map((i) => <div key={i.id} data-id={i.id} data-type={i.type}><Piece item={i} open={open} /></div>)}
          </div>
          <h2 className="mg-heading">Websites of cool people I know</h2>
          <ul className="mg-people">
            {Array.from({ length: 14 }, (_, n) => <li key={n}><a href="#friend" onClick={(e) => e.preventDefault()}>{n % 3 === 1 ? 'Friend’s name' : n % 3 ? 'Name' : 'Friend'}</a></li>)}
          </ul>
        </main>
      </div>
      {viewer}
    </Shell>
  );
}
