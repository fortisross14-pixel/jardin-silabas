// «¿Hay un adulto?»: una suma sencilla para adultos antes de empezar.
// Pensado para que la app se use acompañada, no para sustituir al adulto.
import { esc } from '../lib/dom.js';

const KEY = 'silabas-magicas:gate-ok';
const HOURS = 3;

export function needsGate(settings) {
  if (!settings.adultGate) return false;
  try {
    const t = Number(sessionStorage.getItem(KEY) || 0);
    return Date.now() - t > HOURS * 3600e3;
  } catch {
    return true;
  }
}

export function showGate(settings, onPass) {
  const overlay = document.getElementById('overlay');
  let a, b, typed;
  const newSum = () => { a = 6 + Math.floor(Math.random() * 4); b = 5 + Math.floor(Math.random() * 5); typed = ''; };
  newSum();

  const draw = (msg = '') => {
    overlay.innerHTML = `
      <div class="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
        <div class="panel">
          <div class="text-6xl" aria-hidden="true">👋</div>
          <h2 id="gate-title" class="h-title mt-2">¿Está un adulto?</h2>
          <p class="lead">Leemos juntos: ${esc(settings.childName)} lee, tú acompañas.</p>
          <p class="mt-4 text-2xl font-bold">${a} + ${b} = <span class="inline-block min-w-[3ch] border-b-4 border-purple-300">${typed || '&nbsp;'}</span></p>
          <p class="text-red-600 h-6 mt-1" role="status">${msg}</p>
          <div class="keypad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button data-n="${n}">${n}</button>`).join('')}
            <button data-del aria-label="Borrar">⌫</button><button data-n="0">0</button><button data-go class="!bg-green-500 text-white" aria-label="Entrar">✓</button>
          </div>
        </div>
      </div>`;
  };
  draw();

  const check = () => {
    if (Number(typed) === a + b) {
      try { sessionStorage.setItem(KEY, String(Date.now())); } catch { /* nada */ }
      overlay.innerHTML = '';
      overlay.removeEventListener('click', onClick);
      onPass();
    } else {
      newSum();
      draw('Prueba otra vez');
    }
  };
  const onClick = (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.n !== undefined && typed.length < 2) typed += btn.dataset.n;
    if (btn.hasAttribute('data-del')) typed = typed.slice(0, -1);
    if (btn.hasAttribute('data-go') || typed.length === 2) { check(); return; }
    draw();
  };
  overlay.addEventListener('click', onClick);
}
