import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Backdrop from '../../components/Backdrop.jsx';
import { PAGES } from '../../components/SkyNav.jsx';
import TourGlobe from '../../components/TourGlobe.jsx';
import useTitle from '../../lib/useTitle.js';
import { Still, Wave, Words } from './items.jsx';
import './misc.css';

export const MOCKS = [
  ['gallery-2', 'gallery 2'],
  ['gallery', 'gallery'],
  ['index', 'index'],
  ['board', 'board'],
  ['trail', 'trail'],
];

/* The site's own header with "misc" added, over the photo, plus the bar that steps between mocks. */
export default function Shell({ title = 'Misc', photo = true, className = '', children }) {
  useTitle(title);
  const { pathname } = useLocation();
  useEffect(() => { document.documentElement.dataset.page = 'inner'; window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className={`mm ${className}`}>
      <a className="skip" href="#content">Skip to content</a>
      {photo && <Backdrop mode="inner" />}
      <header className="band-head veil">
        <div className="band-id"><Link to="/" className="band-name">Jason Chin</Link></div>
        <nav className="sky-nav sky-nav-inline" aria-label="Main">
          <ul className="sky-nav-pages">
            {PAGES.filter(([to]) => to !== '/things').map(([to, label]) => <li key={to}><NavLink to={to}>{label}</NavLink></li>)}
            <li><Link to="/misc-mocks" className="is-here" aria-current="page">misc</Link></li>
          </ul>
        </nav>
      </header>
      {children}
      <nav className="look-switcher mm-switch" aria-label="Mocks (review only)">
        <Link to="/misc-mocks">mocks</Link>
        {MOCKS.map(([id, label]) => <NavLink key={id} to={`/misc-mocks/${id}`}>{label}</NavLink>)}
      </nav>
    </div>
  );
}

/* One piece, opened over the page. Escape or a click outside closes it; focus goes back. */
export function Viewer({ item, onClose }) {
  const close = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    const root = document.getElementById('root');
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    root.setAttribute('inert', '');
    close.current.focus({ preventScroll: true });
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = overflow;
      root.removeAttribute('inert');
      window.removeEventListener('keydown', key);
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  return createPortal(
    <div className="mm mm-viewer" role="dialog" aria-modal="true" aria-label={item.title} onClick={onClose}>
      <div className="sheet mm-open" data-type={item.type} data-tall={(item.ratio && item.ratio < 1) || undefined} onClick={(e) => e.stopPropagation()}>
        {item.type === 'music' && <Wave />}
        {item.type === 'video' && (item.src
          ? <video src={item.src} controls autoPlay muted playsInline />
          : <div className="mm-screen"><item.Art /></div>)}
        {item.type === 'art' && <div className="mm-print" style={{ aspectRatio: item.ratio }}><item.Art /></div>}
        {item.type === 'writing' && <Words item={item} />}
        {item.type === 'travels' && <TourGlobe aspect="1" frame={false} showCaption={false} showControls={false} />}
        <p className="mm-credit"><span>{item.title}</span><span>{item.by}</span></p>
        <p className="mm-credit">
          {item.type === 'travels' ? <Link to="/travels" onClick={onClose}>open places</Link> : <span />}
          <button type="button" className="word" ref={close} onClick={onClose}>close</button>
        </p>
      </div>
    </div>,
    document.body,
  );
}

export function useViewer() {
  const [item, setItem] = useState(null);
  const onClose = useCallback(() => setItem(null), []);
  return [setItem, item && <Viewer item={item} onClose={onClose} />];
}

export function useMedia(query) {
  const [hit, setHit] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setHit(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, [query]);
  return hit;
}
