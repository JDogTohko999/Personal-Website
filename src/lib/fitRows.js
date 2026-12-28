/*
  Lays photos out in rows that all start and end on the same two edges, uncropped and in order.
    ratios  width / height of each photo
    W       the width to fill
    row     how tall a row should be, about; most: the tallest it may be (a row that would be taller
            stops short of the right edge instead)
  Tries each number of rows, splits the photos evenly between them, and keeps the split whose rows are
  closest to `row`, avoiding rows that stop short. Returns { boxes: [{ x, y, w, h }], height }.
*/
export default function fitRows(ratios, W, { gap = 14, row = 280, most = 460 } = {}) {
  const n = ratios.length;
  if (!n || W <= 0) return { boxes: [], height: 0 };
  const sum = [0];
  ratios.forEach((r) => sum.push(sum[sum.length - 1] + r));
  let best = null;
  for (let rows = 1; rows <= n; rows += 1) {
    // cost[r][e]: the least uneven way to put the first e photos in r rows (n is small)
    const cost = [Array(n + 1).fill(Infinity)];
    const cut = [[]];
    cost[0][0] = 0;
    for (let r = 1; r <= rows; r += 1) {
      cost.push(Array(n + 1).fill(Infinity));
      cut.push([]);
      for (let e = r; e <= n; e += 1) {
        for (let b = r - 1; b < e; b += 1) {
          const c = cost[r - 1][b] + (sum[e] - sum[b] - sum[n] / rows) ** 2;
          if (c < cost[r][e]) { cost[r][e] = c; cut[r][e] = b; }
        }
      }
    }
    const runs = [];
    for (let r = rows, e = n; r > 0; r -= 1) { const b = cut[r][e]; runs.unshift([b, e]); e = b; }
    const heights = runs.map(([b, e]) => (W - gap * (e - b - 1)) / (sum[e] - sum[b]));
    const off = heights.reduce((t, h) => t + Math.abs(Math.log(h / row)) + (h > most ? 1 : 0), 0) / rows;
    if (!best || off < best.off) best = { off, runs, heights: heights.map((h) => Math.min(h, most)) };
  }
  const boxes = [];
  let y = 0;
  best.runs.forEach(([b, e], i) => {
    const h = best.heights[i];
    let x = 0;
    for (let k = b; k < e; k += 1) { boxes.push({ x, y, w: ratios[k] * h, h }); x += ratios[k] * h + gap; }
    y += h + gap;
  });
  return { boxes, height: y - gap };
}
