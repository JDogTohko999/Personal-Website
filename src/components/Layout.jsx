import React, { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Backdrop from './Backdrop.jsx';
import SkyNav from './SkyNav.jsx';

/*
  Two shells over one photo (the same <img>, so moving between pages never reloads it).
    home   the photo is the page; the caption sits top-left in the sky (pages/Home.jsx).
    inner  the photo stays full screen behind the page (as on the home); the name and links sit in
           its sky, and an opaque haze sheet with one reading column scrolls over it (hung from
           the left on wide screens so the hiker stays in view; centred below 1100px). Things and
           Places are walls of pieces, so their sheet runs the full width.
*/
export default function Layout() {
  const { pathname, hash } = useLocation();
  const home = pathname === '/' || pathname.startsWith('/cache'); // the geocache opens over the home page

  const wide = ['/things', '/places'].includes(pathname.replace(/\/$/, ''));

  // New page: start at the top (unless the URL points at an anchor, e.g. a footnote).
  useEffect(() => {
    if (!hash && pathname !== '/now/bonus') window.scrollTo(0, 0); // /now/bonus scrolls itself to #now-bonus
  }, [pathname, hash]);

  useEffect(() => {
    document.documentElement.dataset.page = home ? 'home' : 'inner';
  }, [home]);

  return (
    <>
      <a className="skip" href="#content">Skip to content</a>
      <Backdrop mode={home ? 'home' : 'inner'} />
      {home ? (
        <Outlet />
      ) : (
        <>
          <header className="band-head veil">
            <div className="band-id">
              <Link to="/" className="band-name">Jason Chin</Link>
            </div>
            <SkyNav className="sky-nav-inline" />
          </header>
          <div className={wide ? 'sheet sheet-wide' : 'sheet'}>
            <main id="content" className={wide ? undefined : 'column'} tabIndex={-1}>
              <Outlet />
            </main>
          </div>
        </>
      )}
    </>
  );
}
