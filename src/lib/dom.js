const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

/** Escucha clics (u otro evento) en hijos que cumplan el selector. */
export function on(root, type, selector, fn) {
  root.addEventListener(type, (e) => {
    const target = e.target.closest(selector);
    if (target && root.contains(target)) fn(target, e);
  });
}

/** Temporizadores que se cancelan al salir de una pantalla. */
export function makeTimers() {
  const ids = new Set();
  return {
    set(fn, ms) {
      const id = setTimeout(() => { ids.delete(id); fn(); }, ms);
      ids.add(id);
      return id;
    },
    clear() { ids.forEach(clearTimeout); ids.clear(); },
  };
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function celebrate(count = 6) {
  if (reduceMotion()) return;
  const icons = ['🎈', '🎉', '🦄', '🌈', '⭐', '🐱', '🍭'];
  for (let i = 0; i < count; i++) {
    const b = document.createElement('div');
    b.className = 'balloon';
    b.setAttribute('aria-hidden', 'true');
    b.textContent = icons[Math.floor(Math.random() * icons.length)];
    b.style.left = `${Math.random() * 92}vw`;
    b.style.animationDuration = `${3 + Math.random() * 2}s`;
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 5500);
  }
}

/** Sílabas con colores alternos, estilo libro de lectura. */
export const SYLLABLE_COLORS = ['#e11d48', '#2563eb', '#15803d', '#c2410c', '#7c3aed', '#0e7490', '#be185d', '#4d7c0f'];
export const CHIP_BG = ['#ffe4e6', '#dbeafe', '#dcfce7', '#ffedd5', '#ede9fe', '#cffafe', '#fce7f3', '#ecfccb'];

export function coloredWord(syllables, startIndex = 0) {
  return syllables
    .map((s, i) => `<span style="color:${SYLLABLE_COLORS[(startIndex + i) % SYLLABLE_COLORS.length]}">${esc(s)}</span>`)
    .join('');
}

export function chips(syllables, small = false) {
  return syllables
    .map((s, i) => `<span class="chip${small ? ' chip-sm' : ''}" style="background:${CHIP_BG[i % CHIP_BG.length]};color:${SYLLABLE_COLORS[i % SYLLABLE_COLORS.length]}">${esc(s)}</span>`)
    .join('');
}
