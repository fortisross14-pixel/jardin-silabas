import { esc } from '../lib/dom.js';
import { buildPools } from '../lib/content.js';

export function render(el, { store }) {
  const s = store.settings;
  const pools = buildPools(s);
  const tiles = [
    ['vocales', '🔠', 'Vocales', 'bg-pink-100'],
    ['silabas', '🧩', 'Sílabas', 'bg-purple-100'],
    ['palabras', '📖', 'Palabras', 'bg-blue-100'],
    ['pizarra', '✍️', 'Pizarra', 'bg-yellow-100'],
    ['juegos', '🎮', 'Juegos', 'bg-green-100'],
  ];
  el.innerHTML = `
    <section class="panel">
      <div class="text-center">
        <div class="text-7xl" aria-hidden="true">🐱</div>
        <h1 class="h-title mt-2">¡Hola, ${esc(s.childName)}!</h1>
        <p class="lead">Ella lee, tú acompañas.</p>
      </div>

      <a href="#/juntos" class="hero mt-6">
        <span class="text-5xl" aria-hidden="true">📚</span>
        <span><strong>Leemos juntos</strong>Sesión guiada de unos 5 minutos</span>
      </a>
      <p class="text-center mt-3 text-gray-600">
        Letras que ya conoce: <strong class="read">${s.knownLetters.map(esc).join(' · ') || 'solo vocales'}</strong>
        <span class="whitespace-nowrap">(${pools.words.length} palabras para leer)</span> ·
        <a class="text-purple-700 underline font-semibold" href="#/adulto">cambiar</a>
      </p>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-6">
        ${tiles.map(([id, icon, label, bg]) => `<a href="#/${id}" class="card ${bg} p-4 text-xl font-bold no-underline text-inherit"><div class="text-4xl" aria-hidden="true">${icon}</div>${label}</a>`).join('')}
      </div>

      <details class="tip mt-6">
        <summary>💡 Cómo sacarle partido</summary>
        <ul>
          <li>Poco y a menudo: 5–10 minutos al día.</li>
          <li>Ella lee en voz alta. Tú marcas «Sola» o «Con ayuda».</li>
          <li>Las que cuestan vuelven a salir más a menudo.</li>
          <li>Añade una letra nueva en ⚙️ Adulto cuando lea bien las que tiene.</li>
        </ul>
      </details>
    </section>`;
}
