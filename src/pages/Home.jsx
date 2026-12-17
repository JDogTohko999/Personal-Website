import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { profile } from '../data/profile.jsx';
import SkyNav from '../components/SkyNav.jsx';
import SocialIcons from '../components/SocialIcons.jsx';
import useHomeZoom from '../components/useHomeZoom.jsx';
import { Stones, topOf, useCairn } from '../cache/useCairn.jsx';
import useTitle from '../lib/useTitle.js';

/*
  The home page is the photograph. In the open sky, top-left, a caption: the name and the tiny
  lowercase links, with small account icons right under the name. Nothing else (Jason dropped
  the one-liner). The hiker and the ridge stay
  untouched. The intro and Jason-ing live on /about; work and achievements on /involvements.
*/
export default function Home() {
  const go = useNavigate();
  const inCache = useLocation().pathname.startsWith('/cache'); // the hidden geocache, drawn over this page
  useTitle(inCache ? 'You found it' : '');
  const cairn = useCairn(); // the stones visitors have left, drawn on the saddle too
  const [tucked, setTucked] = useState(false);
  // Click Jason on the saddle and the photo zooms out, until the cairn shows.
  const { layer, rise, frame } = useHomeZoom({
    onCairn: () => go('/cache'), onCairnNear: cairn.load, cairnTop: topOf(cairn.stones),
    children: <Stones list={cairn.stones} art={cairn.art} />,
  });
  return (
    <main id="content" className="home">
      <div inert={inCache ? '' : undefined}>{layer}</div>
      <div className="caption veil" data-away={(inCache && !tucked) || undefined} inert={inCache ? '' : undefined} style={rise ? { translate: `0 ${rise}px` } : undefined}>
        <h1 className="caption-name">{profile.name}</h1>
        <SocialIcons className="socials--name" />
        <SkyNav className="sky-nav-stack" />
      </div>
      <Outlet context={{ frame, cairn, setTucked }} />
    </main>
  );
}
