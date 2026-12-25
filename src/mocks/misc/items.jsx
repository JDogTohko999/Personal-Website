import React from 'react';
import { cities } from '../../data/places.js';
import { Contours, Horizon, Pines, Ridges } from './art.jsx';

/*
  The dozen pieces every misc mock shares. Everything is a labelled placeholder except two things
  already on the site: the canvassing clip (from "Losing") and the globe.
*/
export const TYPES = [
  { id: 'music', label: 'music' },
  { id: 'video', label: 'videos' },
  { id: 'art', label: 'art' },
  { id: 'writing', label: 'short writing' },
  { id: 'travels', label: 'travels' },
];

const poem = ['Placeholder for a few short lines,', 'broken where you break them,', 'with the spacing kept', 'exactly as you typed it.'];

export const ITEMS = [
  { id: 'song-1', type: 'music', title: 'Song title', by: 'Artist' },
  { id: 'art-1', type: 'art', title: 'Artwork title', by: 'Artist, year', Art: Ridges, ratio: 480 / 340 },
  { id: 'note-1', type: 'writing', title: 'Short piece', by: 'Month year', text: ['Placeholder for a short piece. It sits here in full at reading size, so a paragraph this long needs no click.', 'A second paragraph would follow like this.'] },
  { id: 'clip-1', type: 'video', title: 'Canvassing', by: 'from “Losing”, June 2026', src: '/blog/canvassing_bores.mp4' },
  { id: 'globe', type: 'travels', title: 'Travels', by: `${cities.length} places` },
  { id: 'song-2', type: 'music', title: 'Another song', by: 'Artist' },
  { id: 'art-2', type: 'art', title: 'Artwork title', by: 'Artist, year', Art: Pines, ratio: 3 / 4 },
  { id: 'note-2', type: 'writing', title: 'Few lines', by: 'Month year', lines: poem },
  { id: 'clip-2', type: 'video', title: 'Video title', by: 'Channel, year', Art: Horizon },
  { id: 'song-3', type: 'music', title: 'Album title', by: 'Artist' },
  { id: 'art-3', type: 'art', title: 'Artwork title', by: 'Artist, year', Art: Contours, ratio: 1 },
  { id: 'note-3', type: 'writing', title: 'One sentence', by: 'Month year', text: ['Placeholder for a single sentence worth keeping.'] },
];
export const byId = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
export const ofType = (t) => ITEMS.filter((i) => i.type === t);

export function Words({ item }) {
  if (item.lines) return <p className="mm-words">{item.lines.map((l) => <span key={l}>{l}<br /></span>)}</p>;
  return <div className="mm-words">{item.text.map((p) => <p key={p}>{p}</p>)}</div>;
}

/* A video's still: the clip's own first frames, or the stand-in drawing. */
export function Still({ item }) {
  if (item.src) return <video src={`${item.src}#t=1.5`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" />;
  return <item.Art />;
}

export const Wave = () => <span className="mm-wave" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>;
