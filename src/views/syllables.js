import { BASIC_LETTERS, BASIC_SYLLABLES, COMPLEX_CATEGORIES } from '../data/syllables.js';
import { celebrate, esc, on } from '../lib/dom.js';

export function render(el, { store, speech }) {
  let view = 'basic';
  let letter = null;
  let category = 'especiales';
  let shown = [];

  const card = ([syl, word, emoji], i) => `
    <button class="card p-4" data-card="${i}">
      ${store.settings.showImages ? `<div class="text-5xl mb-2" aria-hidden="true">${emoji}</div>` : ''}
      <div class="read text-5xl font-bold text-purple-700">${esc(syl)}</div>
      <div class="read text-2xl font-bold text-pink-600">${esc(syl.toUpperCase())}</div>
      <p class="read text-lg text-gray-600 mt-1">${esc(word)}</p>
    </button>`;

  const draw = () => {
    const known = new Set(store.settings.knownLetters);
    let body;
    if (view === 'basic' && !letter) {
      body = `
        <p class="lead mb-4">Elige una letra. ⭐ = ya la conoce.</p>
        <div class="flex flex-wrap gap-3 justify-center">
          ${BASIC_LETTERS.map((l) => `<button class="card read px-6 py-4 text-5xl font-bold relative" data-letter="${l}">${l}${known.has(l) ? '<span class="absolute -top-2 -right-2 text-2xl" aria-label="ya la conoce">⭐</span>' : ''}</button>`).join('')}
        </div>`;
    } else if (view === 'basic') {
      shown = BASIC_SYLLABLES[letter];
      body = `
        <div class="flex items-center justify-between gap-3 mb-4">
          <button class="btn" data-back>← Letras</button>
          <h2 class="read text-5xl font-bold text-purple-700">${letter} ${letter.toLowerCase()}</h2>
          <span></span>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">${shown.map(card).join('')}</div>`;
    } else {
      shown = COMPLEX_CATEGORIES[category].items;
      body = `
        <div class="flex flex-wrap gap-2 justify-center mb-5">
          ${Object.entries(COMPLEX_CATEGORIES).map(([id, c]) => `<button class="btn" data-cat="${id}" aria-pressed="${id === category}">${esc(c.name)}</button>`).join('')}
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">${shown.map(card).join('')}</div>`;
    }
    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">Sílabas</h1>
        <div class="flex flex-wrap justify-center gap-3 mt-4 mb-5">
          <button class="btn" data-view="basic" aria-pressed="${view === 'basic'}">Directas</button>
          <button class="btn" data-view="complex" aria-pressed="${view === 'complex'}">Complejas</button>
          <button class="btn btn-yellow" data-toggle>${store.settings.showImages ? '🙈 Ocultar dibujos' : '👀 Ver dibujos'}</button>
        </div>
        ${body}
      </section>`;
  };

  on(el, 'click', '[data-view]', (b) => { view = b.dataset.view; letter = null; draw(); });
  on(el, 'click', '[data-letter]', (b) => { letter = b.dataset.letter; draw(); });
  on(el, 'click', '[data-back]', () => { letter = null; draw(); });
  on(el, 'click', '[data-cat]', (b) => { category = b.dataset.cat; draw(); });
  on(el, 'click', '[data-toggle]', () => { store.updateSettings({ showImages: !store.settings.showImages }); draw(); });
  on(el, 'click', '[data-card]', (b) => {
    const [syl, word] = shown[Number(b.dataset.card)];
    speech.saySyllable(syl, word);
    celebrate(3);
  });
  draw();
}
