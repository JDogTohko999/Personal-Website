import React from 'react';
import { pieces } from '../../data/things.jsx';
import Shell from './Shell.jsx';

/* Quiet ways to tell albums from songs on /things, on the real cards. Nothing here plays. Jason chose 2 and 5 together (26 Dec 2026). */
const get = (id) => pieces.find((p) => p.id === id);
const YEARS = { 'crying-laughing': 1972, 'fleeting-moments': 2020, madvillainy: 2004, 'mm-food': 2004, doomsday: 1999 };
const Bars = () => <span className="things-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>;

const LOOKS = [
  ['now', 'Now'],
  ['word', '1. The word “album”'],
  ['year', '2. Albums get their year'],
  ['clip', '3. Albums name the song that plays'],
  ['quotes', '4. Song titles upright, in quotes'],
  ['record', '5. Record showing behind the cover'],
  ['stack', '6. Second sleeve behind the cover'],
];
const by = (p, look, album) => {
  if (!album) return p.by;
  if (look === 'word') return <>{p.by} · album</>;
  if (look === 'year') return <>{p.by}, {YEARS[p.id]}</>;
  return p.by;
};
const Cover = ({ p, look, album }) => (
  <span className={`ma-cover${album ? ` ma-${look}` : ''}`}><img src={p.image} alt="" /></span>
);

function Card({ id, look }) {
  const p = get(id);
  const album = id in YEARS;
  return (
    <div className="things-card things-song">
      <Cover p={p} look={look} album={album} />
      <span className="things-words">
        <span className={`things-title${look === 'quotes' && !album ? ' ma-upright' : ''}`}>{look === 'quotes' && !album ? `“${p.title}”` : p.title}</span>
        <span className="things-by">{by(p, look, album)}</span>
        <span className="things-listen"><span>{look === 'clip' && album ? p.clip : 'listen'}</span><Bars /></span>
      </span>
    </div>
  );
}
const Row = ({ look }) => (
  <div className="things-card things-albums">
    {get('doom').albums.map((a) => (
      <div key={a.id}>
        <Cover p={a} look={look} album />
        <span className="things-title">{a.title}</span>
        <span className="things-by">{by(a, look, true)}</span>
      </div>
    ))}
  </div>
);

export default function Albums() {
  return (
    <Shell title="Albums and songs" className="ma">
      <div className="sheet sheet-wide">
        <main id="content" tabIndex={-1}>
          <h1 className="page-title">Albums and songs</h1>
          <div className="ma-row ma-head"><span>album</span><span>song</span><span>song</span><span>three albums</span></div>
          {LOOKS.map(([look, name]) => (
            <section key={look} className="ma-row">
              <h2>{name}</h2>
              <Card id="crying-laughing" look={look} />
              <Card id="hello" look={look} />
              <Card id="lilac-wine" look={look} />
              <Row look={look} />
            </section>
          ))}
        </main>
      </div>
    </Shell>
  );
}
