// Qué letras (consonantes y dígrafos) hacen falta para leer un texto.
// Las vocales se dan por sabidas.

const STRIP = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const VOWELS = 'aeiouü';

export function graphemes(text) {
  const s = text.toLowerCase().replace(/[áéíóú]/g, (c) => STRIP[c]);
  const out = new Set();
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const n = s[i + 1];
    if (!/[a-zñü]/.test(c) || VOWELS.includes(c)) continue;
    if (c === 'c' && n === 'h') { out.add('CH'); i++; continue; }
    if (c === 'l' && n === 'l') { out.add('LL'); i++; continue; }
    if (c === 'r' && n === 'r') { out.add('RR'); i++; continue; }
    if (c === 'q' && n === 'u') { out.add('Q'); i++; continue; }
    if (c === 'g' && n === 'u' && 'ei'.includes(s[i + 2] || '')) { out.add('G'); i++; continue; }
    out.add(c.toUpperCase());
  }
  return [...out];
}

export function canReadWith(text, known) {
  return graphemes(text).every((g) => known.has(g));
}

/** Orden habitual de enseñanza (método silábico). */
export const TEACHING_ORDER = [
  'M', 'P', 'L', 'S', 'T', 'D', 'N', 'F', 'B', 'V', 'C', 'R', 'G', 'J',
  'Ñ', 'Z', 'H', 'Q', 'LL', 'CH', 'RR', 'Y', 'K', 'W', 'X',
];
