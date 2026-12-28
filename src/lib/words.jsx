import React, { Fragment } from 'react';
import { Link } from 'react-router-dom';

/* Captions and descriptions in places.json may have [words](address) for a link and *word* for italics.
   linked: with both; styled: the italics only; plain: just the words. An address starting with / is a page of this site. */
const LINK = /\[([^\]]+)\]\(([^)\s]+)\)/g;
const unlink = (text) => text.replace(LINK, '$1');

export const plain = (text) => unlink(text).replace(/\*([^*]+)\*/g, '$1');
export const styled = (text) => unlink(text).split(/\*([^*]+)\*/).map((bit, n) => (n % 2 ? <em key={n}>{bit}</em> : bit));
export const linked = (text) => text.split(LINK).map((bit, n, all) => {
  if (n % 3 === 0) return <Fragment key={n}>{styled(bit)}</Fragment>;
  if (n % 3 === 2) return null; // the address, used with its words
  const to = all[n + 1];
  return to.startsWith('/') ? <Link key={n} to={to}>{bit}</Link> : <a key={n} href={to} target="_blank" rel="noopener noreferrer">{bit}</a>;
});
