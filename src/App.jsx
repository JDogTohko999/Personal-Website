import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Me from './pages/Me.jsx';
import Blog from './pages/Blog.jsx';
import BlogPost from './pages/BlogPost.jsx';
import Now from './pages/Now.jsx';
import Vaisi from './pages/Vaisi.jsx';
import Experience from './pages/Experience.jsx';
import Things from './pages/Things.jsx';
import NotFound from './pages/NotFound.jsx';

// The map page pulls in d3-geo + topojson; keep it out of the main bundle.
const PlacesWall = lazy(() => import('./pages/PlacesWall.jsx'));
const MapPage = import.meta.env.DEV ? lazy(() => import('./pages/MapPage.jsx')) : null; // the big globe, kept as a backup
const FlatPlaces = import.meta.env.DEV ? lazy(() => import('./pages/Places.jsx')) : null; // the flat map, kept as a backup
const PlacesEdit = import.meta.env.DEV ? lazy(() => import('./pages/PlacesEdit.jsx')) : null;
// Pages kept only on Jason's computer (src/local, not in git): places.x.jsx opens at /places/x.
const LOCAL = import.meta.env.DEV ? Object.entries(import.meta.glob('./local/*.jsx')).map(([file, load]) => [`/${file.slice(8, -4).replaceAll('.', '/')}`, lazy(load)]) : [];
const Cairn = lazy(() => import('./cache/Cairn.jsx')); // only needed once it's found
const MapPalettes = import.meta.env.DEV ? lazy(() => import('./pages/MapPalettes.jsx')) : null;
const GlobeColours = import.meta.env.DEV ? lazy(() => import('./pages/GlobeColours.jsx')) : null;
const FontChoices = import.meta.env.DEV ? lazy(() => import('./pages/FontChoices.jsx')) : null;
const MiscMocks = import.meta.env.DEV ? lazy(() => import('./mocks/misc/MiscMocks.jsx')) : null;
const HighlightChoices = import.meta.env.DEV ? lazy(() => import('./pages/HighlightChoices.jsx')) : null;

const ToPlaces = () => <Navigate to={{ pathname: '/places', search: useLocation().search }} replace />;

export default function App() {
  return (
    <Routes>
      {/* Misc page mocks: dev server only, with their own shell (src/mocks/misc). */}
      {import.meta.env.DEV && <Route path="/misc-mocks/:id?" element={<Suspense fallback={null}><MiscMocks /></Suspense>} />}
      {/* Where Jason adds text and photos to places; it writes to the files here, so dev server only. */}
      {LOCAL.map(([path, Page]) => <Route key={path} path={path} element={<Suspense fallback={null}><Page /></Suspense>} />)}
      {import.meta.env.DEV && <Route path="/places/edit" element={<Suspense fallback={null}><PlacesEdit /></Suspense>} />}
      <Route element={<Layout />}>
        <Route path="/" element={<Home />}>
          {/* The hidden geocache, drawn over the home page. Nothing links to it. */}
          <Route path="cache" element={<Suspense fallback={null}><Cairn /></Suspense>} />
        </Route>
        {/* "about me" is the nav word; /me stays as an alias. */}
        <Route path="/about" element={<Me />} />
        <Route path="/me" element={<Me />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogPost />} />
        <Route path="/now" element={<Now />} />
        <Route path="/now/bonus" element={<Now />} />
        <Route path="/things" element={<Things />} />
        <Route path="/places" element={<Suspense fallback={<p className="quiet">Loading the map…</p>}><PlacesWall /></Suspense>} />
        {/* The page's old addresses: links to them still land on /places, on the same place. */}
        {['/travels', '/map'].map((path) => <Route key={path} path={path} element={<ToPlaces />} />)}
        {import.meta.env.DEV && <Route path="/places/flat" element={<Suspense fallback={<p className="quiet">Loading the map…</p>}><FlatPlaces /></Suspense>} />}
        {import.meta.env.DEV && <Route path="/places/globe" element={<Suspense fallback={<p className="quiet">Loading the map…</p>}><MapPage /></Suspense>} />}
        {/* Review page for the map colours (not in the nav). */}
        {/* Colour review pages: dev server only, not on the live site. */}
        {import.meta.env.DEV && <Route path="/zoom-prototype" element={<Navigate to="/?outline" replace />} />}
        {import.meta.env.DEV && <Route path="/map-colours" element={<Suspense fallback={null}><MapPalettes /></Suspense>} />}
        {import.meta.env.DEV && <Route path="/globe-colours" element={<Suspense fallback={null}><GlobeColours /></Suspense>} />}
        {import.meta.env.DEV && <Route path="/fonts" element={<Suspense fallback={null}><FontChoices /></Suspense>} />}
        {import.meta.env.DEV && <Route path="/highlights" element={<Suspense fallback={null}><HighlightChoices /></Suspense>} />}
        <Route path="/vaisi" element={<Vaisi />} />
        {/* "involvements" is the nav word; /experience stays as an alias for old links. */}
        <Route path="/involvements" element={<Experience />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
