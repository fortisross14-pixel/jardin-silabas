import { WORD_LIST } from '../data/words.js';
import { readableBy, wordItem } from '../lib/content.js';
import { celebrate, chips, esc, on } from '../lib/dom.js';

export function render(el, { store, speech }) {
  let onlyMine = true;
  let shown = [];

  const draw = () => {
    const can = readableBy(store.settings);
    const show = store.settings.showImages;
    shown = WORD_LIST.filter((w) => !onlyMine || can.word(w.word)).map(wordItem);
    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">Palabras</h1>
        <p class="lead">Que la lea ella primero. Luego tocad para oírla.</p>
        <div class="flex flex-wrap justify-center gap-3 mt-4 mb-6">
          <button class="btn" data-mine aria-pressed="${onlyMine}">⭐ Solo con sus letras</button>
          <button class="btn btn-yellow" data-toggle>${show ? '🙈 Ocultar dibujos' : '👀 Ver dibujos'}</button>
        </div>
        ${shown.length ? '' : '<p class="text-center text-gray-600">Aún no hay palabras con sus letras. Añade letras en ⚙️ Adulto.</p>'}
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          ${shown.map((w, i) => `
            <button class="card p-4" data-i="${i}">
              ${show && w.emoji ? `<div class="text-5xl" aria-hidden="true">${w.emoji}</div>` : ''}
              <div class="read text-4xl font-bold text-purple-700 mt-1">${esc(w.text)}</div>
              <div class="mt-2 flex flex-wrap justify-center">${chips(w.syllables, true)}</div>
            </button>`).join('')}
        </div>
      </section>`;
  };

  on(el, 'click', '[data-i]', (b) => {
    const w = shown[Number(b.dataset.i)];
    speech.saySyllablesThenWord(w.syllables, w.text);
    celebrate(4);
  });
  on(el, 'click', '[data-mine]', () => { onlyMine = !onlyMine; draw(); });
  on(el, 'click', '[data-toggle]', () => { store.updateSettings({ showImages: !store.settings.showImages }); draw(); });
  draw();
}
