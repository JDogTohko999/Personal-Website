import React, { useEffect, useRef, useState } from 'react';
import { Map as MapView, Marker, NavigationControl, setWorkerUrl } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { cities } from '../data/places.js';
import { categoryOf, loadWorld } from '../lib/geo.js';
import wheelOwner from '../lib/wheelOwner.js';

/*
  The flat world on /places, drawn by MapLibre (the open-source engine behind many map sites), so
  scrolling, pinching, dragging and flicking behave the way people already know. One map, three looks:
    hue    each place Jason has lived glows softly around its dot
    dots   a dot for each place
    pins   a pin for each place
  Pointing at a mark names it. Picking one zooms in the first time; after that the map
  only slides across, never changing the zoom.

  Only our own country outlines are drawn (src/lib/geo.js): no map tiles, keys or outside labels.
*/
setWorkerUrl(workerUrl); // the engine's background thread, bundled with the site

export const LOOKS = ['hue', 'dots', 'pins'];

const BOUNDS = [[-169, -57], [191, 77]]; // from the Bering Strait round to it again; no Antarctica
const MAX_ZOOM = 7;
const CLOSE = 3.5; // the zoom for the first place picked: a few countries across
const NEAR = 22; // how near a click must be to a mark, in px

const TOKENS = { ocean: '--globe-ocean', land: '--globe-land', bucket: '--globe-bucket', border: '--globe-border', pin: '--globe-pin', lived: '--globe-pin-home', glow: '--globe-glow' };
// Read from the map's own element: the site sets these on the panel, not on the page.
const readColours = (el) => {
  const cs = getComputedStyle(el);
  return Object.fromEntries(Object.entries(TOKENS).map(([k, v]) => [k, cs.getPropertyValue(v).trim() || '#888888']));
};
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fitZoom = (width) => Math.log2(width / 512); // the zoom at which the world is `width` px wide

const places = { type: 'FeatureCollection', features: cities.map((c) => ({ type: 'Feature', id: c.id, properties: { lived: !!c.lived }, geometry: { type: 'Point', coordinates: c.coordinates } })) };
// Russia and Fiji cross the date line. Letting their longitudes run on past 180 keeps each outline in
// one piece, where jumping back to -180 would draw a line right across the map.
const unbroken = (ring) => {
  let turn = 0;
  return ring.map(([lon, lat], i) => {
    const step = i ? lon - ring[i - 1][0] : 0;
    if (step > 180) turn -= 360;
    else if (step < -180) turn += 360;
    return [lon + turn, lat];
  });
};
const whole = ({ type, coordinates }) => ({ type, coordinates: type === 'Polygon' ? coordinates.map(unbroken) : coordinates.map((p) => p.map(unbroken)) });
const countries = (world) => ({
  type: 'FeatureCollection',
  features: world.filter((f) => f.id !== '010').map((f) => ({ type: 'Feature', properties: { bucket: categoryOf(f) === 'bucketList' }, geometry: whole(f.geometry) })),
});

function pinImage(fill, ring) {
  const cv = document.createElement('canvas');
  cv.width = 56; cv.height = 72;
  const g = cv.getContext('2d');
  g.scale(4, 4);
  g.translate(7, 17);
  const shape = new Path2D('M0 0C-1.2 -3.6 -5 -6 -5 -10A5 5 0 0 1 5 -10C5 -6 1.2 -3.6 0 0Z');
  g.fillStyle = fill; g.fill(shape);
  g.strokeStyle = ring; g.lineWidth = 1; g.stroke(shape);
  g.fillStyle = ring;
  g.beginPath(); g.arc(0, -10, 1.7, 0, Math.PI * 2); g.fill();
  return g.getImageData(0, 0, 56, 72);
}

const isNamed = (id) => ['==', ['id'], id ?? -1];
const dotSize = (id) => ['interpolate', ['linear'], ['zoom'], 0, ['case', isNamed(id), 5.2, 3.6], 5, ['case', isNamed(id), 7.5, 5.5]];
const onTop = (id) => ['case', isNamed(id), 2, ['get', 'lived'], 1, 0];
const byLived = (lived, other) => ['case', ['get', 'lived'], lived, other];

