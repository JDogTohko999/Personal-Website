import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { thumb } from '../components/webImage.js';
import { countryName } from '../lib/geo.js';
import useTitle from '../lib/useTitle.js';

/*
  /places/edit, on the dev server only: Jason picks a place, writes about it and drops photos in.
  Text saves by itself a moment after typing stops; photos save as they land (server/places.js).
*/
async function ask(path, options) {
  const res = await fetch(`/api/places${path}`, options);
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || 'That didn’t save. Is the site still running on this computer?');
  return body;
}
const count = (n) => (n === 1 ? '1 photo' : `${n} photos`);

function Editor({ place, onChange }) {
  const [text, setText] = useState(place.description);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [left, setLeft] = useState(0);
  const [over, setOver] = useState(false);
  const saved = useRef(place.description);
  const latest = useRef(text);
  latest.current = text;

  const patch = useCallback(async (change, keepalive) => {
    try {
      onChange(await ask(`/${place.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change), keepalive }));
      setNote('Saved');
      setError('');
      return true;
    } catch (e) { setNote(''); setError(e.message); return false; }
  }, [place.id, onChange]);

  const saveText = useCallback(async (keepalive) => {
    const value = latest.current;
    if (value === saved.current) return;
    const had = saved.current;
    saved.current = value;
    if (!await patch({ description: value }, keepalive)) saved.current = had;
  }, [patch]);
  useEffect(() => {
    if (text === saved.current) return undefined;
    setNote('Saving…');
    const t = setTimeout(saveText, 700);
    return () => clearTimeout(t);
  }, [text, saveText]);
  // Leaving the place or the page before the pause is up still saves.
  useEffect(() => {
    const leave = () => { saveText(true); };
    window.addEventListener('pagehide', leave);
    return () => { window.removeEventListener('pagehide', leave); leave(); };
  }, [saveText]);

  const add = async (files) => {
    const list = [...files];
    if (!list.length) return;
    const failed = [];
    setError('');
    for (let i = 0; i < list.length; i += 1) {
      setLeft(list.length - i);
      try {
        onChange(await ask(`/${place.id}/photos`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: list[i] }));
        setNote('Saved');
      } catch (e) { failed.push(`${list[i].name}: ${e.message}`); }
    }
    setLeft(0);
    if (failed.length) setError(failed.join(' '));
  };
  const { images } = place;
  const shift = (n, by) => {
    const next = [...images];
    [next[n], next[n + by]] = [next[n + by], next[n]];
    patch({ images: next });
  };

  return (
    <section
      className="pe-main"
      data-over={over || undefined}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }}
      onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
    >
      <div className="pe-head">
        <h2>{place.name}</h2>
        <Link to={`/places?place=${place.id}`}>see it on the map</Link>
        <span className="pe-note" role="status">{note}</span>
      </div>
      {error && <p className="pe-error" role="alert">{error}</p>}
      <label htmlFor="pe-text">What to say about it</label>
      <textarea id="pe-text" rows="6" value={text} onChange={(e) => setText(e.target.value)} onBlur={() => saveText()} />
      <h3>Photos</h3>
      <label className="pe-drop">
        <input type="file" accept="image/*,.heic,.heif" multiple disabled={left > 0} onChange={(e) => { add(e.target.files).finally(() => {}); e.target.value = ''; }} />
        <span>{left ? `Adding ${count(left)}…` : 'Drop photos here, or click to choose them'}</span>
      </label>
      {images.length > 0 && (
        <ol className="pe-photos">
          {images.map((src, n) => (
            <li key={src}>
              <img src={thumb(src)} alt={`${place.name}, photo ${n + 1}`} />
              <span>
                <button type="button" className="word" disabled={n === 0 || left > 0} onClick={() => shift(n, -1)} aria-label={`Move photo ${n + 1} earlier`}>earlier</button>
                <button type="button" className="word" disabled={n === images.length - 1 || left > 0} onClick={() => shift(n, 1)} aria-label={`Move photo ${n + 1} later`}>later</button>
                <button type="button" className="word" disabled={left > 0} onClick={() => patch({ images: images.filter((s) => s !== src) })} aria-label={`Remove photo ${n + 1}`}>remove</button>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function PlacesEdit() {
  useTitle('Edit places');
  const [params, setParams] = useSearchParams();
  const [places, setPlaces] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { ask('').then(setPlaces).catch((e) => setError(e.message)); }, []);
  const change = useCallback((next) => setPlaces((had) => had.map((p) => (p.id === next.id ? next : p))), []);

  if (!places) return <div className="pe"><p role="status">{error || 'Loading…'}</p></div>;
  const place = places.find((p) => p.id === Number(params.get('place'))) || places[0];
  const countries = [...new Set(places.map((p) => p.countryCode[0]))];
  return (
    <div className="pe">
      <header>
        <h1>Edit places</h1>
        <p>Changes save to the site on this computer. Visitors see them after the next push.</p>
      </header>
      <div className="pe-body">
        <nav aria-label="Places">
          {countries.map((iso) => (
            <section key={iso}>
              <h3>{countryName(iso)}</h3>
              <ul>
                {places.filter((p) => p.countryCode[0] === iso).map((p) => (
                  <li key={p.id}>
                    <button type="button" aria-current={p === place || undefined} onClick={() => setParams({ place: String(p.id) }, { replace: true })}>
                      <span>{p.name}</span>
                      <small>{p.images.length ? count(p.images.length) : 'no photos'}</small>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <Editor key={place.id} place={place} onChange={change} />
      </div>
    </div>
  );
}
