import React, { useEffect, useRef } from 'react';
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

export default function Me() {
  useTitle('About');
  const jas = useRef(null);
  useEffect(() => { new Image().src = TIMELINES_CHART; }, []); // so the chart is there as soon as it's hovered
  return (
    <>
      <h1 className="visually-hidden">About</h1>
      <div className="about">
        <div className="about-text">
          <p className="about-hello"><span>Hi!</span> Hopefully I&rsquo;m the Jason&nbsp;Chin you were trying to find.</p>
          <div className="about-rest">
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
        <Jasoning ref={jas} />
      </div>
    </>
  );
}
