// Qué se puede leer con las letras que ya conoce.
import { BASIC_SYLLABLES, COMPLEX_CATEGORIES, VOWELS } from '../data/syllables.js';
import { WORD_LIST } from '../data/words.js';
import { phrasesFor } from '../data/phrases.js';
import { canReadWith } from './graphemes.js';
import { isSimpleWord, syllabify } from './syllabify.js';

const stripPunct = (w) => w.replace(/[¿?¡!.,;:«»"]/g, '');

export function readableBy(settings) {
  const known = new Set(settings.knownLetters);
  const name = (settings.childName || '').toLowerCase();
  const word = (w) => {
    const clean = stripPunct(w);
    if (!clean) return true;
    if (name && clean.toLowerCase() === name) return true; // su nombre lo reconoce
    return canReadWith(clean, known) && (settings.includeComplex || isSimpleWord(clean));
  };
  return { known, word, phrase: (p) => p.split(/\s+/).every(word) };
}

export const wordItem = ({ word, emoji }) => ({
  key: `w:${word}`, kind: 'word', text: word, syllables: syllabify(word), emoji,
});

export function buildPools(settings) {
  const can = readableBy(settings);
  const syllables = VOWELS.map((v) => ({
    key: `s:${v.letter.toLowerCase()}`, kind: 'syllable', text: v.letter.toLowerCase(), example: v.word, emoji: v.emoji,
  }));
  const addSyl = ([syl, example, emoji]) => {
    if (syllables.some((s) => s.text === syl)) return;
    if (!can.known.has('X') && syl.includes('x')) return;
    if (canReadWith(syl, can.known)) syllables.push({ key: `s:${syl}`, kind: 'syllable', text: syl, example, emoji });
  };
  Object.values(BASIC_SYLLABLES).flat().forEach(addSyl);
  if (settings.includeComplex) Object.values(COMPLEX_CATEGORIES).flatMap((c) => c.items).forEach(addSyl);

  const words = WORD_LIST.filter((w) => can.word(w.word)).map(wordItem);
  const phrases = phrasesFor(settings.childName)
    .filter(can.phrase)
    .map((p) => ({ key: `f:${p}`, kind: 'phrase', text: p }));
  return { syllables, words, phrases };
}
