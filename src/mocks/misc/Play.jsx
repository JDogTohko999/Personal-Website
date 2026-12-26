import React from 'react';
import { pieces } from '../../data/things.jsx';
import Shell from './Shell.jsx';

/* Ways to mark a YouTube video on /things, in place of the big play button. Jason chose 3 (26 Dec 2026). Rows are options, on the real videos. */
const videos = pieces.filter((p) => p.youtube);
const Logo = () => (
  <svg viewBox="0 0 28 20" aria-hidden="true"><rect className="mp-red" width="28" height="20" rx="5" /><path className="mp-tri" d="M11 5.6v8.8l7.6-4.4z" /></svg>
);

const LOOKS = [
  ['now', 'Now', () => <span className="mp-now" />],
  ['small', '1. Small play mark', () => <span className="mp-corner mp-small" />],
  ['logo', '2. YouTube logo', () => <span className="mp-corner mp-logo"><Logo /></span>],
  ['quiet', '3. YouTube logo, no red', () => <span className="mp-corner mp-logo mp-quiet"><Logo /></span>],
  ['label', '4. Logo and name', () => <span className="mp-corner mp-label"><Logo />YouTube</span>],
  ['strip', '5. Line under the video', () => null],
];

export default function Play() {
  return (
    <Shell title="Video marks" className="mp">
      <div className="sheet sheet-wide">
        <main id="content" tabIndex={-1}>
          <h1 className="page-title">Video marks</h1>
          {LOOKS.map(([id, name, Mark]) => (
            <section key={id} className="mp-row">
              <h2>{name}</h2>
              {videos.map((v) => (
                <div key={v.id}>
                  <div className="things-picture" style={{ aspectRatio: 16 / 9 }}>
                    <img src={`https://i.ytimg.com/vi/${v.youtube}/maxresdefault.jpg`} alt={v.title} />
                    <Mark />
                  </div>
                  {id === 'strip' && <div className="things-card mp-strip"><span className="things-title">{v.title}</span><span className="mp-watch"><Logo />watch</span></div>}
                </div>
              ))}
            </section>
          ))}
        </main>
      </div>
    </Shell>
  );
}
