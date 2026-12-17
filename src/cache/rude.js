/*
  Initials the cairn won't take, and what it says instead. Used by the page (to answer at once) and by
  the server (which has the last word). Add to BLOCKED freely: letters and digits only, three at most.
*/
// Kept to things nobody's real initials are likely to be, so two-letter ones are mostly left alone.
const BLOCKED = new Set(`
  ASS AZZ ARS BUM POO PEE PIS PSS TRD SHT SHI
  FU FK FUK FUC FUQ FUX FCK FKU FUU WTF STF GTF
  SEX XXX CUM JIZ FAP TIT DIK DCK COK PNS VAG CNT KNT TWT ANL DTF 69
  HOE WHR SLT BCH WNK SUK SUX KYS KMS
  KKK NAZ NZI NIG NGR NGA FAG FGT DYK JAP KIK KYK RTD
  420 666
`.trim().split(/\s+/));
const LOOKALIKE = { 0: 'O', 1: 'I', 3: 'E', 4: 'A', 5: 'S', 7: 'T', 8: 'B' };

// A55 reads as ASS, and so on.
export const rude = (initials) => {
  const raw = String(initials || '').toUpperCase();
  const read = raw.replace(/[0134578]/g, (c) => LOOKALIKE[c] || c);
  return BLOCKED.has(raw) || BLOCKED.has(read);
};

// What someone who tries gets, followed by a link that claims to be the list.
export const REPLY = 'hahahaaaaa 😐';
// It plays on the page, in YouTube's embedded player, which starts at once and skips the ads the
// site itself runs first. href is where the link goes if it's opened in a new tab instead.
export const RULES = {
  label: 'See the banned list',
  href: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1',
  embed: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&playsinline=1',
};
