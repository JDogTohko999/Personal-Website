import React from 'react';
import { Note } from '../components/HoverNote.jsx';
import useTitle from '../lib/useTitle.js';

/* Review page (dev server only): colours for the hover-note highlight, on the sage sheet.
   Top: the current colour beside twelve new ones (Dec 2026), on a line from the bio. Below: the first round. */
export const HIGHLIGHTS = [
  { id: 'clay', name: 'Clay', bg: 'color-mix(in srgb, var(--link) 15%, transparent)', hover: 'color-mix(in srgb, var(--link) 27%, transparent)' },
  { id: 'moss', name: 'Moss green (current)', bg: 'rgba(78, 90, 48, 0.17)', hover: 'rgba(78, 90, 48, 0.3)' },
  { id: 'honey', name: 'Honey / ochre', bg: 'rgba(214, 166, 64, 0.32)', hover: 'rgba(214, 166, 64, 0.5)' },
  { id: 'blue', name: 'Dusty blue', bg: 'rgba(96, 132, 156, 0.22)', hover: 'rgba(96, 132, 156, 0.36)' },
  { id: 'heather', name: 'Heather', bg: 'rgba(150, 118, 166, 0.24)', hover: 'rgba(150, 118, 166, 0.38)' },
  { id: 'cream', name: 'Cream (lighter than the page)', bg: 'rgba(254, 250, 225, 0.7)', hover: 'rgba(254, 250, 225, 0.95)' },
  { id: 'terracotta', name: 'Terracotta', bg: 'rgba(180, 87, 47, 0.2)', hover: 'rgba(180, 87, 47, 0.33)' },
  { id: 'marker', name: 'Honey marker (lower half only)', bg: 'linear-gradient(transparent 55%, rgba(214, 166, 64, 0.45) 55%)', hover: 'linear-gradient(transparent 30%, rgba(214, 166, 64, 0.5) 30%)' },
];

// [name, rgb, where the hue comes from]. Each takes its hue from a site colour or the photo. Lightness
// and chroma are then set in OKLCH so it stays soft on the sage sheet, reads apart from the others,
// and keeps the body text at 7:1 or better. (At heather's own strength the dark tokens all go grey-green.)
const NEW = [
  ['Clay rose', '217, 155, 150', 'the clay palette'],
  ['Sand pink', '245, 191, 171', 'the sand palette'],
  ['Dusk peach', '255, 168, 122', 'the dusk look\'s links'],
  ['Natural wood', '216, 149, 96', 'your Japandi image'],
  ['Beige', '255, 202, 135', 'your Japandi image'],
  ['Hay', '255, 232, 176', 'the dusk look\'s map pins'],
  ['Dry grass', '202, 169, 82', 'sunlit grass in the photo'],
  ['Fern', '142, 175, 133', 'the city glow on Travels'],
  ['Sky haze', '134, 183, 185', 'the darker sky in the photo'],
  ['Deep teal', '111, 171, 185', 'the scree look\'s links'],
  ['Slate blue', '141, 179, 220', 'the sand look\'s links'],
  ['Pale heather', '214, 183, 232', 'the dusk look\'s Boston pin'],
].map(([name, rgb, from], i) => ({
  id: `new-${i + 1}`, name: `${i + 1}. ${name}`, from, bg: `rgba(${rgb}, 0.6)`, hover: `rgba(${rgb}, 0.85)`,
}));
const CURRENT = HIGHLIGHTS.find((h) => h.id === 'moss');

const Swatch = ({ h }) => (
  <section style={{ '--note-bg': h.bg, '--note-bg-hover': h.hover, marginBottom: '1rem' }}>
    <p className="font-sample-name" style={{ marginBottom: '0.1rem' }}>{h.name}{h.from && <span style={{ fontWeight: 400 }}> · {h.from}</span>}</p>
    <p style={{ margin: 0 }}>
      I <Note text="from a podcast I was half listening to while cementing a wall on a homestead in rural Spain">randomly</Note>{' '}
      found AI safety and got <a href="#x" onClick={(e) => e.preventDefault()}>heavily involved</a>, until{' '}
      <Note text="Top-Expert-Dominating AI">TED-AI</Note>.
    </p>
  </section>
);

export default function HighlightChoices() {
  useTitle('Highlight choices');
  return (
    <>
      <h1 className="page-title">Highlight choices</h1>
      {[CURRENT, ...NEW].map((h) => <Swatch key={h.id} h={h} />)}
      <h2 className="section-title">The first round</h2>
      {HIGHLIGHTS.filter((h) => h !== CURRENT).map((h) => <Swatch key={h.id} h={h} />)}
    </>
  );
}
