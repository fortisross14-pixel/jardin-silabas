import { describe, expect, it } from 'vitest';
import { syllableToSpeech } from '../src/lib/speech.js';

describe('syllableToSpeech', () => {
  it('stresses the vowel so voices read a syllable, not an English word or a letter name', () => {
    expect(syllableToSpeech('me')).toBe('mé');
    expect(syllableToSpeech('pe')).toBe('pé');
    expect(syllableToSpeech('ma')).toBe('má');
    expect(syllableToSpeech('que')).toBe('qué');
    expect(syllableToSpeech('gui')).toBe('guí');
    expect(syllableToSpeech('güe')).toBe('güé');
    expect(syllableToSpeech('tra')).toBe('trá');
    expect(syllableToSpeech('al')).toBe('ál');
    expect(syllableToSpeech('MA')).toBe('má');
  });
  it('keeps plain vowels and already-stressed syllables', () => {
    expect(syllableToSpeech('a')).toBe('a');
    expect(syllableToSpeech('má')).toBe('má');
  });
  it('maps K and W to their Spanish sound', () => {
    expect(syllableToSpeech('ke')).toBe('qué');
    expect(syllableToSpeech('wi')).toBe('huí');
  });
  it('does not isolate X syllables (/ks/ cannot be said alone)', () => {
    expect(syllableToSpeech('xi')).toBeNull();
  });
});
