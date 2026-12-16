import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { nowEntry, pastNows } from '../data/nowEntries.jsx';
import { isoDate, stamp } from '../lib/dates.js';
import useTitle from '../lib/useTitle.js';

/* /now and /now/bonus. The bonus logic is kept from the old Now.jsx: on /now/bonus, open
   <details id="now-bonus"> and scroll to it. The current nowEntry has no bonus section; if one
   comes back, give nowEntry a `bonus` (JSX) field, or put a <details id="now-bonus"> inside
   `content`, and this page wires it up. */
export default function Now() {
  useTitle('Now');
  const { pathname } = useLocation();

  useEffect(() => {
    if (pathname !== '/now/bonus') return;
    const bonus = document.getElementById('now-bonus');
    if (!bonus) return;
    bonus.open = true;
    bonus.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [pathname]);

  return (
    <article className="prose-body">
      <h1 className="page-title">Now</h1>
      <p className="page-lede">
        <time dateTime={isoDate(nowEntry.date)}>{stamp(nowEntry.date)}</time>. This is a{' '}
        <a href="https://nownownow.com/about" target="_blank" rel="noopener noreferrer">now</a> page.
        You should make one too!
      </p>
      <div className="text-portfolio-muted">{nowEntry.content}</div>
      {nowEntry.bonus && (
        <details id="now-bonus" style={{ marginTop: '2rem' }}>
          <summary>Bonus</summary>
          {nowEntry.bonus}
        </details>
      )}
      {pastNows.map((n) => (
        <details className="past-now" key={n.date}>
          <summary>{n.label}</summary>
          <div className="text-portfolio-muted">{n.content}</div>
        </details>
      ))}
    </article>
  );
}
