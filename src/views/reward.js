// Tarjeta sorpresa con sticker y álbum.
import { ALL_STICKERS, STICKER_COLLECTIONS, collectionComplete, pickSticker } from '../data/stickers.js';
import { celebrate, esc, on } from '../lib/dom.js';

export function rewardHtml() {
  return `
    <div class="reward" data-reward>
      <div class="reward-inner">
        <button class="reward-face bg-gradient-to-br from-purple-500 to-pink-500 text-white shadow-xl" data-open-reward>
          <div class="text-7xl mb-2" aria-hidden="true">🎁</div>
          <div class="text-2xl font-bold">¡Abre tu tarjeta!</div>
        </button>
        <div class="reward-face reward-back shadow-xl" aria-live="polite">
          <div class="text-8xl" data-r-emoji></div>
          <div class="text-3xl font-bold text-purple-700 mt-2" data-r-name></div>
          <div class="text-lg text-gray-600 mt-1" data-r-status></div>
        </div>
      </div>
    </div>`;
}

/** Une la tarjeta: sale un sticker al azar (puede repetirse, pero se favorecen los que faltan). */
export function bindReward(root, { store, speech }) {
  on(root, 'click', '[data-open-reward]', (btn) => {
    const card = btn.closest('[data-reward]');
    if (!card || card.classList.contains('open')) return;
    const sticker = pickSticker(new Set(store.stickers));
    card.querySelector('[data-r-emoji]').textContent = sticker.emoji;
    card.querySelector('[data-r-name]').textContent = sticker.name;
    const isNew = store.addSticker(sticker.id);
    const done = isNew && collectionComplete(new Set(store.stickers), sticker.categoryId);
    card.querySelector('[data-r-status]').textContent = done
      ? `🏆 ¡Colección ${sticker.categoryName} completa!`
      : isNew ? '✨ ¡Nuevo para el álbum!' : '🔁 Repetido: ya lo tenías';
    card.classList.add('open');
    celebrate(done ? 30 : isNew ? 18 : 6);
    speech.say(done ? `¡${sticker.name}! ¡Has completado la colección ${sticker.categoryName}!`
      : isNew ? `¡Nuevo sticker! ${sticker.name}` : `${sticker.name}. Ya lo tenías.`);
  });
}

export function albumHtml(store) {
  const owned = new Set(store.stickers);
  const count = ALL_STICKERS.filter((s) => owned.has(s.id)).length;
  const shelves = STICKER_COLLECTIONS.map((c) => {
    const have = c.stickers.filter((s) => owned.has(s.id)).length;
    return `<div class="bg-white/70 rounded-3xl p-3">
      <div class="flex justify-between font-bold text-purple-700 mb-2"><span>${esc(c.name)}</span><span class="text-sm text-gray-500">${have === c.stickers.length ? '🏆 ' : ''}${have}/${c.stickers.length}</span></div>
      <div class="shelf">${c.stickers.map((s) => `<div class="sticker ${owned.has(s.id) ? '' : 'locked'}"><div class="e" aria-hidden="true">${s.emoji}</div><div class="text-xs font-bold mt-1 ${owned.has(s.id) ? 'text-purple-700' : 'text-gray-400'}">${owned.has(s.id) ? esc(s.name) : '???'}</div></div>`).join('')}</div>
    </div>`;
  }).join('');
  return `<details class="rounded-3xl bg-gradient-to-br from-purple-50 to-pink-50 p-4">
    <summary class="cursor-pointer font-bold text-xl text-purple-700">✨ Álbum de stickers · ${count} de ${ALL_STICKERS.length}${count === ALL_STICKERS.length ? ' 🏆' : ''}</summary>
    <div class="grid gap-3 mt-3">${shelves}</div>
  </details>`;
}
