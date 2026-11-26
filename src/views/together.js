// «Leemos juntos»: la niña lee en voz alta y el adulto marca cómo ha ido.
// Lo que cuesta vuelve a salir más (y una vez más al final de la sesión).
import { buildPools } from '../lib/content.js';
import { celebrate, chips, coloredWord, esc, makeTimers, on } from '../lib/dom.js';
import { shuffle, weightedSample } from '../lib/random.js';
import { syllabifyPhrase } from '../lib/syllabify.js';
import { bindReward, rewardHtml } from './reward.js';

const TYPES = {
  silabas: { icon: '🔤', label: 'Sílabas' },
  palabras: { icon: '📖', label: 'Palabras' },
  frases: { icon: '💬', label: 'Frases' },
  mezcla: { icon: '🎲', label: 'Mezcla' },
};

const TIPS = {
  syllable: ['Que diga el sonido, no el nombre de la letra: «mmm-a… ¡ma!».', 'Si duda, di tú el sonido de la consonante y que ella añada la vocal.'],
  word: ['Si se atasca, tapa con el dedo y descubre sílaba a sílaba.', 'Cuando la lea, pregúntale qué es antes de ver el dibujo.'],
  phrase: ['Que señale cada palabra con el dedo mientras lee.', 'Al terminar, pregúntale de qué trata la frase.'],
};

function poolFor(type, pools) {
  if (type === 'silabas') return pools.syllables;
  if (type === 'palabras') return pools.words;
  if (type === 'frases') return pools.phrases;
  return [...pools.syllables, ...pools.words, ...pools.phrases];
}

function weight(progress) {
  return (item) => {
    const p = progress.items[item.key];
    if (!p) return 1.4; // nunca visto
    return 1 + p.help * 1.5 - Math.min(p.ok, 6) * 0.15;
  };
}

