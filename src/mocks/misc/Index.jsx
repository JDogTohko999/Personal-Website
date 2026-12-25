import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import TourGlobe from '../../components/TourGlobe.jsx';
import { cities } from '../../data/places.js';
import { Still, TYPES, Wave, Words, byId, ofType } from './items.jsx';
import Shell, { useMedia } from './Shell.jsx';

/* Mock 2. The sheet stays the size it is on every other page. Misc is a list, a section per type,
   and whichever line you point at is shown large in the empty sky on the right. */
function Preview({ item }) {
  return (
    <div className="mi-preview" data-type={item.type} key={item.id}>
      {item.type === 'music' && <Wave />}
      {item.type === 'video' && (item.src
        ? <video src={item.src} autoPlay muted loop playsInline aria-label={item.title} />
        : <div className="mm-screen"><item.Art /></div>)}
      {item.type === 'art' && <div className="mi-art" style={{ '--ratio': item.ratio }}><item.Art /></div>}
      {item.type === 'writing' && <Words item={item} />}
      {item.type === 'travels' && <div className="mi-globe"><TourGlobe aspect="1" frame={false} showCaption={false} showControls={false} /></div>}
      {(item.type === 'music') && <p className="mi-cap"><em>{item.title}</em> {item.by}</p>}
    </div>
  );
}

const first = (item) => (item.lines ? item.lines[0] : item.text[0]);

function Line({ item, on, show, inline }) {
  const travels = item.type === 'travels';
  return (
    <li data-on={on || undefined}>
      <button
        type="button" className="mi-line" aria-expanded={inline ? on : undefined} aria-pressed={inline ? undefined : on}
        onPointerEnter={(e) => { if (!inline && e.pointerType === 'mouse') show(item.id); }}
        onFocus={() => { if (!inline) show(item.id); }}
        onClick={() => show(inline && on ? null : item.id)}
      >
        {(item.type === 'art' || item.type === 'video') && <span className="mi-thumb"><Still item={item} /></span>}
        <span className="mi-what">
          {item.type === 'writing' ? <span className="mi-first">{first(item)}</span> : <span className="mi-name">{travels ? 'The globe' : item.title}</span>}
          <span className="mi-by">{travels ? cities.slice(0, 5).map((c) => c.name.split(',')[0]).join(', ') + '…' : item.by}</span>
        </span>
      </button>
      {travels && <Link className="mi-go" to="/travels">open places</Link>}
      {inline && on && <Preview item={item} />}
    </li>
  );
}

export default function Index() {
  const wide = useMedia('(min-width: 1100px)');
  const [on, setOn] = useState(wide ? 'art-1' : null);
  return (
    <Shell title="Misc" className="mi">
      <div className="sheet">
        <main id="content" className="column" tabIndex={-1}>
          <h1 className="page-title">Misc</h1>
          {TYPES.map((t) => (
            <section key={t.id} className="mi-group" data-type={t.id}>
              <h2>{t.label}</h2>
              <ul className="plain">
                {ofType(t.id).map((i) => <Line key={i.id} item={i} on={on === i.id} show={setOn} inline={!wide} />)}
              </ul>
            </section>
          ))}
        </main>
      </div>
      {wide && on && <aside className="mi-sky" aria-live="polite"><Preview item={byId[on]} /></aside>}
    </Shell>
  );
}
