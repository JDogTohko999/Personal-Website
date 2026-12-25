import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TourGlobe from '../../components/TourGlobe.jsx';
import { ITEMS, Still, Wave, Words } from './items.jsx';
import Shell from './Shell.jsx';

/* Mock 1. Evie Hu's miscellany page (eviehu612.github.io/#miscellany) in this site's look: friends'
   sites as a row of tags, then one masonry of bordered cards, each type of media its own kind of card. */
const Credit = ({ item }) => <><span className="mg-title">{item.title}</span><span className="mg-by">{item.by}</span></>;

function Clip({ item }) {
  const video = useRef(null);
  const [on, setOn] = useState(false);
  return (
    <figure className="mg-card mg-pad" data-type="video">
      <div className="mg-thumb">
        {on ? <video ref={video} src={item.src} controls autoPlay muted playsInline /> : (
          <button type="button" onClick={() => item.src && setOn(true)} aria-label={`Play ${item.title}`}>
            <Still item={item} /><span className="mg-play" aria-hidden="true" />
          </button>
        )}
      </div>
      <figcaption><Credit item={item} /></figcaption>
    </figure>
  );
}

function Card({ item }) {
  if (item.type === 'music') {
    return (
      <a className="mg-card mg-song" data-type="music" href="#song" onClick={(e) => e.preventDefault()}>
        <span className="mg-arrow" aria-hidden="true">↗</span><Wave /><Credit item={item} />
      </a>
    );
  }
  if (item.type === 'video') return <Clip item={item} />;
  if (item.type === 'writing') {
    return <article className="mg-card mg-text" data-type="writing"><h3>{item.title}</h3><Words item={item} /><span className="mg-by">{item.by}</span></article>;
  }
  if (item.type === 'travels') {
    return (
      <figure className="mg-card mg-pad" data-type="travels">
        <TourGlobe aspect="1" frame={false} showCaption={false} showControls={false} />
        <figcaption><Link className="mg-title" to="/travels">{item.title}</Link><span className="mg-by">{item.by}</span></figcaption>
      </figure>
    );
  }
  return (
    <figure className="mg-card mg-pad" data-type="art">
      <div style={{ aspectRatio: item.ratio }}><item.Art /></div>
      <figcaption><Credit item={item} /></figcaption>
    </figure>
  );
}

export default function Gallery() {
  return (
    <Shell title="Misc">
      <div className="sheet mg-sheet">
        <main id="content" tabIndex={-1}>
          <h1 className="page-title">Misc</h1>
          <h2 className="mg-heading">Websites of cool people I know</h2>
          <ul className="mg-people">
            {Array.from({ length: 14 }, (_, n) => <li key={n}><a href="#friend" onClick={(e) => e.preventDefault()}>{n % 3 === 1 ? 'Friend’s name' : n % 3 ? 'Name' : 'Friend'}</a></li>)}
          </ul>
          <h2 className="mg-heading">Music, videos, art, and other content</h2>
          <div className="mg-wall">{ITEMS.map((i) => <Card key={i.id} item={i} />)}</div>
        </main>
      </div>
    </Shell>
  );
}