function styleFor(c) {
  return {
    version: 8,
    sources: {
      world: { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, tolerance: 0.2 },
      places: { type: 'geojson', data: places },
    },
    layers: [
      { id: 'ocean', type: 'background', paint: { 'background-color': c.ocean } },
      { id: 'land', type: 'fill', source: 'world', paint: { 'fill-color': ['case', ['get', 'bucket'], c.bucket, c.land] } },
      { id: 'borders', type: 'line', source: 'world', layout: { 'line-join': 'round' }, paint: { 'line-color': c.border, 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.6, 6, 1.3] } },
      { id: 'hue', type: 'circle', source: 'places', filter: ['get', 'lived'], paint: { 'circle-color': c.glow, 'circle-blur': 1, 'circle-opacity': 0.8, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 13, 5, 34] } },
      { id: 'dots', type: 'circle', source: 'places', layout: { 'circle-sort-key': onTop() }, paint: { 'circle-color': byLived(c.lived, c.pin), 'circle-stroke-color': c.ocean, 'circle-stroke-width': 1.2, 'circle-radius': dotSize() } },
      { id: 'pins', type: 'symbol', source: 'places', layout: { 'icon-image': byLived('pin-lived', 'pin'), 'icon-anchor': 'bottom', 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'symbol-sort-key': onTop() } },
    ],
  };
}
const setLook = (map, look) => {
  const show = (id, on) => map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  show('hue', look === 'hue');
  show('dots', look !== 'pins');
  show('pins', look === 'pins');
};

