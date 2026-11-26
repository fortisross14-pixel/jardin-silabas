// Pizarra: el adulto escribe y se ve en sílabas de colores, estilo libro.
import { chips, coloredWord, on } from '../lib/dom.js';
import { syllabify } from '../lib/syllabify.js';

const SEPARATORS = /[-·./,]+/;

export function parse(raw) {
  return raw.trim().split(/\s+/).filter(Boolean).map((token) => {
    const syllables = token.split(SEPARATORS).filter(Boolean);
    return { syllables, word: syllables.join('') };
  }).filter((w) => w.syllables.length);
}

/** «mi mama» → «mi ma-ma» (respeta lo que ya esté separado). */
export function autoSplit(raw) {
  return raw.trim().split(/\s+/).filter(Boolean)
    .map((token) => (SEPARATORS.test(token) ? token : syllabify(token).join('-')))
    .join(' ');
}

export function render(el, { speech }) {
  el.innerHTML = `
    <section class="panel">
      <h1 class="h-title">✍️ Pizarra</h1>
      <p class="lead">Escribe una palabra o frase. Separa sílabas con guiones o pulsa «Separar».</p>
      <div class="flex flex-wrap gap-3 mt-5">
        <label class="sr-only" for="board-input">Texto</label>
        <input id="board-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="mi mamá me mima" class="read flex-1 min-w-[240px] border-2 border-purple-200 focus:border-purple-500 outline-none rounded-2xl px-4 py-3 text-2xl" />
        <button class="btn btn-soft" data-split>✨ Separar sílabas</button>
        <button class="btn" data-example>Ejemplo</button>
        <button class="btn" data-clear>🧹 Borrar</button>
      </div>

      <div class="grid lg:grid-cols-2 gap-4 mt-6">
        <div class="bg-pink-50 rounded-3xl p-4"><h2 class="font-bold text-lg mb-2">Sílabas</h2><div data-chips class="min-h-[90px] flex flex-wrap items-start"></div></div>
        <div class="bg-white rounded-3xl p-4 shadow">
          <div class="flex items-center justify-between mb-2"><h2 class="font-bold text-lg">Vista libro</h2><button class="btn btn-soft" data-read>🔊 Leer</button></div>
          <div class="board !min-h-[160px]"><div data-book class="board-text phrase"></div></div>
        </div>
      </div>
    </section>`;

  const input = el.querySelector('#board-input');
  const update = () => {
    const phrase = parse(input.value);
    const chipsBox = el.querySelector('[data-chips]');
    const book = el.querySelector('[data-book]');
    if (!phrase.length) {
      chipsBox.innerHTML = '<p class="text-gray-500">Aquí saldrán las sílabas.</p>';
      book.innerHTML = '<span class="text-gray-400 text-2xl">Escribe arriba ✍️</span>';
      return;
    }
    chipsBox.innerHTML = phrase.map((w) => `<span class="inline-flex flex-wrap mr-4">${chips(w.syllables)}</span>`).join('');
    let i = 0;
    book.innerHTML = phrase.map((w) => {
      const html = `<span class="word">${coloredWord(w.syllables, i)}</span>`;
      i += w.syllables.length;
      return html;
    }).join(' ');
  };

  input.addEventListener('input', update);
  on(el, 'click', '[data-split]', () => { input.value = autoSplit(input.value); update(); });
  on(el, 'click', '[data-example]', () => { input.value = 'mi ma-má me mi-ma'; update(); });
  on(el, 'click', '[data-clear]', () => { input.value = ''; update(); input.focus(); });
  on(el, 'click', '[data-read]', () => {
    const phrase = parse(input.value);
    if (!phrase.length) return;
    const parts = [];
    phrase.forEach((w) => w.syllables.forEach((s) => parts.push({ text: speech.syllableToSpeech(s) || s, rate: 0.75, pause: 300 })));
    parts.push({ text: phrase.map((w) => w.word).join(' '), rate: 0.8 });
    speech.say(parts);
  });
  update();
}
