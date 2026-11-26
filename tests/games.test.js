import { describe, expect, it } from 'vitest';
import { WORD_LIST } from '../src/data/words.js';
import { STATEMENTS } from '../src/data/statements.js';
import { ALL_STICKERS, collectionComplete, pickSticker } from '../src/data/stickers.js';
import { wordItem } from '../src/lib/content.js';
import { buildRound, listenRound, missingRound, similarSyllables, truthRound } from '../src/lib/rounds.js';

const pictured = WORD_LIST.filter((w) => w.emoji).map(wordItem);
const syllables = ['ma', 'me', 'mi', 'mo', 'mu', 'pa', 'pe', 'pi', 'po', 'pu', 'la', 'le', 'lo', 'sa', 'so'];

describe('game rounds (repeated to cover randomness)', () => {
  it('missing syllable: one right answer, distinct options, hole is a real syllable', () => {
    for (let i = 0; i < 300; i++) {
      const r = missingRound(pictured, syllables);
      expect(r.word.syllables[r.hole]).toBe(r.answer);
      expect(r.options).toContain(r.answer);
      expect(new Set(r.options).size).toBe(r.options.length);
      expect(r.options.length).toBeGreaterThanOrEqual(3);
    }
  });
  it('build: chips are the syllables plus one extra that is not in the word', () => {
    for (let i = 0; i < 300; i++) {
      const r = buildRound(pictured, syllables);
      expect(r.placed.length).toBe(r.word.syllables.length);
      expect(r.chips.length).toBe(r.word.syllables.length + 1);
      const extra = r.chips.map((c) => c.text);
      for (const syl of r.word.syllables) extra.splice(extra.indexOf(syl), 1);
      expect(r.word.syllables).not.toContain(extra[0]);
    }
  });
  it('listen: starts with syllables, then similar words; answer always among options', () => {
    const words = pictured.slice(0, 20);
    for (let i = 0; i < 100; i++) {
      for (let idx = 0; idx < 5; idx++) {
        const r = listenRound(idx, { syllables, words }, undefined);
        expect(r.kind).toBe(idx < 2 ? 'syllable' : 'word');
        expect(r.options).toContain(r.answer);
        expect(new Set(r.options).size).toBe(4);
      }
    }
    expect(listenRound(0, { syllables, words, vowelsOnly: true }).kind).toBe('vowel');
  });
  it('similar syllables never repeat the target', () => {
    for (let i = 0; i < 100; i++) expect(similarSyllables('ma', syllables, 4)).not.toContain('ma');
  });
  it('truth: never repeats the previous picture', () => {
    for (let i = 0; i < 100; i++) expect(truthRound(STATEMENTS, '🐻').emoji).not.toBe('🐻');
  });
});

describe('stickers', () => {
  it('has more collections, unique emojis', () => {
    expect(ALL_STICKERS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(ALL_STICKERS.map((s) => s.emoji)).size).toBe(ALL_STICKERS.length);
  });
  it('favours missing stickers', () => {
    const owned = new Set(ALL_STICKERS.slice(0, 50).map((s) => s.id));
    let fresh = 0;
    for (let i = 0; i < 2000; i++) if (!owned.has(pickSticker(owned).id)) fresh++;
    expect(fresh / 2000).toBeGreaterThan(0.6);
  });
  it('detects a complete collection', () => {
    const dulces = ALL_STICKERS.filter((s) => s.categoryId === 'dulces').map((s) => s.id);
    expect(collectionComplete(new Set(dulces), 'dulces')).toBe(true);
    expect(collectionComplete(new Set(dulces.slice(1)), 'dulces')).toBe(false);
  });
});
