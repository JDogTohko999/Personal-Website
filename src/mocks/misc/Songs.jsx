import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { pieces as all } from '../../data/things.jsx';
import { Piece } from '../../pages/Things.jsx';
import Shell from './Shell.jsx';

/* Ways a song could look on /things. ?look=<id> puts one on the real wall; with none, all are side by side.
   Covers and artist photos are from Spotify, kept in ./songs, which is never part of a build. */
const pieces = all.filter((p) => p.type !== 'music' || p.href); // the first eight songs; later ones have no pictures here
const files = import.meta.glob('./songs/*.jpg', { eager: true, query: '?url', import: 'default' });
const pic = (id, kind) => files[`./songs/${id}-${kind}.jpg`];

const Listen = () => (
  <span className="things-listen"><span>listen</span><span className="things-bars" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span></span>
);
const Card = ({ item, className, children }) => (
  <a className={`things-card ${className}`} href={item.href} target="_blank" rel="noopener noreferrer">{children}</a>
);
const Embed = ({ item, height }) => (
  <iframe
    className="ms-embed" title={`${item.title}, ${item.by}`} height={height} loading="lazy"
    src={item.href.replace('.com/track', '.com/embed/track')}
    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
  />
);
const Large = ({ item, kind }) => (
  <Card item={item} className="ms-large">
    <img src={pic(item.id, kind)} alt="" loading="lazy" />
    <span className="ms-words"><span className="things-title">{item.title}</span><span className="things-by">{item.by}</span><Listen /></span>
  </Card>
);
const Small = ({ item }) => (
  <Card item={item} className="ms-small">
    <img src={pic(item.id, 'cover')} alt="" loading="lazy" />
    <span className="ms-words"><span className="things-title">{item.title}</span><span className="things-by">{item.by}</span></span>
  </Card>
);

const LOOKS = [
  ['embed', 'Spotify player', (i) => <Embed item={i} height={152} />],
  ['embed-small', 'Spotify player, small', (i) => <Embed item={i} height={80} />],
  ['cover', 'album cover, large', (i) => <Large item={i} kind="cover" />],
  ['cover-small', 'album cover, small', (i) => <Small item={i} />],
  ['artist', 'artist photo', (i) => <Large item={i} kind="artist" />],
];

export default function Songs() {
  const [params] = useSearchParams();
  const look = LOOKS.find(([id]) => id === params.get('look'));
  const songs = pieces.filter((p) => p.type === 'music');
  return (
    <Shell title="Song cards" className="ms">
      <div className="sheet sheet-wide">
        <main id="content" tabIndex={-1}>
          <h1 className="page-title">Song cards</h1>
          <nav className="ms-looks" aria-label="Looks">
            <Link to="?" replace aria-current={look ? undefined : 'true'}>side by side</Link>
            {LOOKS.map(([id, name]) => <Link key={id} to={`?look=${id}`} replace aria-current={look?.[0] === id ? 'true' : undefined}>{name}</Link>)}
          </nav>
          {look ? (
            <div className="things-wall" key={look[0]}>
              {pieces.map((p) => <div key={p.id} data-id={p.id}>{p.type === 'music' ? look[2](p) : <Piece item={p} onOpen={() => {}} />}</div>)}
            </div>
          ) : (
            <div className="ms-side">
              {LOOKS.map(([id, name, draw]) => (
                <section key={id}>
                  <h2><Link to={`?look=${id}`} replace>{name}</Link></h2>
                  {songs.slice(0, 3).map((s) => <div key={s.id}>{draw(s)}</div>)}
                </section>
              ))}
            </div>
          )}
        </main>
      </div>
    </Shell>
  );
}
