import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Note } from '../components/HoverNote.jsx';
import Jasoning from '../components/Jasoning.jsx';
import Tele from '../components/Tele.jsx';
import useTitle from '../lib/useTitle.js';

/* About me (/about, alias /me). Jason's own words (Nov 2026): a hello, the AI safety bit, and a
   list of non-AI-safety things he enjoys, with Jason-ing beside it. "sacking" spins Jason-ing
   onto the sacking photo. No visible page title; the h1 is for screen readers only. */
const ext = { target: '_blank', rel: 'noopener noreferrer' };
const A = ({ href, children }) => <a href={href} {...ext}>{children}</a>;
const TIMELINES_CHART = '/about/aifp-timelines-to-ted-ai.jpg';
// TED-AI's note; "AIFP's timelines" inside it has a note of its own, the chart.
const chart = (
  <img
    className="note-chart" src={TIMELINES_CHART} width="1000" height="525"
    alt="Chart: the AI Futures Project forecasters' dates for Top-Expert-Dominating AI, April 2025 to November 2026. They drift later, then converge on September 2027 to September 2028."
  />
);
const TED_AI = (
  <>
    Top-Expert-Dominating AI. AI that is at or above the level of the best human expert at almost all
    cognitive tasks. <Note text={chart}>AIFP&rsquo;s timelines</Note>
  </>
);
// [site, Jason's personal best (shown in parentheses after the link)]
const GAMES = [['krillion.io', 520], ['maptap.gg', 989], ['eraly.io'], ['dailyorbs.com']];

