import '@fontsource/fredoka/latin-400.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/andika/latin-400.css';
import '@fontsource/andika/latin-700.css';
import './styles.css';

import { store } from './lib/store.js';
import * as speech from './lib/speech.js';
import { needsGate, showGate } from './views/gate.js';
import * as home from './views/home.js';
import * as together from './views/together.js';
import * as vowels from './views/vowels.js';
import * as syllables from './views/syllables.js';
import * as words from './views/words.js';
import * as builder from './views/builder.js';
import * as games from './views/games.js';
import * as adult from './views/adult.js';

const ROUTES = [
  { id: 'inicio', icon: '🏠', label: 'Inicio', view: home },
  { id: 'juntos', icon: '📚', label: 'Leemos juntos', view: together },
  { id: 'vocales', icon: '🔠', label: 'Vocales', view: vowels },
  { id: 'silabas', icon: '🧩', label: 'Sílabas', view: syllables },
  { id: 'palabras', icon: '📖', label: 'Palabras', view: words },
  { id: 'pizarra', icon: '✍️', label: 'Pizarra', view: builder },
  { id: 'juegos', icon: '🎮', label: 'Juegos', view: games },
  { id: 'adulto', icon: '⚙️', label: 'Adulto', view: adult, className: 'nav-adult' },
];

const nav = document.getElementById('nav');
const app = document.getElementById('app');
let cleanup = null;

speech.configure({ rate: store.settings.rate, voiceURI: store.settings.voiceURI });

function currentRoute() {
  const id = location.hash.replace(/^#\/?/, '').split('?')[0] || 'inicio';
  return ROUTES.find((r) => r.id === id) || ROUTES[0];
}

function renderNav(active) {
  nav.innerHTML = ROUTES.map(
    (r) => `<a href="#/${r.id}" class="${r.className || ''}" ${r.id === active ? 'aria-current="page"' : ''} title="${r.label}">
      <b aria-hidden="true">${r.icon}</b><span>${r.label}</span></a>`,
  ).join('');
}

function route() {
  const r = currentRoute();
  speech.stop();
  if (typeof cleanup === 'function') cleanup();
  const el = document.createElement('div');
  app.replaceChildren(el);
  cleanup = r.view.render(el, { store, speech });
  renderNav(r.id);
  document.title = r.id === 'inicio' ? 'Sílabas Mágicas' : `${r.label} · Sílabas Mágicas`;
  window.scrollTo({ top: 0 });
  app.focus({ preventScroll: true });
}

window.addEventListener('hashchange', route);
document.addEventListener('pointerdown', speech.unlock, { once: true });

if (needsGate(store.settings)) showGate(store.settings, route);
else route();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
