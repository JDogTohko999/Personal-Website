import React, { useState, useEffect } from 'react';
import { Note } from '../components/HoverNote.jsx';
import Tele from '../components/Tele.jsx';

// Inline text link that opens one or more images in a lightbox overlay.
const ImageLink = ({ children, images }) => {
  const list = Array.isArray(images) ? images : [images];
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + list.length) % list.length);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % list.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, list.length]);

  const prev = (e) => { e.stopPropagation(); setIndex((i) => (i - 1 + list.length) % list.length); };
  const next = (e) => { e.stopPropagation(); setIndex((i) => (i + 1) % list.length); };

  return (
    <>
      <button
        type="button"
        onClick={() => { setIndex(0); setOpen(true); }}
        className="text-portfolio-gold hover:underline cursor-pointer align-baseline"
      >
        {children}
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setOpen(false)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setOpen(false)}
              className="absolute -top-9 right-0 text-white/70 hover:text-white text-2xl leading-none"
              aria-label="Close"
            >
              ✕
            </button>
            <img
              src={list[index]}
              alt=""
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
            {list.length > 1 && (
              <>
                <button
                  onClick={prev}
                  className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full w-9 h-9 flex items-center justify-center text-xl"
                  aria-label="Previous"
                >
                  ‹
                </button>
                <button
                  onClick={next}
                  className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white rounded-full w-9 h-9 flex items-center justify-center text-xl"
                  aria-label="Next"
                >
                  ›
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                  {list.map((_, i) => (
                    <button
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setIndex(i); }}
                      className={`w-2 h-2 rounded-full transition-colors ${i === index ? 'bg-portfolio-gold' : 'bg-white/40'}`}
                      aria-label={`Go to image ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

// The three bills (all introduced Dec 7, 2026), then two explainers (Zvi; the Dec 21 80,000 Hours episode).
const A = ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
const bill = (id) => `https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202720280${id}`;
const CA_BILLS = (
  <>
    <A href={bill('AB1')}>AB 1</A>, <A href={bill('SB11')}>SB 11</A>, <A href={bill('SB27')}>SB 27</A>
    <br />
    <A href="https://thezvi.substack.com/p/rtfb-california-bills-ab-1-and-sb">Write-up by Zvi</A>
    <br />
    <A href="https://80000hours.org/podcast/episodes/nick-beckstead-california-ai-regulation/">80,000 Hours podcast with Nick Beckstead, a co-sponsor</A>
  </>
);
const PREDICTION = (
  <img
    className="note-chart note-chart-big" src="/now/ca-prediction.jpg" width="1218" height="944" style={{ '--ratio': 1.290 }}
    alt="Jason's Substack note: “Mobilizing in CA seems awfully prescient. I predict that in a week or two the AIS community will converge on this and start springing into action. A great piece to get (largely) caught up to speed.” It shares a Move 78 post about a week in California AI safety policy."
  />
);
const T_MINUS = (
  <><A href="https://tminusbootcamp.org">T-minus generalist bootcamp</A>. All credit to <Note text={<>aka <strong>Agent Ross</strong></>}>Roman&nbsp;Ross</Note> for making this happen.</>
);

const WRAPPED = (
  <>
    <img
      className="note-photo" src="/now/wrapped-2026.jpg" width="734" height="1300" style={{ '--ratio': 0.565, '--wide': '258px' }}
      alt="Jason's 2026 Spotify Wrapped. Top artists: Orion Sun, Sade, Erykah Badu, Labi Siffre, Kanye West. 48,960 minutes listened. Top genre: alternative hip hop."
    />
    <A href="https://open.spotify.com/playlist/37i9dQZEVXgRcP7MqVGwSQ">My top 100 songs</A>
  </>
);
const SINGLE = (
  <img
    className="note-photo note-photo-only" src="/now/wrapped-single.jpg" width="760" height="1170" style={{ '--ratio': 0.650, '--wide': '258px' }}
    alt="Spotify Wrapped: “Your sound status: Single. You like to play the field. 346 artists made their way into your listening for the first time ever. There was always a new sound catching your ear.”"
  />
);
const NEW_BIKE = (
  <>
    <span className="note-pair">
      <img src="/now/biking.jpg" width="720" height="960" alt="A BeReal of Jason riding the bike down a wet, sunny street" />
      <img src="/now/new-bike.jpg" width="957" height="960" alt="The bike: a grey single speed with drop bars, leaning against a wall" />
    </span>
    Single speed, sturdy, like-new condition
  </>
);

const NUTCRACKER = (
  <iframe
    className="note-video" src="https://www.youtube-nocookie.com/embed/BI-rgzT58k4" title="The Other Guys: Wow, What a Musical"
    allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
  />
);

export const nowEntry = {
  date: '11:17pm, 12/15/2026',
  content: (
    <>
      <p>
        I'm currently sitting in the MAIA{' '}
        <Tele word="office">
          office. <Note text="two of the most sociable and AGI-pilled people I know, such a fun — and productivity-sucking — combo 😁">Thomas and David</Note>{' '}
          are in the other room <Tele word="chatting">chatting. Whatever they're talking about probably sounds completely sci-fi to most people</Tele>
        </Tele>.
      </p>
      <p className="pt-2">
        I went to <Note text={<A href="https://www.aihorizonsforum.org">AI Horizons Forum</A>}>AIHF</Note> this past weekend. I caught up with friends and learned more about California's newly introduced <Note text={CA_BILLS}>AI&nbsp;safety&nbsp;bills</Note>. These bills seem extremely promising at first glance, and I'm now trying to scope out whether I should drop everything to help with the California advocacy efforts behind them. I hope to have written and pushed the impact case for this by <Note text="this did not happen :( -jason from the future">tomorrow&nbsp;night</Note>. I made a <Note text={PREDICTION}>bold&nbsp;prediction</Note> about this last{' '}
        <Tele word="night" after=".">night. Let's see how it ages!</Tele>
      </p>
      <p className="pt-2">
        By default, I plan to spend winter break with friends and family and then help run a <Note text={T_MINUS}>bootcamp</Note> in California.
      </p>
      <p className="pt-2 font-semibold text-portfolio-text">Some life updates</p>
      <ul className="list-disc list-outside pl-5 space-y-2">
        <li>
          I got a{' '}
          <Tele word="bike">
            bike, but it had <Note text="tube shifters and not single speed">a few</Note>{' '}
            <Tele word="problems">
              problems, so I got{' '}
              <Tele word="another" preload={['/now/biking.jpg', '/now/new-bike.jpg']}>another, and I'm <Note text={NEW_BIKE}>very, very happy</Note> with it</Tele>
            </Tele>
          </Tele>
        </li>
        <li>
          I got a{' '}
          <Tele word="Mac">
            Mac. It's been pretty awesome so{' '}
            <Tele word="far" after=".">
              far. My old laptop would die within 1 hour of being{' '}
              <Tele word="unplugged" after=".">
                unplugged. This thing lasts fucking forever. Still need to optimize shortcuts and get used to using Fn, Ctrl, Opt, and Cmd.
              </Tele>
            </Tele>
          </Tele>
        </li>
        <li>I rebuilt my <Tele word="website">website. I like it more than the old one already.</Tele></li>
        <li>I saw The Nutcracker at the Boston <Tele word="Opera">Opera, and it was <Note text={NUTCRACKER}>remarkable</Note></Tele></li>
        <li>
          Spotify{' '}
          <Tele word={<Note text={WRAPPED}>Wrapped</Note>} preload={['/now/wrapped-single.jpg']}>
            <Note text={WRAPPED}>Wrapped</Note> <Note text={SINGLE}>clocked my ass</Note>
          </Tele>
        </li>
      </ul>
    </>
  ),
};

// Earlier Nows, newest first. Each is a small link at the bottom of /now that opens in place.
export const pastNows = [
  {
    label: 'Old now, 11/15',
    date: '1:53am, 11/15/2026',
    content: (
      <>
        <p>
          I'm currently sitting with Shubs and Aidan at AIST/MAIA Workshop 2. We've been chatting about AIS fellowships.
        </p>
        <p className="pt-2">
          I'm starting to internalize the recent METR report and its implications. It sucks that we're forced to put so much faith in METR due to Anthropic redacting almost all of the load-bearing evidence in the report, but largely I trust METR. Thus my timelines have drastically shortened.
        </p>
        <p className="pt-2">
          I'll be writing and posting something in a week or two on my timelines and approach to all of this because I'll probably want to start talking to my friends and family about this.
        </p>
        <p className="pt-2 font-semibold text-portfolio-text">For those curious about wtf I'm talking about, these are the best resources:</p>
        <ul className="list-disc list-outside pl-5 space-y-2">
          <li>
            <a
              href="https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-portfolio-gold hover:underline"
            >
              The METR report
            </a>
          </li>
          <li>
            <a
              href="https://substack.com/home/post/p-223816733"
              target="_blank"
              rel="noopener noreferrer"
              className="text-portfolio-gold hover:underline"
            >
              Ajeya's post
            </a>
            {' '}(short and understandable)
          </li>
          <li>
            <a
              href="https://blog.aifutures.org/p/q35-timelines-update-looks-like-the"
              target="_blank"
              rel="noopener noreferrer"
              className="text-portfolio-gold hover:underline"
            >
              AI Futures Project timelines update
            </a>
          </li>
          <li>
            <a
              href="https://www.youtube.com/watch?v=1NHPDzpfR6Y"
              target="_blank"
              rel="noopener noreferrer"
              className="text-portfolio-gold hover:underline"
            >
              Dwarkesh Video
            </a>
          </li>
        </ul>
        <p className="pt-2 font-semibold text-portfolio-text">In other, non-AI safety, less depressing news (:</p>
        <ul className="list-disc list-outside pl-5 space-y-2">
          <li>
            I recently moved into my new place in Central.
          </li>
          <li>
            I'm hoping the Facebook Marketplace gods bless me with a reasonably priced, nicely colored, light, single speed bike so I can stop walking around Cambridge.
          </li>
          <li>
            I've also decided to start fixing my sleep schedule by waking up at 8am every day. Inspired by Roman,{' '}
            <a
              href="https://blog.dewierwan.com/p/sleep"
              target="_blank"
              rel="noopener noreferrer"
              className="text-portfolio-gold hover:underline"
            >
              Dewi
            </a>
            , and any... most normal people.
          </li>
        </ul>
      </>
    ),
  },
];
