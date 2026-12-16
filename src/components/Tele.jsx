import React, { useEffect, useRef, useState } from 'react';

/* Telescopic text (the idea is from randyxchang.com/now): click the word and the sentence grows
   in place.  <Tele word="timelines">timelines until TED-AI</Tele>
   `preload`: pictures the opened text will need, fetched on click.
   `after`: sits right behind the word until it's clicked, without being part of the click. */
export default function Tele({ word, after, preload = [], children }) {
  const [open, setOpen] = useState(false);
  const more = useRef(null);
  // The button is gone once opened, so keep keyboard focus at the same spot in the sentence.
  useEffect(() => { if (open) more.current?.focus({ preventScroll: true }); }, [open]);
  if (open) return <span className="tele-more" ref={more} tabIndex={-1}>{children}</span>;
  // `word` can itself be a Note (hover for the note, click to grow). React sends clicks in that note's
  // pop-up here too, so only count the ones on the word.
  const onWord = (e) => e.currentTarget.contains(e.target);
  const grow = () => { preload.forEach((src) => { new Image().src = src; }); setOpen(true); };
  return (
    <>
      {/* A span, not a <button>: buttons can't wrap across lines, and this can be a phrase. */}
      <span
        role="button" tabIndex={0} className="tele" aria-expanded={false} onClick={(e) => { if (onWord(e)) grow(); }}
        onKeyDown={(e) => { if (!onWord(e)) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); grow(); } }}
      >
        {word}
      </span>
      {after}
    </>
  );
}
