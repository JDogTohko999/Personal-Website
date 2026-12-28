import React, { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import TourGlobe from '../components/TourGlobe.jsx';
import MapKey from '../components/MapKey.jsx';
import Photos from '../components/Photos.jsx';
import PlaceName from '../components/PlaceName.jsx';
import { cities } from '../data/places.js';
import { placesByCountry } from '../lib/geo.js';
import useTitle from '../lib/useTitle.js';
import { linked } from '../lib/words.jsx';

/*
  The Places page before the wall of covers (PlacesWall.jsx), kept as a backup at /places/globe (dev server
  only). To switch back, point the /places route in App.jsx here. A globe to turn by hand; under it, the picked place with what
  Jason wrote and its photos; then every place, grouped by country. Picking a word or a dot sets
  ?place=<id> and turns the globe there. Nothing moves on its own: Jason dropped the tour (Dec 2026).
  ?motion=reduce forces the reduced-motion path. The flat map is kept in Places.jsx (/places/flat, dev).
*/
const finePointer = () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;
const stillMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function MapPage() {
  useTitle('Places');
  const [params, setParams] = useSearchParams();
  const globe = useRef(null);
  const figure = useRef(null);
  const [zoomed, setZoomed] = useState(false);

  const selectedId = Number(params.get('place')) || null;
  const selected = cities.find((c) => c.id === selectedId) || null;
  const forced = params.get('motion') === 'reduce' ? true : undefined;

  const pick = (place) => {
    const next = new URLSearchParams(params);
    if (place) next.set('place', String(place.id));
    else next.delete('place');
    setParams(next, { replace: true, preventScrollReset: true });
    if (place) figure.current?.scrollIntoView({ block: 'nearest', behavior: forced || stillMotion() ? 'auto' : 'smooth' });
  };
  const showAll = () => {
    if (selected) pick(null);
    globe.current?.whole();
  };

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>Places</h1>
      {import.meta.env.DEV && (
        <p className="map-controls map-trying">
          <span>only on your Mac:</span>
          <Link to="/places">wall</Link>
          <Link to="/places/flat">flat map</Link>
          <Link to={selected ? `/places/edit?place=${selected.id}` : '/places/edit'}>add info and photos</Link>
        </p>
      )}
      <MapKey />

      <figure ref={figure} style={{ margin: 0 }}>
        <TourGlobe
          ref={globe}
          tour={false}
          aspect="4 / 3"
          showControls={false}
          showCaption={false}
          classNames={{ frame: 'globe-frame' }}
          zoomable={finePointer()}
          reducedMotion={forced}
          selectedId={selected ? selected.id : null}
          onPick={pick}
          onZoomed={setZoomed}
        />
        <figcaption>
          <p className="map-controls" style={{ visibility: zoomed ? undefined : 'hidden' }}>
            <button type="button" className="word" onClick={showAll}>whole globe</button>
          </p>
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
                  <button
                    type="button"
                    className="place-word"
                    aria-pressed={selectedId === p.id}
                    onClick={() => pick(selectedId === p.id ? null : p)}
                  >
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
