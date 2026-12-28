import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Lightbox from '../components/Lightbox.jsx';
import { pieces } from '../data/things.jsx';
import shuffleWall from '../lib/shuffleWall.js';
import useTitle from '../lib/useTitle.js';

/*
  /things: one wall of songs, videos, art and short writing. Pictures have no frame, and their caption
  shows when pointed at; songs and writing are small cards. "shuffle" deals them out again. Layout
  after Christine Corry's scrapbook (christinecorry.com/scrapbook).
*/
// A piece's picture; a video shows an early frame.
function Picture({ item }) {
  if (item.youtube) return <img src={`https://i.ytimg.com/vi/${item.youtube}/maxresdefault.jpg`} alt="" loading="lazy" />;
  if (item.type === 'video') return <video src={`${item.src}#t=1.5`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" />;
  return <img src={item.src} alt="" loading="lazy" />;
}

const Bars = () => <span className="things-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>;

const label = ({ title, by }) => [title, by].filter(Boolean).join(', ');

export function Piece({ item, onOpen, onPlay, song }) {
  const { type, title, by } = item;
  // Albums side by side: only their covers. The whole card is a link.
  if (item.albums) {
    return (
      <a className="things-card things-albums" href={item.link} target="_blank" rel="noopener noreferrer" aria-label={`${item.albums.map(label).join('; ')}: playlist on Spotify`}>
        {item.albums.map((a) => <span key={a.id} className="things-cover"><img src={a.image} alt="" loading="lazy" /></span>)}
      </a>
    );
  }
  // Several songs on one card: one cover, and a play button for each.
  if (item.tracks) {
    return (
      <div className="things-card things-song things-double">
        <img src={item.image} alt="" loading="lazy" />
        <div className="things-words">
          {title && <><span className="things-title">{title}</span><span className="things-by">{by}</span></>}
          {item.tracks.map((t) => (
            <button key={t.id} type="button" className="things-track" aria-pressed={song === t.id} aria-label={`Play a clip of ${label({ title: [title, t.title].filter(Boolean).join(' '), by })}`} onClick={() => onPlay(t)}>
              <span className="things-title">{t.title}</span><Bars />
            </button>
          ))}
          {!title && <span className="things-by">{by}</span>}
        </div>
        {item.note && <span className="things-note">{item.note}</span>}
      </div>
    );
  }
  if (type === 'music') {
    const playing = song === item.id;
    return (
      <button type="button" className="things-card things-song" aria-pressed={playing} aria-label={`Play a clip of ${item.clip ? `${item.clip}, from ` : ''}${label(item)}${item.note ? `. Note: ${item.note}` : ''}`} onClick={() => onPlay(item)}>
        {/* An album has its year, and its record showing behind the cover. */}
        {item.year ? <span className="things-cover"><img src={item.image} alt="" loading="lazy" /></span> : <img src={item.image} alt="" loading="lazy" />}
        <span className="things-words">
          <span className="things-title">{title}</span>
          <span className="things-by">{by}{item.year && `, ${item.year}`}</span>
          <span className="things-listen"><span>{playing ? (item.clip || 'playing') : 'listen'}</span><Bars /></span>
        </span>
        {item.note && <span className="things-note">{item.note}</span>}
      </button>
    );
  }
  // A Substack piece: its own picture, then the words. The whole card is a link.
  if (type === 'writing' && item.image) {
    return (
      <a className="things-card things-essay" href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`Read ${label(item)}, on Substack`}>
        <img src={item.image} alt="" loading="lazy" style={{ aspectRatio: item.ratio }} />
        <span className="things-essay-words">
          <span className="things-title">{title}</span>
          <span className="things-by">{by}</span>
          <span className="things-read"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1.46 0h21.08v2.84H1.46zM1.46 5.41h21.08v2.83H1.46zM1.46 10.81V24L12 18.11 22.54 24V10.81z" /></svg>read</span>
        </span>
      </a>
    );
  }
  if (type === 'writing') {
    return (
      <article className="things-card">
        <h2 className="things-title">{item.href ? <a href={item.href} target="_blank" rel="noopener noreferrer">{title}</a> : title}</h2>
        <span className="things-by">{by}</span>
        {item.lines
          ? <p className="things-text">{item.lines.map((l, i) => <React.Fragment key={i}>{l}<br /></React.Fragment>)}</p>
          : <div className="things-text">{item.text.map((p) => <p key={p}>{p}</p>)}</div>}
      </article>
    );
  }
  const picture = (
    <button type="button" className="things-picture" style={{ aspectRatio: item.ratio || 16 / 9 }} aria-label={`${type === 'video' ? 'Play' : 'Open'} ${label(item) || item.alt}`} onClick={() => onOpen(item)}>
      <Picture item={item} />
      {type === 'video' && <svg className="things-play" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" /><path d="M11 5.6v8.8l7.6-4.4z" /></svg>}
      {label(item) && <span className="things-cap" aria-hidden="true"><em>{title}</em> {by}</span>}
    </button>
  );
  if (!item.list) return picture;
  return (
    <>
      {picture}
      <div className="things-card things-series">
        <a className="things-title" href={`https://www.youtube.com/playlist?list=${item.list.id}`} target="_blank" rel="noopener noreferrer">{title}</a>
        <p>{item.list.note}</p>
        <p>
          {item.list.picksNote}{' '}
          {/* Plays here; opened in a new tab, it goes to YouTube. */}
          {item.list.picks.map((p) => (
            <a key={p.youtube} href={`https://www.youtube.com/watch?v=${p.youtube}&list=${item.list.id}`} aria-label={`Play ${title} ${p.title}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onOpen({ ...item, title: `${title} ${p.title}`, youtube: p.youtube }); }}>{p.title}</a>
          ))}
        </p>
      </div>
    </>
  );
}

// One player for the whole page, so a new song stops the last one.
function useSong() {
  const [song, setSong] = useState(null);
  const player = useRef(null);
  useEffect(() => () => player.current?.pause(), []);
  const play = (item) => {
    if (!player.current) {
      player.current = new Audio();
      player.current.volume = 0.6;
      player.current.onended = () => setSong(null);
    }
    const a = player.current;
    a.pause();
    if (!item || item.id === song) { setSong(null); return; }
    a.src = item.preview;
    setSong(item.id);
    // A clip that will not load goes back to "listen"; a song started since is left alone.
    a.play().catch((e) => { if (e.name !== 'AbortError') setSong((s) => (s === item.id ? null : s)); });
  };
  return [song, play];
}

export default function Things() {
  useTitle('Things');
  const [song, play] = useSong();
  const [items, setItems] = useState(pieces);
  const [open, setOpen] = useState(null);
  const wall = useRef(null);
  const before = useRef(null);

  const shuffle = () => {
    before.current = new Map([...wall.current.children].map((el) => [el.dataset.id, el.getBoundingClientRect()]));
    const columns = Number(getComputedStyle(wall.current).columnCount) || 1;
    const next = shuffleWall(items, (p) => before.current.get(p.id).height, columns);
    setItems(next);
  };
  // After a shuffle each piece slides from where it was to where it landed.
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const el of wall.current.children) {
      const a = was.get(el.dataset.id);
      const b = el.getBoundingClientRect();
      if (a) el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(0.3, 0.9, 0.3, 1)' });
    }
  }, [items]);

  const name = open && label(open);
  return (
    <>
      <div className="things-top">
        <h1 className="page-title">Things</h1>
        {items.length > 1 && <button type="button" className="word" onClick={shuffle}>shuffle</button>}
      </div>
      <p className="things-sub">A collection/scrapbook of things I enjoy</p>
      <div className="things-wall" ref={wall}>
        {items.map((i) => <div key={i.id} data-id={i.id}><Piece item={i} onOpen={(p) => { if (p.type === 'video') play(null); setOpen(p); }} onPlay={play} song={song} /></div>)}
      </div>
      {open && (
        <Lightbox images={[open.src]} index={0} alt={name} caption={name} alts={open.alt ? [open.alt] : undefined} onClose={() => setOpen(null)}>
          {open.type === 'video' && open.src && <video src={open.src} controls autoPlay playsInline aria-label={name || open.alt} />}
          {open.youtube && (
            <iframe
              className="lightbox-youtube" src={`https://www.youtube-nocookie.com/embed/${open.youtube}?autoplay=1${open.list ? `&list=${open.list.id}` : ''}`} title={name}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
              style={{ '--ratio': 16 / 9 }} // the player's own shape; ratio only crops the picture on the wall
            />
          )}
        </Lightbox>
      )}
    </>
  );
}