export default function FlatMap({ look = 'hue', selectedId = null, onPick }) {
  const box = useRef(null);
  const view = useRef(null); // { map, label } once the style is up
  const latest = useRef({});
  latest.current = { look, selectedId, onPick };
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [over, setOver] = useState(null);

  useEffect(() => {
    let live = true;
    const el = box.current;
    const mouse = window.matchMedia('(pointer: fine)').matches;
    let map;
    try {
      map = new MapView({
        container: el,
        style: styleFor(readColours(el)),
        bounds: BOUNDS,
        maxBounds: BOUNDS,
        minZoom: fitZoom(el.clientWidth),
        maxZoom: MAX_ZOOM,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: false,
        fadeDuration: 0,
        // On a touch screen one finger scrolls the page and two move the map.
        cooperativeGestures: !mouse,
        locale: { 'Map.Title': 'World map of the places Jason has been. Each one is listed by name below.' },
      });
    } catch { setFailed(true); return undefined; } // no WebGL: the list below still works
    if (import.meta.env.DEV) el.__map = map; // inspect from devtools
    map.touchZoomRotate.disableRotation();
    map.keyboard.disableRotation();
    // About twice the engine's usual pace, which is set for street maps with far more levels to cross.
    map.scrollZoom.setWheelZoomRate(1 / 220);
    map.scrollZoom.setZoomRate(1 / 55);
    map.addControl(new NavigationControl({ showCompass: false }), 'top-right');

    const home = () => map.getMinZoom();
    const isZoomed = () => map.getZoom() > home() + 0.05;
    map.on('zoom', () => setZoomed(isZoomed()));
    const size = new ResizeObserver(() => { if (el.clientWidth) map.setMinZoom(fitZoom(el.clientWidth)); });
    size.observe(el);

    const owner = wheelOwner(() => !isZoomed());
    const wheel = (e) => { if (owner.isPages(e)) e.stopPropagation(); };
    el.addEventListener('wheel', wheel, { capture: true, passive: true });

    const nearest = ({ x, y }) => {
      const lift = latest.current.look === 'pins' ? 11 : 0; // aim for a pin's head, not its tip
      let best = null;
      let far = NEAR;
      cities.forEach((c) => {
        const p = map.project(c.coordinates);
        const d = Math.hypot(p.x - x, p.y - lift - y);
        if (d < far) { best = c; far = d; }
      });
      return best;
    };
    map.on('click', (e) => { const c = nearest(e.point); if (c) latest.current.onPick?.(c); });
    map.on('mousemove', (e) => { const c = nearest(e.point); map.getCanvas().style.cursor = c ? 'pointer' : ''; setOver(c); });
    map.on('mouseout', () => setOver(null));
    map.on('dragstart', () => setOver(null));

    const pins = (c) => [['pin', c.pin], ['pin-lived', c.lived]].forEach(([id, fill]) => {
      if (map.hasImage(id)) map.removeImage(id);
      map.addImage(id, pinImage(fill, c.ocean), { pixelRatio: 3 });
    });
    const recolour = () => {
      const c = readColours(el);
      styleFor(c).layers.forEach((l) => Object.entries(l.paint || {}).forEach(([k, v]) => { if (k.endsWith('-color')) map.setPaintProperty(l.id, k, v); }));
      pins(c);
    };
    const themes = new MutationObserver(() => { if (view.current) recolour(); });
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ['data-look', 'data-theme'] });

    map.once('style.load', () => {
      if (!live) return;
      const label = document.createElement('span');
      label.className = 'flatmap-name';
      view.current = { map, label: new Marker({ element: label, anchor: 'bottom', subpixelPositioning: true }) };
      label.setAttribute('aria-hidden', 'true');
      pins(readColours(el));
      const draw = (world) => { if (live) map.getSource('world').setData(countries(world)); };
      // A light outline first, then the finer one it needs when zoomed in.
      let fine = false;
      loadWorld().then((w) => { if (!fine) draw(w); setReady(true); }).catch(() => { if (live && !fine) setFailed(true); });
      loadWorld('50m').then((w) => { fine = true; draw(w); if (live) { setFailed(false); setReady(true); } }).catch(() => {});
      setReady(true);
    });

    return () => {
      live = false;
      view.current = null;
      size.disconnect();
      themes.disconnect();
      owner.stop();
      el.removeEventListener('wheel', wheel, { capture: true });
      map.remove();
    };
  }, []);

  useEffect(() => { if (ready && view.current) setLook(view.current.map, look); }, [ready, look]);

  // The name beside the mark that is pointed at, or picked.
  const named = over || cities.find((c) => c.id === selectedId) || null;
  useEffect(() => {
    if (!ready || !view.current) return;
    const { map, label } = view.current;
    map.setPaintProperty('dots', 'circle-radius', dotSize(named?.id));
    map.setLayoutProperty('dots', 'circle-sort-key', onTop(named?.id));
    map.setLayoutProperty('pins', 'symbol-sort-key', onTop(named?.id));
    if (!named) { label.remove(); return; }
    label.getElement().textContent = named.name;
    label.setLngLat(named.coordinates).setOffset([0, look === 'pins' ? -20 : -8]).addTo(map);
  }, [ready, named, look]);

  useEffect(() => {
    const place = cities.find((c) => c.id === selectedId);
    if (!ready || !view.current || !place) return;
    setOver(null);
    const { map } = view.current;
    // Zoom in once, from the whole map. After that, going from place to place only slides across:
    // the zoom stays exactly where the visitor has it.
    const zoom = map.getZoom() < 2.5 ? CLOSE : map.getZoom();
    const a = map.project(map.getCenter());
    const b = map.project(place.coordinates);
    const far = Math.hypot(a.x - b.x, a.y - b.y) / map.getContainer().clientWidth; // in map widths
    map.easeTo({ center: place.coordinates, zoom, duration: still() ? 0 : Math.min(2400, 700 + 450 * far) });
  }, [ready, selectedId]);

  const showAll = () => {
    onPick?.(null);
    view.current?.map.fitBounds(BOUNDS, { duration: still() ? 0 : 900 });
  };

  return (
    <div className="flatmap">
      <div className="flatmap-frame">
        <div ref={box} className="flatmap-map" />
        {failed && <p className="flatmap-failed">The map couldn&rsquo;t load.</p>}
      </div>
      <p className="map-controls" style={{ visibility: zoomed ? undefined : 'hidden' }}>
        <button type="button" className="word" onClick={showAll}>whole map</button>
      </p>
    </div>
  );
}
