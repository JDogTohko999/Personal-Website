import React, { useCallback, useState } from 'react';
import Lightbox from './Lightbox.jsx';
import { full, thumb } from './webImage.js';

/* A quiet row of small photos; each opens larger (Lightbox: Esc, arrows, focus kept inside).
   images: original paths from the data files; an .mp4 plays in the Lightbox, and webImages.json names its picture. alt names the set; alts (optional) names each. */
const isVideo = (src) => /\.mp4$/i.test(src);

export default function Photos({ images, alt, alts }) {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const name = (n) => alts?.[n] || `${alt}, ${isVideo(images[n]) ? 'video' : 'photo'} ${n + 1} of ${images.length}`;
  const step = useCallback((d) => setOpen((n) => (n + d + images.length) % images.length), [images.length]);
  return (
    <>
      <div className="photos">
        {images.map((src, n) => (
          <button
            key={src}
            type="button"
            onClick={() => setOpen(n)}
            aria-label={`${name(n)}. ${isVideo(src) ? 'Play' : 'Open larger'}.`}
          >
            <img src={thumb(src)} alt="" loading="lazy" />
            {isVideo(src) && <svg className="photos-play" viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="5" /><path d="M11 5.6v8.8l7.6-4.4z" /></svg>}
          </button>
        ))}
      </div>
      {open != null && (
        <Lightbox images={images.map(full)} index={open} alt={alt} alts={alts} onClose={close} onStep={step}>
          {isVideo(images[open]) && <video key={images[open]} src={images[open]} controls autoPlay playsInline aria-label={name(open)} />}
        </Lightbox>
      )}
    </>
  );
}
