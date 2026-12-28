import React, { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import FlatMap, { LOOKS } from '../components/FlatMap.jsx';
import MapKey from '../components/MapKey.jsx';
import Photos from '../components/Photos.jsx';
import PlaceName from '../components/PlaceName.jsx';
import { cities } from '../data/places.js';
import { placesByCountry } from '../lib/geo.js';
import useTitle from '../lib/useTitle.js';
import { linked } from '../lib/words.jsx';

/*
  The flat world map, kept as a backup at /places/flat (dev server only): the map, the picked place with what Jason wrote and
  its photos, then every place by country. Picking sets ?place=<id>.

  It has three looks (?map=hue|dots|pins). Jason chose the wall of covers (PlacesWall.jsx) for the site. To switch
  back, point the /places route in App.jsx here.
*/
const LOOK = 'hue';

export default function Places() {
  useTitle('Places');
  const [params, setParams] = useSearchParams();
  const figure = useRef(null);
  const selected = cities.find((c) => c.id === Number(params.get('place'))) || null;
  const asked = import.meta.env.DEV && params.get('map');
  const look = LOOKS.includes(asked) ? asked : LOOK;

  const set = (key, value) => setParams((had) => {
    const next = new URLSearchParams(had);
    if (value == null) next.delete(key);
    else next.set(key, String(value));
    return next;
  }, { replace: true, preventScrollReset: true });
  const pick = (place) => {
    set('place', place?.id);
    if (place) {
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      figure.current?.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>Places</h1>
      {import.meta.env.DEV && (
        <p className="map-controls map-trying">
          <span>only on your Mac:</span>
          {LOOKS.map((l) => <button key={l} type="button" className="word" aria-pressed={l === look} onClick={() => set('map', l)}>{l}</button>)}
          <Link to="/places">wall</Link>
          <Link to={selected ? `/places/edit?place=${selected.id}` : '/places/edit'}>add info and photos</Link>
        </p>
      )}
      <MapKey look={look} />

      <figure ref={figure} style={{ margin: 0 }}>
        <FlatMap look={look} selectedId={selected?.id ?? null} onPick={pick} />
        <figcaption aria-live="polite">
          {selected && (
            <div className="map-shown">
              <PlaceName place={selected} />
              {selected.description.split(/\n+/).filter(Boolean).map((p, i) => <p key={i} className="map-text">{linked(p)}</p>)}
              {selected.images.length > 0 && <Photos key={selected.id} images={selected.images} alt={selected.name} />}
            </div>
          )}
        </figcaption>
      </figure>

      <div className="countries">
        {placesByCountry.map((country) => (
          <section key={country.iso3}>
            <h3>{country.name}</h3>
            <ul className="plain">
              {country.places.map((p) => (
                <li key={p.id}>
                  <button type="button" className="place-word" aria-pressed={selected === p} onClick={() => pick(selected === p ? null : p)}>{p.name}</button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
