import React from 'react';
import { Link, useParams } from 'react-router-dom';
import Albums from './Albums.jsx';
import Board from './Board.jsx';
import Gallery from './Gallery.jsx';
import Gallery2 from './Gallery2.jsx';
import Index from './Index.jsx';
import Play from './Play.jsx';
import Shell from './Shell.jsx';
import Songs from './Songs.jsx';
import Trail from './Trail.jsx';

/* /misc-mocks: the list of mocks, plus what friends' sites do. /misc-mocks/<id>: one mock. */
const PAGES = { gallery: Gallery, 'gallery-2': Gallery2, index: Index, board: Board, trail: Trail, songs: Songs, play: Play, albums: Albums };

const ABOUT = [
  ['gallery-2', 'Gallery 2', 'Evie’s and Christine’s together. From Christine: four tight columns, pictures with no frame and a caption only when pointed at, small cards for songs and writing, and a shuffle. From Evie: a different card per type, and friends’ sites as tags, here below the wall.'],
  ['gallery', 'Gallery', 'Evie’s page in this site’s fonts and colours. Friends’ sites in a row of tags, then one wall of cards in three columns. Songs, videos, art and writing each have their own kind of card.'],
  ['index', 'Index', 'The same sheet as every other page, with a section per type. Pointing at a line shows that piece in the sky beside it. On a phone it opens under the line.'],
  ['board', 'Bulletin board', 'A cork board: ticket stubs for songs, film strips for videos, prints held up with tape, pinned paper for writing, and the globe on its own sheet. The pieces can be dragged, opened, or sorted by type.'],
  ['trail', 'Trail', 'Scrolling walks along a ridge from morning to night, one stretch per type: signposts, screens, framed prints, reading boards, then the globe as the moon.'],
];

const SEEN = [
  ['Anastasia', 'https://anastasiakwei.github.io/favorites', 'A tab per type. Art can be shown as a gallery, at true relative size, or hung along a museum wall that scrolls sideways.'],
  ['Christine', 'https://christinecorry.com/scrapbook/', 'A scrapbook of loose photos with a shuffle button.'],
  ['Helena', 'https://helenatran.com/misc', 'Her own drawings scattered on the page, each one a link. They lead to a gallery, a friends page and a guestbook.'],
  ['Coby', 'https://coby.lk/', 'An “art hoard” that unfolds on the home page and mixes poems, paintings and scores.'],
  ['Lexi', 'https://kognise.dev/', 'One long page by interest: airplanes, music, movies and books, with photos in between.'],
  ['Zack', 'https://oddsandends.zackyona.net/', 'Laid out like a newspaper front page, with named sections.'],
  ['Rocio', 'https://rociopv.com/', 'A bookshelf, and a link that opens a random account from the ones Rocio follows.'],
  ['Anaya', 'https://anayamandal.com/interests', 'A page of interests and a separate page for current reading.'],
  ['Harshul', 'https://harshul.org/', 'Small creatures hidden in a photo, each one a link.'],
  ['Yuval', 'https://yuvalamit2.github.io/miscellany/index.html', 'A plain list of links with a sentence on each.'],
];

export default function MiscMocks() {
  const { id } = useParams();
  const Page = PAGES[id];
  if (Page) return <Page key={id} />;
  return (
    <Shell title="Misc mocks">
      <div className="sheet">
        <main id="content" className="column mm-list" tabIndex={-1}>
          <h1 className="page-title">Misc mocks</h1>
          <p>All five hold the same twelve pieces. The songs, art, writing and one video are placeholders. The canvassing clip and the globe are yours.</p>
          {ABOUT.map(([to, name, text]) => (
            <section key={to}><h2><Link to={`/misc-mocks/${to}`}>{name}</Link></h2><p>{text}</p></section>
          ))}
          <h2 className="mm-seen">What other sites do</h2>
          <p>From the 28 sites Evie links, and a few those link to. None of this is in the mocks unless it is described above.</p>
          <dl>
            {SEEN.map(([name, href, text]) => <div key={name}><dt><a href={href} target="_blank" rel="noopener noreferrer">{name}</a></dt><dd>{text}</dd></div>)}
          </dl>
        </main>
      </div>
    </Shell>
  );
}
