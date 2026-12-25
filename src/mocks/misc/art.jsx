import React, { useId } from 'react';

/* Stand-in pictures for the misc mocks, drawn from the site's own colours so they never pass for a
   real artwork. Each fills its box (preserveAspectRatio slice). */
const rand = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

const ridge = (seed, w, h, y, rough) => {
  const r = rand(seed);
  const waves = [1, 2.3, 4.7, 9.1, 17].map((f, i) => [f, r() * 7, rough / (i + 1) ** 1.15]);
  let d = `M0 ${h}`;
  for (let x = 0; x <= w; x += 4) d += `L${x} ${(y + waves.reduce((t, [f, p, a]) => t + Math.sin((x / w) * f * 6.28 + p) * a, 0)).toFixed(1)}`;
  return `${d}L${w} ${h}Z`;
};

function Frame({ w, h, children, label }) {
  const id = useId();
  return (
    <svg className="stand-in" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <filter id={id}><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" /><feColorMatrix values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.45 0 0 0 0.9 -0.28" /></filter>
      {children}
      <rect width={w} height={h} filter={`url(#${id})`} opacity="0.3" style={{ mixBlendMode: 'overlay' }} />
    </svg>
  );
}

export function Ridges() {
  const id = useId();
  const tones = ['#b3bda6', '#8fa08f', '#6b8179', '#4a6a69', '#4a4626', '#2b2914'];
  return (
    <Frame w={480} h={340} label="Placeholder art: ridgelines">
      <linearGradient id={id} x2="0" y2="1"><stop stopColor="#9fb5a8" /><stop offset="0.75" stopColor="#e6d9b8" /></linearGradient>
      <rect width="480" height="340" fill={`url(#${id})`} />
      <circle cx="338" cy="118" r="30" fill="#f3e7c6" />
      {tones.map((c, i) => <path key={c} d={ridge(31 + i * 17, 480, 340, 150 + i * 32, 26 - i * 1.5)} fill={c} />)}
    </Frame>
  );
}

export function Pines() {
  const r = rand(77);
  const row = (n, base, tall, fill) => (
    <g fill={fill}>
      {Array.from({ length: n }, (_, i) => {
        const x = (i + 0.5 + (r() - 0.5) * 0.9) * (360 / n); const h = tall * (0.65 + r() * 0.6); const b = base + r() * 14;
        return <path key={i} d={[0, 1, 2, 3].map((k) => `M${x} ${b - h + k * h * 0.17}l${h * (0.07 + k * 0.035)} ${h * 0.34}h${-h * (0.14 + k * 0.07)}Z`).join('')} />;
      })}
      <rect y={base - 6} width="360" height="500" />
    </g>
  );
  return (
    <Frame w={360} h={480} label="Placeholder art: pines at night">
      <rect width="360" height="480" fill="#33504f" />
      <circle cx="118" cy="112" r="38" fill="#dfe3cf" />
      <circle cx="118" cy="112" r="66" fill="#dfe3cf" opacity="0.12" />
      <path d={ridge(19, 360, 480, 262, 24)} fill="#4d6d69" />
      {row(17, 335, 86, '#2a4341')}
      {row(10, 392, 140, '#1c2f2c')}
      {row(6, 462, 190, '#101c19')}
    </Frame>
  );
}

export function Contours() {
  const line = (k) => {
    let d = '';
    for (let a = 0; a <= 360; a += 4) {
      const t = (a * Math.PI) / 180;
      const rr = k * 15 * (1 + 0.2 * Math.sin(2 * t + 0.6) + 0.1 * Math.sin(3 * t + k * 0.13) + 0.05 * Math.sin(5 * t - k * 0.2));
      d += `${a ? 'L' : 'M'}${(188 + rr * Math.cos(t) + k * 2.2).toFixed(1)} ${(172 + rr * Math.sin(t) * 0.86 + k * 1.4).toFixed(1)}`;
    }
    return `${d}Z`;
  };
  return (
    <Frame w={400} h={400} label="Placeholder art: contour lines">
      <rect width="400" height="400" fill="#d9bfa6" />
      {Array.from({ length: 22 }, (_, i) => 22 - i).map((k) => (
        <path key={k} d={line(k)} fill={k < 4 ? '#7a3f26' : k < 8 ? '#a9674a' : k < 13 ? '#c49374' : 'none'} fillOpacity="0.55" stroke="#542813" strokeWidth={k % 5 ? 0.9 : 2.1} />
      ))}
    </Frame>
  );
}

export function Horizon() {
  const id = useId();
  return (
    <Frame w={640} h={360} label="Placeholder video frame">
      <linearGradient id={id} x2="0" y2="1"><stop stopColor="#1d3536" /><stop offset="0.55" stopColor="#8d5a45" /><stop offset="0.66" stopColor="#e0b184" /></linearGradient>
      <rect width="640" height="360" fill={`url(#${id})`} />
      <path d={ridge(5, 640, 360, 236, 13)} fill="#2b2a1d" />
      <path d="M318 246 L322 246 L420 360 L220 360Z" fill="#4b4739" />
      {[252, 266, 288, 322].map((y, i) => <path key={y} d={`M${320 - i * 0.8} ${y}h${1.6 + i * 1.8}l${1 + i} ${7 + i * 7}h${-(3.6 + i * 3.8)}Z`} fill="#e8dcc5" />)}
    </Frame>
  );
}
