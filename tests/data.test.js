import { describe, expect, it } from 'vitest';
import { BASIC_SYLLABLES, COMPLEX_CATEGORIES, VOWELS } from '../src/data/syllables.js';
import { WORD_LIST } from '../src/data/words.js';
import { ALL_STICKERS } from '../src/data/stickers.js';
import { syllabify } from '../src/lib/syllabify.js';
import { buildPools } from '../src/lib/content.js';
import { DEFAULT_SETTINGS } from '../src/lib/store.js';
import { canReadWith, graphemes } from '../src/lib/graphemes.js';

const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[́]/g, '').normalize('NFC');

describe('example words really contain their syllable', () => {
  const opening = [
    ...Object.values(BASIC_SYLLABLES).flat(),
    ...COMPLEX_CATEGORIES.especiales.items,
    ...COMPLEX_CATEGORIES.trabadas.items,
  ];
  for (const [syl, word] of opening) {
    it(`${syl} → ${word}`, () => {
      const parts = syllabify(word).map(plain);
      expect(parts.some((p) => p.startsWith(plain(syl))), parts.join('-')).toBe(true);
    });
  }
  for (const [syl, word] of COMPLEX_CATEGORIES.cerradas.items) {
    it(`${syl} → ${word} (cerrada)`, () => {
      const parts = syllabify(word).map(plain);
      expect(parts.some((p) => p.endsWith(plain(syl))), parts.join('-')).toBe(true);
    });
  }
  for (const v of VOWELS) {
    it(`${v.letter} → ${v.word}`, () => expect(plain(v.word)[0]).toBe(v.letter.toLowerCase()));
  }
});

describe('data hygiene', () => {
  it('no duplicated emoji among pictured words (avoids ambiguous picture games)', () => {
    const seen = new Map();
    for (const w of WORD_LIST.filter((x) => x.emoji)) {
      expect(seen.has(w.emoji), `${w.word} y ${seen.get(w.emoji)} usan ${w.emoji}`).toBe(false);
      seen.set(w.emoji, w.word);
    }
  });
  it('stickers keep unique ids', () => {
    expect(new Set(ALL_STICKERS.map((s) => s.id)).size).toBe(ALL_STICKERS.length);
  });
});

describe('graphemes', () => {
  it('reads digraphs as units', () => {
    expect(graphemes('chocolate').sort()).toEqual(['C', 'CH', 'L', 'T']);
    expect(graphemes('guitarra').sort()).toEqual(['G', 'RR', 'T']);
    expect(graphemes('queso').sort()).toEqual(['Q', 'S']);
    expect(graphemes('llave').sort()).toEqual(['LL', 'V']);
  });
  it('checks what can be read', () => {
    const known = new Set(['M', 'P']);
    expect(canReadWith('mamá', known)).toBe(true);
    expect(canReadWith('mesa', known)).toBe(false);
  });
});

describe('pools', () => {
  it('default letters give enough material for a session', () => {
    const pools = buildPools(DEFAULT_SETTINGS);
    expect(pools.syllables.length).toBeGreaterThanOrEqual(15);
    expect(pools.words.length).toBeGreaterThanOrEqual(15);
    expect(pools.phrases.length).toBeGreaterThanOrEqual(3);
    for (const w of pools.words) expect(canReadWith(w.text, new Set(DEFAULT_SETTINGS.knownLetters))).toBe(true);
  });
  it('child name is always readable in phrases', () => {
    const pools = buildPools({ ...DEFAULT_SETTINGS, knownLetters: ['M', 'P', 'L', 'C', 'N'], includeComplex: true });
    expect(pools.phrases.map((p) => p.text)).toContain('Valentina lee con mamá.');
  });
});
