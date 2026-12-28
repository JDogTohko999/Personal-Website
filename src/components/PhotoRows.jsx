import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Lightbox from './Lightbox.jsx';
import { full, thumb } from './webImage.js';
import fitRows from '../lib/fitRows.js';

/* Every photo of a set at once, large and uncropped, in rows that fill the width (lib/fitRows.js). Each opens in the
   Lightbox; an .mp4 plays there. captions (optional, { src: text }) show when a photo is pointed at, and under it in
   the Lightbox, where [words](address) is a link. behind (optional, { src: { src, alt } }) is a second picture that
   peeks out from behind a photo when it is pointed at, and opens on its own. twins (optional, { src: { youtube, alt } })
   is a YouTube video joined to a photo's right side: one tile and one caption, and each half opens. onReady runs once the photos have their places. */
const isVideo = (src) => /\.mp4$/i.test(src);
const still = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/;
const plain = (text) => text.replace(new RegExp(LINK, 'g'), '$1');
const linked = (text) => text.split(new RegExp(LINK, 'g')).map((bit, n, all) => (n % 3 === 0 ? bit : n % 3 === 1 ? <a key={n} href={all[n + 1]} target="_blank" rel="noopener noreferrer">{bit}</a> : null));
const Play = () => <svg className="photos-play" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" /><path d="M11 5.6v8.8l7.6-4.4z" /></svg>;
const shapes = new Map(); // src -> width / height, read from the small copies

export default function PhotoRows({ images, alt, captions, behind, twins, onReady }) {
  const box = useRef(null);
  const [w, setW] = useState(0);
  const [, redraw] = useState(0);
  const [open, setOpen] = useState(null); // a place in `items`
  const [extra, setExtra] = useState(null); // the picture from behind a photo, opened
  const key = images.join();

  useLayoutEffect(() => {
    const read = () => setW(box.current.clientWidth);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    let live = true;
    images.filter((src) => !shapes.has(src)).forEach((src) => {
      const img = new Image();
      const done = (shape) => { shapes.set(src, shape); if (live) redraw((n) => n + 1); };
      img.onload = () => done(img.naturalWidth / img.naturalHeight || 1);
      img.onerror = () => done(1);
      img.src = thumb(src);
    });
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = w > 0 && images.every((src) => shapes.has(src));
  const small = w < 520;
  const twinShape = small ? 1 : 16 / 9; // on a phone the video's picture is cropped, so the pair isn't tiny
  const laid = ready ? fitRows(images.map((src) => shapes.get(src) + (twins?.[src] ? twinShape : 0)), w, { gap: small ? 10 : 14, row: small ? 210 : 280, most: 460 }) : null;
  useLayoutEffect(() => { if (ready) onReady?.(); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => { setOpen(null); setExtra(null); }, []);
  // What the Lightbox steps through: every photo, and each joined video after its photo.
  const items = images.flatMap((src) => (twins?.[src] ? [{ src }, { src, ...twins[src] }] : [{ src }]));
  const step = useCallback((d) => setOpen((n) => (n + d + items.length) % items.length), [items.length]);
  const now = items[open];
  const name = (n) => `${alt}, ${isVideo(images[n]) ? 'video' : 'photo'} ${n + 1} of ${images.length}${captions?.[images[n]] ? `: ${plain(captions[images[n]])}` : ''}`;
  return (
    <>
      <div ref={box} className="photo-rows" style={{ height: laid ? laid.height : '24rem' }}>
        {laid?.boxes.map((b, n) => {
          const src = images[n];
          const under = behind?.[src];
          const twin = twins?.[src];
          return (
            <div key={src} className="photo-spot" style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
              <button type="button" className="photo-front" style={twin && { width: `${(100 * shapes.get(src)) / (shapes.get(src) + twinShape)}%` }} onClick={() => setOpen(items.findIndex((it) => it.src === src))} aria-label={`${name(n)}. ${isVideo(src) ? 'Play' : 'Open larger'}.`}>
                {/* The small copy shows at once, and the large one lands on it. */}
                <img src={isVideo(src) ? thumb(src) : full(src)} alt="" decoding="async" style={{ backgroundImage: `url("${thumb(src)}")` }} />
                {isVideo(src) && <Play />}
              </button>
              {under && <button type="button" className="photo-behind" onClick={() => setExtra(under)} aria-label={`${under.alt}. Open larger.`}><img src={thumb(under.src)} alt="" /></button>}
              {twin && (
                <button type="button" className="photo-twin" style={{ width: `${(100 * twinShape) / (shapes.get(src) + twinShape)}%` }} onClick={() => setOpen(items.findIndex((it) => it.src === src) + 1)} aria-label={`${twin.alt}. Play.`}>
                  <img src={still(twin.youtube)} alt="" decoding="async" />
                  <Play />
                </button>
              )}
              {captions?.[src] && <span className="things-cap" aria-hidden="true"><span>{plain(captions[src])}</span></span>}
            </div>
          );
        })}
      </div>
      {now && (
        <Lightbox images={items.map((it) => (it.youtube ? still(it.youtube) : full(it.src)))} index={open} alt={alt} caption={captions?.[now.src] && linked(captions[now.src])} onClose={close} onStep={step}>
          {now.youtube && (
            <iframe
              key={now.youtube} className="lightbox-youtube" src={`https://www.youtube-nocookie.com/embed/${now.youtube}?autoplay=1`} title={now.alt} style={{ '--ratio': 16 / 9 }}
              allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
            />
          )}
          {!now.youtube && isVideo(now.src) && <video key={now.src} src={now.src} controls autoPlay playsInline aria-label={name(images.indexOf(now.src))} />}
        </Lightbox>
      )}
      {extra && <Lightbox images={[full(extra.src)]} index={0} alt={extra.alt} onClose={close} />}
    </>
  );
}
