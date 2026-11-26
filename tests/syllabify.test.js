import { describe, expect, it } from 'vitest';
import { isSimpleWord, syllabify } from '../src/lib/syllabify.js';

const CASES = {
  casa: 'ca-sa', perro: 'pe-rro', caballo: 'ca-ba-llo', queso: 'que-so', guitarra: 'gui-ta-rra',
  pingüino: 'pin-güi-no', cigüeña: 'ci-güe-ña', rey: 'rey', playa: 'pla-ya', tren: 'tren',
  árbol: 'ár-bol', búho: 'bú-ho', río: 'rí-o', león: 'le-ón', cuadro: 'cua-dro',
  cocodrilo: 'co-co-dri-lo', instante: 'ins-tan-te', ancla: 'an-cla', ostra: 'os-tra',
  hermano: 'her-ma-no', piñata: 'pi-ña-ta', examen: 'e-xa-men', taxi: 'ta-xi', boxeo: 'bo-xe-o',
  saxofón: 'sa-xo-fón', kiwi: 'ki-wi', huevo: 'hue-vo', lluvia: 'llu-via', ciudad: 'ciu-dad',
  tigre: 'ti-gre', mamá: 'ma-má', flor: 'flor', iglesia: 'i-gle-sia', atlas: 'at-las',
  kétchup: 'két-chup', autobús: 'au-to-bús', enchufe: 'en-chu-fe', noria: 'no-ria',
  arcoíris: 'ar-co-í-ris', violín: 'vio-lín', inglés: 'in-glés', obstáculo: 'obs-tá-cu-lo',
  construir: 'cons-truir', yoyó: 'yo-yó', reyes: 're-yes', leer: 'le-er', ahora: 'a-ho-ra',
  Valentina: 'Va-len-ti-na', chocolate: 'cho-co-la-te', yunque: 'yun-que', cumpleaños: 'cum-ple-a-ños',
  hombre: 'hom-bre', jeroglífico: 'je-ro-glí-fi-co', biblioteca: 'bi-blio-te-ca',
};

describe('syllabify', () => {
  for (const [word, expected] of Object.entries(CASES)) {
    it(`${word} → ${expected}`, () => expect(syllabify(word).join('-')).toBe(expected));
  }
  it('keeps punctuation attached', () => {
    expect(syllabify('mima.')).toEqual(['mi', 'ma.']);
    expect(syllabify('¿Dónde')).toEqual(['¿Dón', 'de']);
  });
  it('detects simple (consonant + vowel) words', () => {
    expect(isSimpleWord('mamá')).toBe(true);
    expect(isSimpleWord('chocolate')).toBe(true);
    expect(isSimpleWord('queso')).toBe(true);
    expect(isSimpleWord('tren')).toBe(false);
    expect(isSimpleWord('lluvia')).toBe(false);
  });
});