export function render(el, ctx) {
  const { store, speech } = ctx;
  const timers = makeTimers();
  let state = { phase: 'setup' };

  const set = (patch) => { state = { ...state, ...patch }; draw(); };

  function start() {
    const pools = buildPools(store.settings);
    const pool = poolFor(store.settings.sessionType, pools);
    const queue = weightedSample(pool, Math.min(store.settings.sessionLength, pool.length), weight(store.progress));
    set({ phase: 'card', queue: shuffle(queue), idx: 0, results: [], requeued: new Set(), revealed: false, busy: false });
  }

  function mark(result) {
    if (state.busy) return;
    const item = state.queue[state.idx];
    store.record(item.key, result);
    const results = [...state.results, { item, result }];
    const queue = [...state.queue];
    const requeued = new Set(state.requeued);
    if (result === 'help' && !requeued.has(item.key)) {
      requeued.add(item.key);
      queue.push(item); // una vez más, al final
    }
    set({ results, queue, requeued, busy: true, revealed: true });
    if (result === 'ok') {
      celebrate(4);
      speech.say('¡Muy bien!');
      timers.set(advance, 1500);
    } else {
      listen(item).then(() => timers.set(advance, 700));
    }
  }

  /** Por elemento: si en algún intento necesitó ayuda, cuenta como «con ayuda». */
  function tally() {
    const byKey = new Map();
    for (const r of state.results) {
      const prev = byKey.get(r.item.key);
      byKey.set(r.item.key, { item: r.item, help: (prev?.help || false) || r.result === 'help' });
    }
    const all = [...byKey.values()];
    return { ok: all.filter((x) => !x.help).map((x) => x.item), help: all.filter((x) => x.help).map((x) => x.item) };
  }

  function finish() {
    timers.clear();
    const t = tally();
    if (state.results.length) store.addSession({ type: store.settings.sessionType, ok: t.ok.length, help: t.help.length });
    set({ phase: state.results.length ? 'summary' : 'setup', busy: false });
  }

  function advance() {
    if (state.idx + 1 >= state.queue.length) {
      finish();
    } else {
      set({ idx: state.idx + 1, revealed: false, busy: false });
    }
  }

  function listen(item) {
    if (item.kind === 'syllable') return speech.saySyllable(item.text);
    if (item.kind === 'word') return speech.saySyllablesThenWord(item.syllables, item.text);
    return speech.sayPhrase(item.text);
  }

  function boardHtml(item) {
    const colors = store.settings.showSyllableColors;
    if (item.kind === 'syllable') {
      return `<div class="board-text">${esc(item.text)}</div><div class="board-sub">${esc(item.text.toUpperCase())}</div>`;
    }
    if (item.kind === 'word') {
      return `<div class="board-text">${colors ? coloredWord(item.syllables) : esc(item.text)}</div>`;
    }
    let i = 0;
    const words = syllabifyPhrase(item.text).map(({ word, syllables }) => {
      const html = colors ? coloredWord(syllables, i) : esc(word);
      i += syllables.length;
      return `<span class="word">${html}</span>`;
    });
    return `<div class="board-text phrase">${words.join(' ')}</div>`;
  }

  function drawSetup() {
    const pools = buildPools(store.settings);
    const s = store.settings;
    const count = (t) => poolFor(t, pools).length;
    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">📚 Leemos juntos</h1>
        <p class="lead">Ella lee en voz alta. Tú marcas cómo ha ido.</p>

        <h2 class="font-bold text-xl mt-6 mb-2">¿Qué leemos hoy?</h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          ${Object.entries(TYPES).map(([id, t]) => `
            <button class="btn !flex-col !py-4 text-lg" data-type="${id}" aria-pressed="${s.sessionType === id}" ${count(id) ? '' : 'disabled'}>
              <span class="text-4xl" aria-hidden="true">${t.icon}</span>${t.label}
              <span class="text-sm font-normal text-gray-500">${count(id)} disponibles</span>
            </button>`).join('')}
        </div>

        <h2 class="font-bold text-xl mt-6 mb-2">¿Cuántas?</h2>
        <div class="flex gap-3">
          ${[5, 8, 12].map((n) => `<button class="btn text-lg min-w-16" data-len="${n}" aria-pressed="${s.sessionLength === n}">${n}</button>`).join('')}
        </div>

        <p class="mt-5 text-gray-600">Con sus letras: <strong class="read">${s.knownLetters.map(esc).join(' · ') || 'solo vocales'}</strong>
          ${s.includeComplex ? '· con trabadas' : ''} · <a class="text-purple-700 underline font-semibold" href="#/adulto">cambiar</a></p>

        <button class="btn btn-primary text-2xl w-full mt-6 !py-5" data-start ${count(s.sessionType) ? '' : 'disabled'}>¡Empezamos! ▶</button>
        ${count(s.sessionType) ? '' : '<p class="text-center text-red-600 mt-2">No hay nada de este tipo con sus letras. Añade letras en ⚙️ Adulto.</p>'}
      </section>`;
  }

  function drawCard() {
    const item = state.queue[state.idx];
    const tips = TIPS[item.kind];
    const total = state.queue.length;
    const dots = state.queue.map((_, i) => {
      const r = state.results[i];
      const cls = r ? r.result : (i === state.idx ? 'current' : '');
      return `<span class="dot ${cls}">${r ? (r.result === 'ok' ? '✓' : '🤝') : i + 1}</span>`;
    }).join('');
    const canSplit = item.kind !== 'syllable';
    const picture = item.emoji && item.kind !== 'syllable' ? item.emoji : null;

    el.innerHTML = `
      <section class="panel">
        <div class="flex items-center justify-between gap-2 flex-wrap mb-3">
          <button class="btn" data-quit>← Terminar</button>
          <div class="flex flex-wrap gap-1 justify-center" aria-label="Progreso: ${state.idx + 1} de ${total}">${dots}</div>
        </div>

        <div class="board" aria-live="polite">
          ${boardHtml(item)}
          ${picture && state.revealed ? `<div class="picture" aria-label="Dibujo">${picture}</div>` : ''}
        </div>

        <div class="flex flex-wrap justify-center gap-2 mt-3">
          ${canSplit ? `<button class="btn" data-colors aria-pressed="${store.settings.showSyllableColors}">🎨 Sílabas de colores</button>` : ''}
          ${picture && !state.revealed ? '<button class="btn" data-reveal>🖼️ Ver dibujo</button>' : ''}
          <button class="btn btn-soft" data-listen>🔊 Escuchar cómo se lee</button>
        </div>

        <div class="adult-bar mt-5">
          <p class="label">Para el adulto · ¿cómo lo ha leído?</p>
          <div class="grid grid-cols-2 gap-3 max-w-xl mx-auto">
            <button class="btn btn-ok" data-mark="ok" ${state.busy ? 'disabled' : ''}>✅ Sola</button>
            <button class="btn btn-help" data-mark="help" ${state.busy ? 'disabled' : ''}>🤝 Con ayuda</button>
          </div>
          <div class="text-center mt-2"><button class="text-sm text-gray-500 underline" data-skip ${state.busy ? 'disabled' : ''}>Saltar</button></div>
        </div>

        <details class="tip mt-4">
          <summary>💡 Cómo ayudar</summary>
          <ul>${tips.map((t) => `<li>${t}</li>`).join('')}</ul>
        </details>
      </section>`;
  }

  function drawSummary() {
    const { ok, help } = tally();
    el.innerHTML = `
      <section class="panel text-center">
        <div class="text-7xl" aria-hidden="true">🏆</div>
        <h1 class="h-title mt-2">¡Sesión terminada!</h1>
        <p class="text-2xl mt-3"><strong>${ok.length}</strong> sola · <strong>${help.length}</strong> con ayuda</p>
        ${help.length ? `<div class="mt-4"><p class="text-gray-600 mb-1">Para repasar otro día:</p><div class="read">${chips(help.map((i) => i.text), true)}</div></div>` : ''}
        ${state.results.some((r) => r.result === 'ok') ? `<div class="mt-6">${rewardHtml()}</div>` : ''}
        <div class="flex flex-wrap justify-center gap-3 mt-6">
          <button class="btn btn-primary text-lg" data-again>🔄 Otra sesión</button>
          <a class="btn text-lg" href="#/inicio">🏠 Inicio</a>
        </div>
      </section>`;
    if (ok.length) celebrate(14);
  }

  function draw() {
    if (state.phase === 'setup') drawSetup();
    else if (state.phase === 'card') drawCard();
    else drawSummary();
  }

  on(el, 'click', '[data-type]', (b) => { store.updateSettings({ sessionType: b.dataset.type }); draw(); });
  on(el, 'click', '[data-len]', (b) => { store.updateSettings({ sessionLength: Number(b.dataset.len) }); draw(); });
  on(el, 'click', '[data-start]', start);
  on(el, 'click', '[data-again]', () => set({ phase: 'setup' }));
  on(el, 'click', '[data-quit]', () => { speech.stop(); finish(); });
  on(el, 'click', '[data-mark]', (b) => mark(b.dataset.mark));
  on(el, 'click', '[data-skip]', () => { if (!state.busy) { speech.stop(); advance(); } });
  on(el, 'click', '[data-listen]', () => listen(state.queue[state.idx]));
  on(el, 'click', '[data-reveal]', () => set({ revealed: true }));
  on(el, 'click', '[data-colors]', () => { store.updateSettings({ showSyllableColors: !store.settings.showSyllableColors }); draw(); });
  bindReward(el, ctx);

  draw();
  return () => timers.clear();
}
