/*
  Shuffles a wall of pieces without big clumps of one kind. "Next to" means as seen on screen: above, below, or
  beside in the next column. Songs never gather in more than twos; other kinds are kept as spread out as they can be.

    pieces    [{ type, … }]
    height    (piece) => its height on screen, gap below included
    columns   how many columns the wall has now
*/
const TOUCH = 20; // px two neighbours in different columns must share before they count as side by side

// Where the browser's balanced columns put each piece: the shortest columns that hold them all, filled in order.
export function place(heights, columns) {
  const fill = (limit) => {
    const spots = [];
    let col = 0;
    let y = 0;
    for (const h of heights) {
      if (y && y + h > limit) { col += 1; y = 0; }
      spots.push({ col, top: y, bottom: y + h });
      y += h;
    }
    return spots;
  };
  let lo = Math.max(...heights);
  let hi = heights.reduce((a, b) => a + b, 0);
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    if (fill(mid).at(-1).col < columns) hi = mid; else lo = mid;
  }
  return fill(hi);
}

// The size of every group of touching pieces of one kind: [[type, size], …]
export function clumps(pieces, heights, columns) {
  const spots = place(heights, columns);
  const seen = new Set();
  const groups = [];
  const touch = (i, j) => {
    const [a, b] = [spots[i], spots[j]];
    if (a.col === b.col) return Math.abs(i - j) === 1;
    return Math.abs(a.col - b.col) === 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > TOUCH;
  };
  pieces.forEach((p, i) => {
    if (seen.has(i)) return;
    const group = [i]; // a row of albums counts as that many songs, so other songs keep away from it
    seen.add(i);
    for (const at of group) {
      pieces.forEach((q, j) => { if (!seen.has(j) && q.type === p.type && touch(at, j)) { seen.add(j); group.push(j); } });
    }
    groups.push([p.type, group.reduce((n, k) => n + (pieces[k].albums?.length || 1), 0)]);
  });
  return groups;
}

const cost = (pieces, height, columns) => clumps(pieces, pieces.map(height), columns)
  .reduce((sum, [type, size]) => sum + (size > 2 ? (size - 2) ** 2 * (type === 'music' ? 100 : 1) : 0), 0);

export default function shuffleWall(pieces, height, columns) {
  const a = [...pieces];
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  for (let i = a.length - 1; i > 0; i -= 1) swap(i, Math.floor(Math.random() * (i + 1)));
  // Then trade places at random, keeping each trade that does not make the clumps worse.
  let now = cost(a, height, columns);
  for (let n = 0; now && n < 1500; n += 1) {
    const i = Math.floor(Math.random() * a.length);
    const j = Math.floor(Math.random() * a.length);
    if (a[i].type === a[j].type) continue;
    swap(i, j);
    const next = cost(a, height, columns);
    if (next <= now) now = next; else swap(i, j);
  }
  return a;
}
