// Generadores de retos para los juegos. Funciones puras: reciben el material
// ya filtrado por sus letras y devuelven los datos de un reto.
import { pickDistinct, randomFrom, shuffle } from './random.js';

const plain = (s) => s.normalize('NFD').replace(/́/g, '').normalize('NFC').toLowerCase();

/** Palabras parecidas: misma longitud, misma inicial, mismas letras en su sitio. */
export function closestWords(target, pool, n) {
  const a = target.text;
  const score = (b) => {
    let x = (a.length === b.length ? 3 : 0) + (a[0] === b[0] ? 2 : 0) + (a.at(-1) === b.at(-1) ? 1 : 0);
    for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) x++;
    return x + Math.random();
  };
  return pool.filter((w) => w.text !== a)
    .map((w) => ({ w, v: score(w.text) }))
    .sort((x, y) => y.v - x.v).slice(0, n).map((x) => x.w);
}

/** Sílabas que se parecen a otra (misma consonante o misma vocal): distractores con sentido. */
export function similarSyllables(target, pool, n) {
  const t = plain(target);
  const others = [...new Set(pool.map(plain))].filter((s) => s !== t);
  const near = others.filter((s) => s[0] === t[0] || s.at(-1) === t.at(-1));
  const picked = pickDistinct(near, n, (x) => x);
  if (picked.length < n) picked.push(...pickDistinct(others, n - picked.length, (x) => x, picked));
  return picked;
}

/** ¿Qué sílaba falta? Una palabra con hueco y 4 opciones. */
export function missingRound(words, syllables, prevKey) {
  const w = randomFrom(words.filter((x) => x.text !== prevKey && x.syllables.length >= 2));
  const hole = Math.floor(Math.random() * w.syllables.length);
  const answer = w.syllables[hole];
  const fromWords = words.flatMap((x) => x.syllables);
  const distractors = similarSyllables(answer, [...syllables, ...fromWords], 3)
    .filter((d) => plain(d) !== plain(answer));
  return { word: w, hole, answer, options: shuffle([answer, ...distractors]) };
}

/** Construye la palabra: sus sílabas desordenadas + una que sobra. */
export function buildRound(words, syllables, prevKey) {
  const w = randomFrom(words.filter((x) => x.text !== prevKey && x.syllables.length >= 2 && x.syllables.length <= 4));
  const inWord = new Set(w.syllables.map(plain));
  const [extra] = similarSyllables(w.syllables[0], syllables, 6).filter((s) => !inWord.has(plain(s)));
  const chips = [...w.syllables, ...(extra ? [extra] : [])].map((text, id) => ({ id, text }));
  return { word: w, chips: shuffle(chips), placed: Array(w.syllables.length).fill(null) };
}

/** Escucha y toca: primero sílabas, luego (si hay material) palabras parecidas. */
export function listenRound(index, { syllables, words, vowelsOnly }, prevKey) {
  if (vowelsOnly) {
    const v = randomFrom(['a', 'e', 'i', 'o', 'u'].filter((x) => x !== prevKey));
    return { kind: 'vowel', answer: v, options: ['a', 'e', 'i', 'o', 'u'] };
  }
  if (index >= 2 && words.length >= 4) {
    const w = randomFrom(words.filter((x) => x.text !== prevKey));
    return { kind: 'word', answer: w.text, word: w, options: shuffle([w.text, ...closestWords(w, words, 3).map((x) => x.text)]) };
  }
  const s = randomFrom(syllables.filter((x) => x !== prevKey));
  return { kind: 'syllable', answer: s, options: shuffle([s, ...similarSyllables(s, syllables, 3)]) };
}

/** ¿Verdad o mentira? */
export function truthRound(statements, prevKey) {
  const [emoji, yes, no] = randomFrom(statements.filter((x) => x[0] !== prevKey));
  const isTrue = Math.random() < 0.5;
  return { key: emoji, emoji, text: isTrue ? yes : no, isTrue };
}
