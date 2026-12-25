import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';

/*
  The tiny lowercase links, the same words on every page, in Jason's order:
  about, now, work, writing, places, things (work's and places' URLs stay /involvements and /travels). The account icons (and the calendar for
  meeting) sit directly under the name instead (SocialIcons, in Home and the inner header).
  (VAISI still has a page at /vaisi; it's just not in the nav.)
*/
export const PAGES = [
  ['/about', 'about'],
  ['/now', 'now'],
  ['/involvements', 'work'],
  ['/blog', 'writing'],
  ['/travels', 'places'],
  ['/things', 'things'],
];

export default function SkyNav({ className = '' }) {
  const { pathname } = useLocation();
  const isCurrent = (to) =>
    to === '/involvements'
      ? pathname === '/involvements' || pathname === '/experience'
      : to === '/travels'
        ? pathname === '/travels' || pathname === '/places' || pathname === '/map'
      : to === '/about'
        ? pathname === '/about' || pathname === '/me'
        : pathname === to || pathname.startsWith(`${to}/`);
  return (
    <nav className={`sky-nav ${className}`} aria-label="Main">
      <ul className="sky-nav-pages">
        {PAGES.map(([to, label]) => (
          <li key={to}>
            <NavLink to={to} aria-current={isCurrent(to) ? 'page' : undefined} className={() => (isCurrent(to) ? 'is-here' : undefined)}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
