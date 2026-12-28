import React from 'react';
import { countryName } from '../lib/geo.js';

/* The heading over a place's text: a map pin in the colour its dot has on the map, the name, and the
   country, so it reads as a location and not as the first line of the text (Jason, Dec 2026). */
export default function PlaceName({ place }) {
  return (
    <h2 className="map-place">
      <svg viewBox="-6 -16 12 17" aria-hidden="true">
        <path d="M0 0C-1.2 -3.6 -5 -6 -5 -10A5 5 0 0 1 5 -10C5 -6 1.2 -3.6 0 0Z" fill={place.lived ? 'var(--globe-pin-home)' : 'var(--globe-pin)'} />
        <circle cy="-10" r="1.8" fill="var(--bg)" />
      </svg>
      <span>{place.name} <small>{countryName(place.countryCode[0])}</small></span>
    </h2>
  );
}
