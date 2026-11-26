// Separación silábica ortográfica del español.
// Reglas: dígrafos (ch, ll, rr, qu, gu+e/i) son una sola consonante;
// diptongos con vocal débil sin tilde; hiato entre vocales fuertes;
// grupos inseparables (bl, br, cl, cr, dr, fl, fr, gl, gr, kl, kr, pl, pr, tr).

const VOWELS = 'aeiouáéíóúü';
const STRONG = new Set(['a', 'e', 'o', 'á', 'é', 'ó', 'í', 'ú']);

const isVowel = (c) => !!c && VOWELS.includes(c);

export function tokenize(word) {
  const lc = word.toLowerCase();
  const units = [];
  let i = 0;
  while (i < lc.length) {
    const c = lc[i];
    const n = lc[i + 1];
    const n2 = lc[i + 2];
    let len = 1;
    let type = 'C';
    if ((c === 'c' && n === 'h') || (c === 'l' && n === 'l') || (c === 'r' && n === 'r')) len = 2;
    else if (c === 'q' && n === 'u') len = 2;
    else if (c === 'g' && n === 'u' && n2 && 'eéií'.includes(n2)) len = 2;
    else if (isVowel(c)) type = 'V';
    // «y» suena como vocal al final de sílaba: rey, muy, hoy.
    else if (c === 'y' && i > 0 && isVowel(lc[i - 1]) && !isVowel(n)) type = 'V';
    units.push({
      text: word.slice(i, i + len),
      lc: lc.slice(i, i + len),
      type,
      strong: type === 'V' && STRONG.has(c),
    });
    i += len;
  }
  return units;
}

function isCluster(a, b) {
  if (b.lc === 'l') return ['b', 'c', 'f', 'g', 'k', 'p'].includes(a.lc);
  if (b.lc === 'r') return ['b', 'c', 'd', 'f', 'g', 'k', 'p', 't'].includes(a.lc);
  return false;
}

export function syllabify(word) {
  if (!word) return [];
  const units = tokenize(word);
  const nuclei = [];
  units.forEach((u, k) => {
    if (u.type !== 'V') return;
    const last = nuclei[nuclei.length - 1];
    const hiatus = k > 0 && units[k - 1].strong && u.strong;
    if (last && last[1] === k - 1 && !hiatus) last[1] = k;
    else nuclei.push([k, k]);
  });
  if (nuclei.length <= 1) return [word];

  const cuts = [];
  for (let n = 0; n < nuclei.length - 1; n++) {
    const a = nuclei[n][1] + 1;
    const b = nuclei[n + 1][0];
    const cons = units.slice(a, b);
    let cut;
    if (cons.length === 0) cut = b;
    else if (cons.length === 1) cut = a;
    else if (cons.length === 2) cut = isCluster(cons[0], cons[1]) ? a : a + 1;
    else if (cons.length === 3) cut = isCluster(cons[1], cons[2]) ? a + 1 : a + 2;
    else cut = a + 2;
    cuts.push(cut);
  }

  const out = [];
  let start = 0;
  for (const cut of cuts) {
    out.push(units.slice(start, cut).map((u) => u.text).join(''));
    start = cut;
  }
  out.push(units.slice(start).map((u) => u.text).join(''));
  return out;
}

/** Separa una frase: devuelve [{word, syllables}] conservando la puntuación pegada. */
export function syllabifyPhrase(text) {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => ({ word, syllables: syllabify(word) }));
}

const SIMPLE_SYLLABLE = /^(ch|ll|rr|qu|gu|gü|[bcdfghjklmnñprstvwxyz])?[aeiouáéíóú]$/i;
export const isSimpleSyllable = (s) => SIMPLE_SYLLABLE.test(s);
export const isSimpleWord = (w) => syllabify(w).every(isSimpleSyllable);
