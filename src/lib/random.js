export const randomFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

/** Fisher–Yates: mezcla sin sesgo (sort(() => Math.random() - .5) está sesgado). */
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pickDistinct(pool, count, keyFn, exclude = []) {
  const seen = new Set(exclude);
  const out = [];
  for (const item of shuffle(pool)) {
    const k = keyFn(item);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(item);
    if (out.length === count) break;
  }
  return out;
}

/** Muestra ponderada sin repetición. */
export function weightedSample(items, count, weightFn) {
  const pool = items.map((item) => ({ item, w: Math.max(0.05, weightFn(item)) }));
  const out = [];
  while (out.length < count && pool.length) {
    const total = pool.reduce((s, p) => s + p.w, 0);
    let r = Math.random() * total;
    let idx = 0;
    while (idx < pool.length - 1 && r >= pool[idx].w) { r -= pool[idx].w; idx++; }
    out.push(pool.splice(idx, 1)[0].item);
  }
  return out;
}