// Jason's own pen-drawn arrow (Dec 2026). It grows out of the hello's period, just after the page opens: round a loop,
// to the photo. "near" is his drawing, a bit bigger and tilted up; "far" keeps the loop and stretches the tail, for when the line wraps; "down" is it
// turned to point at the photo below, on phones. Each is [name, line, tip x, tip y, angle of the tip, tilt].
const LOOP = 'M1.5 1.5 C1.5 2.0, 1.5 3.5, 1.7 4.4 C1.8 5.4, 2.1 6.3, 2.4 7.2 C2.7 8.1, 3.0 9.0, 3.4 9.8 C3.8 10.7, 4.2 11.6, 4.8 12.3 C5.4 13.0, 6.1 13.8, 7.0 14.1 C7.8 14.5, 9.0 14.6, 9.8 14.4 C10.5 14.2, 11.4 13.5, 11.6 12.9 C11.9 12.2, 11.7 11.1, 11.1 10.6 C10.6 10.2, 9.3 10.1, 8.5 10.2 C7.7 10.3, 6.8 10.6, 6.3 11.2 C5.9 11.9, 5.8 13.0, 5.6 13.9 C5.5 14.8, 5.4 15.9, 5.6 16.7 C5.8 17.6, 6.4 18.5, 7.0 19.2';
const NEAR = ['near', 'M1.5 1.5 C1.8 2.1, 2.6 4.1, 3.4 5.1 C4.1 6.3, 5.0 7.3, 5.9 8.3 C6.8 9.3, 7.7 10.2, 8.7 11.0 C9.7 12.0, 10.7 12.9, 11.9 13.4 C13.0 14.0, 14.4 14.6, 15.7 14.5 C17.0 14.5, 18.6 14.0, 19.5 13.3 C20.2 12.6, 21.0 11.2, 20.9 10.3 C20.9 9.3, 20.0 8.0, 19.0 7.7 C18.1 7.4, 16.4 8.1, 15.4 8.6 C14.4 9.2, 13.5 10.1, 13.2 11.2 C13.0 12.3, 13.5 13.8, 13.8 15.0 C14.2 16.2, 14.7 17.7, 15.4 18.6 C16.2 19.6, 17.4 20.5, 18.6 21.0 C19.7 21.7, 21.1 22.2, 22.3 22.4 C23.7 22.7, 25.1 22.7, 26.4 22.6 C27.6 22.7, 28.5 22.4, 30.3 22.2 C32.1 22.0, 36.3 21.5, 37.5 21.5', 37.5, 21.5, 1];
const DOWN = ['down', 'M2.0 2.9 C3.2 3.0, 6.8 3.0, 9.1 3.5 C11.3 4.1, 13.5 5.1, 15.6 6.1 C17.8 7.0, 19.9 8.0, 22.0 9.4 C24.0 10.7, 26.1 12.3, 27.9 14.4 C29.6 16.5, 31.4 19.0, 32.3 21.9 C33.1 24.8, 33.5 29.0, 33.0 31.6 C32.5 34.4, 30.8 37.4, 29.3 38.1 C27.8 39.0, 25.0 38.3, 23.9 36.5 C22.9 34.7, 22.7 29.9, 22.9 27.1 C23.2 24.4, 23.9 21.3, 25.4 19.7 C26.8 18.0, 29.5 17.7, 31.7 17.3 C33.9 17.0, 36.5 16.5, 38.6 17.3 C40.7 18.0, 42.7 20.0, 44.5 21.9 C46.3 23.9, 48.0 26.4, 49.3 29.1 C50.6 31.8, 51.6 34.9, 52.5 38.0 C53.4 41.0, 53.7 42.9, 54.7 47.4 C55.6 51.8, 57.8 61.6, 58.4 64.5', 58.4, 64.5, 72];
const far = (w) => ['far', `${LOOP} C16 26, ${w * 0.43} 26, ${w - 2} 12`, w - 2, 12, -14, 'rotate(-7 1.5 1.5)'];
function HelloArrow({ onLand }) {
  const box = useRef(null);
  const [w, setW] = useState(140);
  useLayoutEffect(() => {
    const el = box.current;
    const fit = () => { if (el.clientWidth) setW(el.clientWidth); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [NEAR, far(w), DOWN].map(([name, line, x, y, turn, tilt]) => (
    <span key={name} ref={name === 'far' ? box : null} className={`hello-arrow hello-arrow-${name}`} aria-hidden="true">
      <svg width="1" height="1">
        <g transform={tilt}>
          <path className="hello-line" pathLength="1" d={line} />
          <path className="hello-head" onAnimationEnd={onLand} pathLength="1" d="M-6 -4.6 L0 0 L-5.4 4.8" transform={`translate(${x} ${y}) rotate(${turn})`} />
        </g>
      </svg>
    </span>
  ));
}

export default function Me() {
  useTitle('About');
  const jas = useRef(null);
  // The bio and list fade in once the first spin has landed (Jason); at once if motion is reduced, and after 8s whatever happens.
  const [landed, setLanded] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const onLand = useCallback(() => setLanded(true), []);
  useEffect(() => { const t = setTimeout(onLand, 8000); return () => clearTimeout(t); }, [onLand]);
  useEffect(() => { new Image().src = TIMELINES_CHART; }, []); // so the chart is there as soon as it's hovered
  return (
    <>
      <h1 className="visually-hidden">About</h1>
      <div className="about">
        <div className="about-text">
          <p className="about-hello">
            <span>Hi!</span>{' '}
            <span>Hopefully the Jason Chin</span>{' '}
            <span className="about-hello-end">you were trying to find is me.<HelloArrow onLand={() => jas.current?.arrowLanded()} /></span>
          </p>
          <div className={`about-rest${landed ? ' is-in' : ''}`}>
            <p className="about-bio">
              I&rsquo;m a recent <Note text="UVA &rsquo;26, Go Hoos!">grad</Note> living in Boston working on{' '}
              <A href="https://80000hours.org/ai/">AI safety</A>{' '}
              <A href="https://80000hours.org/career-reviews/ai-safety-fieldbuilding/">field-building</A>. I discovered AI safety rather{' '}
              <Note text="half listening to a podcast while cementing a stone wall on a homestead in rural Spain">fortuitously</Note>{' '}
              in July 2025 and soon thereafter got heavily <Link to="/involvements">involved</Link>, mostly in
              the early-career talent ecosystem. <Link to="/now">Now</Link> I&rsquo;m trying to reason about (and potentially reorient to) shorter{' '}
              <Tele word="timelines">timelines until <Note text={TED_AI}>TED-AI</Note>, the implications of which I expect will
              massively change society</Tele>.
            </p>
            <p>Here are some non-AI safety things I enjoy in no particular order:</p>
            <ul className="enjoy">
              <li>
                <details className="enjoy-more">
                  <summary>daily games</summary>
                  <ul>
                    {GAMES.map(([g, pb]) => <li key={g}><A href={`https://${g}`}>{g}</A>{pb && ` (pb ${pb})`}</li>)}
                  </ul>
                </details>
              </li>
              <li>
                <A href="https://www.last.fm/user/JDogTohko999/listening-report/year">music</A> and{' '}
                <A href="https://letterboxd.com/JDogTohko999/">movies</A>
              </li>
              <li>
                <button type="button" className="word enjoy-spin" onClick={() => jas.current?.spinTo('sacking')}>
                  sacking
                </button>
              </li>
              <li>hiking, backpacking, camping, etc (being in the backcountry)</li>
              <li>slop bowls</li>
              <li>obtaining books wayyy faster than I read them</li>
              <li>single speed bikes</li>
              <li>climbing</li>
              <li>more <Link to="/things">things</Link></li>
            </ul>
          </div>
        </div>
        <Jasoning ref={jas} onLand={onLand} />
      </div>
    </>
  );
}
