import React, { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import TourGlobe from '../components/TourGlobe.jsx';
import MapKey from '../components/MapKey.jsx';
import PhotoRows from '../components/PhotoRows.jsx';
import PlaceName from '../components/PlaceName.jsx';
import { thumb } from '../components/webImage.js';
import { cities } from '../data/places.js';
import { countryName } from '../lib/geo.js';
import useTitle from '../lib/useTitle.js';
import { linked, styled } from '../lib/words.jsx';

/*
  /places. A wall with every place's first photo as its cover, and the globe beside it (Jason's pick of six
  designs, Dec 2026). Pointing at a cover turns the globe there; clicking it, or a dot, opens the place under its
  row and sets ?place=<id>. A place without photos has its text as the cover. The order is places.json's: the
  places lived in, then the newest trips first. The earlier pages are kept, dev server only: MapPage.jsx
  (/places/globe) and Places.jsx (/places/flat).
*/
const GAP = 14;
const TILE = 168; // covers are at least this wide
const wall = cities;
const lines = (p) => p.description.split(/\n+/).filter((l) => l.trim());
const finePointer = () => window.matchMedia('(pointer: fine)').matches;
const stillMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function PlacesWall() {
  useTitle('Places');
  const [params, setParams] = useSearchParams();
  const grid = useRef(null);
  const section = useRef(null);
  const globe = useRef(null);
  const wait = useRef(0);
  const before = useRef(null); // the clicked cover and where it was, so it stays put while the rows move
  const [per, setPer] = useState(4);
  const [look, setLook] = useState(null);
  const [zoomed, setZoomed] = useState(false);
  const selected = wall.find((p) => p.id === Number(params.get('place'))) || null;
  const tile = (p) => grid.current?.querySelector(`[data-id="${p.id}"]`);

  useLayoutEffect(() => {
    const read = () => setPer(Math.max(2, Math.floor((grid.current.clientWidth + GAP) / (TILE + GAP))));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(grid.current);
    return () => ro.disconnect();
  }, []);

  const pick = useCallback((place) => {
    const at = place || selected;
    before.current = at && { at, y: tile(at)?.getBoundingClientRect().top };
    clearTimeout(wait.current);
    setLook(null);
    setParams((was) => {
      const next = new URLSearchParams(was);
      if (place) next.set('place', String(place.id)); else next.delete('place');
      return next;
    }, { replace: true, preventScrollReset: true });
  }, [selected, setParams]);
  const point = (place) => {
    if (!finePointer()) return;
    clearTimeout(wait.current);
    wait.current = setTimeout(() => setLook(place), place ? 140 : 60);
  };
  useEffect(() => () => clearTimeout(wait.current), []);

  // Move the page only as far as it takes to show the open place.
  const show = () => {
    if (!selected || !section.current) return;
    const vh = window.innerHeight;
    const cover = tile(selected).getBoundingClientRect().top - 20;
    const { top, bottom } = section.current.getBoundingClientRect();
    const need = bottom - vh + 20;
    const by = need > cover ? Math.min(need, top - 20) : Math.min(cover, Math.max(0, need));
    if (Math.abs(by) > 2) window.scrollBy({ top: by, behavior: stillMotion() ? 'auto' : 'smooth' });
  };
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (was?.y != null) {
      const y = tile(was.at)?.getBoundingClientRect().top;
      if (Math.abs(y - was.y) > 1) window.scrollBy({ top: y - was.y, behavior: 'instant' });
    }
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { // without photos to wait for; a frame later, so a new page has gone to its top first
    if (!selected || selected.images.length) return undefined;
    const id = requestAnimationFrame(show);
    return () => cancelAnimationFrame(id);
  }, [selected?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!selected) return undefined;
    const key = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.lightbox')) return;
      tile(selected)?.focus({ preventScroll: true });
      pick(null);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [selected, pick]);

  const at = selected ? wall.indexOf(selected) : -1;
  const lastInRow = at < 0 ? -1 : Math.min(wall.length, (Math.floor(at / per) + 1) * per) - 1;

  return (
    <div className="places">
      <div className="places-side">
        <h1 className="page-title">Places</h1>
        <div className="places-globe">
          <TourGlobe
            ref={globe} tour={false} showControls={false} showCaption={false} classNames={{ frame: 'globe-frame' }}
            zoomable={finePointer()} zoomIn={3} flyMs={1900} style={{ width: '100%', height: '100%', aspectRatio: 'auto' }}
            selectedId={selected?.id ?? null} look={look} onPick={pick} onZoomed={setZoomed}
          />
        </div>
        <MapKey />
        <p className="map-controls" style={{ visibility: zoomed ? undefined : 'hidden' }}>
          <button type="button" className="word" onClick={() => { if (selected) pick(null); globe.current?.whole(); }}>whole globe</button>
        </p>
        {import.meta.env.DEV && (
          <p className="map-controls map-trying">
            <span>only on your Mac:</span>
            <Link to="/places/globe">old globe page</Link>
            <Link to="/places/flat">flat map</Link>
            <Link to={selected ? `/places/edit?place=${selected.id}` : '/places/edit'}>add info and photos</Link>
          </p>
        )}
      </div>

      <div ref={grid} className="places-wall" style={{ '--per': per }}>
        {wall.map((p, i) => (
          <Fragment key={p.id}>
            <button
              type="button" className="places-cover" data-id={p.id} data-lived={p.lived || undefined} aria-expanded={p === selected}
              onClick={() => pick(p === selected ? null : p)} onMouseEnter={() => point(p)} onMouseLeave={() => point(null)}
            >
              {p.images[0] ? <img src={thumb(p.images[0])} alt="" loading="lazy" /> : <i>{lines(p)[0] && styled(lines(p)[0])}</i>}
              <b>{p.name}</b>
              <small>{countryName(p.countryCode[0])}</small>
            </button>
            {i === lastInRow && (
              <section key={`open-${selected.id}`} ref={section} className="places-open" aria-label={selected.name}>
                <div className="places-open-top">
                  <PlaceName place={selected} />
                  <button type="button" className="word" onClick={() => { tile(selected)?.focus({ preventScroll: true }); pick(null); }}>close</button>
                </div>
                {lines(selected).map((l) => <p key={l} className="map-text">{linked(l)}</p>)}
                {selected.images.length > 0 && <PhotoRows images={selected.images} alt={selected.name} captions={selected.captions} behind={selected.behind} twins={selected.twins} onReady={show} />}
              </section>
            )}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
