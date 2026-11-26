import { VOWELS } from '../data/syllables.js';
import { celebrate, esc, on } from '../lib/dom.js';

export function render(el, { store, speech }) {
  const draw = () => {
    const show = store.settings.showImages;
    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">Las vocales</h1>
        <div class="flex flex-wrap items-center justify-center gap-3 mt-3 mb-6">
          <p class="lead !mt-0">Toca una vocal para oírla.</p>
          <button class="btn btn-yellow" data-toggle>${show ? '🙈 Ocultar dibujos' : '👀 Ver dibujos'}</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          ${VOWELS.map((v, i) => `
            <button class="card p-5" data-i="${i}">
              ${show ? `<div class="text-6xl mb-2" aria-hidden="true">${v.emoji}</div>` : ''}
              <div class="read text-6xl font-bold" style="color:${v.color}">${v.letter} ${v.letter.toLowerCase()}</div>
              <p class="read text-xl text-gray-600 mt-2">${esc(v.word)}</p>
            </button>`).join('')}
        </div>
      </section>`;
  };
  on(el, 'click', '[data-i]', (b) => {
    const v = VOWELS[Number(b.dataset.i)];
    speech.say([{ text: v.letter.toLowerCase(), rate: 0.7, pause: 450 }, { text: v.word, rate: 0.8 }]);
    celebrate(3);
  });
  on(el, 'click', '[data-toggle]', () => { store.updateSettings({ showImages: !store.settings.showImages }); draw(); });
  draw();
}
