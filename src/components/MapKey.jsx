import React from 'react';

/* The legend above the flat map and the globe. Each sample is drawn like the thing it stands for:
   the same mark the map uses for a place, and a block of land for the bucket list countries. */
function Mark({ look, lived }) {
  const fill = lived ? 'var(--globe-pin-home)' : 'var(--globe-pin)';
  return (
    <svg className={look === 'pins' ? undefined : 'map-key-dot'} viewBox={look === 'pins' ? '-12 -12 24 24' : '-6 -6 12 12'} aria-hidden="true">
      {look === 'hue' && lived && (
        <>
          <radialGradient id="key-glow">
            {[[0, 0.9], [45, 0.55], [100, 0]].map(([at, o]) => <stop key={at} offset={`${at}%`} stopColor="var(--globe-glow)" stopOpacity={o} />)}
          </radialGradient>
          <circle r="12" fill="url(#key-glow)" />
        </>
      )}
      {look === 'pins' ? (
        <g transform="translate(0 10) scale(1.35)">
          <path d="M0 0C-1.2 -3.6 -5 -6 -5 -10A5 5 0 0 1 5 -10C5 -6 1.2 -3.6 0 0Z" fill={fill} />
          <circle cy="-10" r="1.7" fill="var(--globe-ocean)" />
        </g>
      ) : <circle r="5.5" fill={fill} stroke="var(--globe-ocean)" strokeWidth="1.2" />}
    </svg>
  );
}

export default function MapKey({ look = 'hue' }) {
  return (
    <ul className="plain map-key" aria-label="What the colours mean">
      <li><Mark look={look} lived />lived</li>
      <li><Mark look={look} />visited</li>
      <li><i />bucket list</li>
    </ul>
  );
}
