// Juegos: 5 retos por partida, con 4 aciertos se gana una tarjeta.
// Usan las letras que ya conoce (si hay suficiente material) para no frustrar.
import { BASIC_SYLLABLES } from '../data/syllables.js';
import { WORD_LIST } from '../data/words.js';
import { readableBy, wordItem } from '../lib/content.js';
import { celebrate, esc, makeTimers, on } from '../lib/dom.js';
import { pickDistinct, randomFrom, shuffle } from '../lib/random.js';
import { isSimpleWord } from '../lib/syllabify.js';
import { albumHtml, bindReward, rewardHtml } from './reward.js';

const ROUNDS = 5;
const TO_WIN = 4;

const GAMES = {
  vowels: { icon: '🔤', title: 'Adivina la vocal', blurb: 'Escucha y toca A, E, I, O o U.', bg: 'bg-yellow-50', tip: 'Antes de tocar, que repita el sonido en voz alta.' },
  listen: { icon: '🔊', title: 'Escucha y toca', blurb: 'Oye «ma» y encuentra ma.', bg: 'bg-blue-50', tip: 'Si falla, decid juntos las dos sílabas despacio.' },
  readPicture: { icon: '👀', title: 'Lee y elige el dibujo', blurb: 'Lee la palabra (sin sonido) y toca su dibujo.', bg: 'bg-green-50', tip: 'Este no tiene voz: que lea en alto antes de elegir.' },
  pictureWord: { icon: '🖼️', title: '¿Qué palabra es?', blurb: 'Mira el dibujo y busca su palabra.', bg: 'bg-purple-50', tip: 'Que lea las cuatro opciones en alto antes de elegir.' },
  similar: { icon: '👂', title: '¿Cuál he dicho?', blurb: 'Escucha y elige entre palabras parecidas.', bg: 'bg-orange-50', tip: 'Fijaos en qué letra cambia entre las palabras.' },
  order: { icon: '🧩', title: 'Ordena 3 sílabas', blurb: 'Escucha MALETA y ordena ma · le · ta.', bg: 'bg-pink-50', tip: 'Que diga la palabra entera al terminar.' },
  memory: { icon: '🧠', title: 'Memory MAYÚSCULA / minúscula', blurb: 'Empareja MA ↔ ma, BE ↔ be…', bg: 'bg-rose-50', tip: 'Que lea cada carta al darle la vuelta.' },
};

export function render(el, ctx) {
  const { store, speech } = ctx;
  const timers = makeTimers();
  const can = readableBy(store.settings);

  // Material: con sus letras si llega; si no, todo lo sencillo.
  const allWords = WORD_LIST.map(wordItem);
  const mine = (list, min, filter = () => true) => {
    const own = list.filter((w) => can.word(w.text) && filter(w));
    return own.length >= min ? own : list.filter((w) => isSimpleWord(w.text) && filter(w));
  };
  const cvSyllables = Object.values(BASIC_SYLLABLES).flat().map(([s]) => s).filter((s) => /^[bcdfgjlmnñprstvz][aeiou]$/.test(s));
  const mySyllables = cvSyllables.filter((s) => can.known.has(s[0].toUpperCase()));
  const syllablePool = mySyllables.length >= 6 ? mySyllables : cvSyllables;
  const pictured = mine(allWords, 6, (w) => !!w.emoji);
  const similarPool = mine(allWords, 6, (w) => w.text.length >= 3 && w.text.length <= 7);
  const threePool = (() => {
    const pool = allWords.filter((w) => w.syllables.length === 3 && new Set(w.syllables).size === 3);
    const own = pool.filter((w) => can.word(w.text));
    return own.length >= 3 ? own : pool.filter((w) => isSimpleWord(w.text));
  })();

  let s = { phase: 'menu' };
  const set = (patch) => { s = { ...s, ...patch }; draw(); };

  // ---------- Rondas ----------
  function makeRound(game, prev) {
    if (game === 'vowels') {
      const v = randomFrom(['A', 'E', 'I', 'O', 'U'].filter((x) => x !== prev));
      return {
        key: v, skill: 'Sonido → vocal', prompt: '🔊', say: () => speech.say({ text: v.toLowerCase(), rate: 0.7 }),
        options: ['A', 'E', 'I', 'O', 'U'].map((x) => ({ html: `<span class="text-6xl">${x}</span>`, correct: x === v, label: x })),
        answer: v,
      };
    }
    if (game === 'listen') {
      const syl = randomFrom(syllablePool.filter((x) => x !== prev));
      const opts = shuffle([syl, ...pickDistinct(syllablePool, 3, (x) => x, [syl])]);
      return {
        key: syl, skill: 'Sonido → sílaba', prompt: '🔊', say: () => speech.saySyllable(syl),
        options: opts.map((x) => ({ html: `<div class="text-5xl">${x}</div><div class="text-xl opacity-80">${x.toUpperCase()}</div>`, correct: x === syl, label: x })),
        answer: syl,
      };
    }
    if (game === 'readPicture') {
      const w = randomFrom(pictured.filter((x) => x.text !== prev));
      const opts = shuffle([w, ...pickDistinct(pictured, 3, (x) => x.emoji, [w.emoji])]);
      return {
        key: w.text, skill: 'Lectura → significado', prompt: `<span class="read">${esc(w.text)}</span>`, say: null,
        options: opts.map((x) => ({ html: `<span class="text-6xl" aria-hidden="true">${x.emoji}</span><span class="sr-only">${esc(x.text)}</span>`, correct: x === w, label: x.text })),
        answer: w.text, after: () => speech.saySyllablesThenWord(w.syllables, w.text),
      };
    }
    if (game === 'pictureWord') {
      const w = randomFrom(pictured.filter((x) => x.text !== prev));
      const opts = shuffle([w, ...pickDistinct(pictured.filter((x) => x.emoji !== w.emoji), 3, (x) => x.text, [w.text])]);
      return {
        key: w.text, skill: 'Dibujo → palabra', prompt: `<span class="text-8xl" aria-hidden="true">${w.emoji}</span>`,
        say: () => speech.sayWord(w.text), sayIsHint: true,
        options: opts.map((x) => ({ html: `<span class="text-4xl">${esc(x.text)}</span>`, correct: x === w, label: x.text })),
        answer: w.text,
      };
    }
    if (game === 'similar') {
      const w = randomFrom(similarPool.filter((x) => x.text !== prev));
      const opts = shuffle([w, ...closestWords(w, similarPool, 3)]);
      return {
        key: w.text, skill: 'Escucha → palabra escrita', prompt: '👂', say: () => speech.sayWord(w.text),
        options: opts.map((x) => ({ html: `<span class="text-4xl">${esc(x.text)}</span>`, correct: x === w, label: x.text })),
        answer: w.text,
      };
    }
    if (game === 'order') {
      const w = randomFrom(threePool.filter((x) => x.text !== prev));
      return {
        key: w.text, skill: 'Ordena las sílabas', prompt: '🔊', say: () => speech.sayWord(w.text),
        order: { target: w.syllables, placed: [null, null, null], chips: shuffle(w.syllables) },
        answer: w.syllables.join(' · '),
      };
    }
    return null;
  }

  function closestWords(target, pool, n) {
    const score = (a, b) => {
      let x = (a.length === b.length ? 3 : 0) + (a[0] === b[0] ? 2 : 0) + (a.at(-1) === b.at(-1) ? 1 : 0);
      for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) x++;
      return x + Math.random(); // desempate al azar
    };
    return pool.filter((w) => w.text !== target.text)
      .map((w) => ({ w, v: score(target.text, w.text) }))
      .sort((a, b) => b.v - a.v).slice(0, n).map((x) => x.w);
  }

  // ---------- Flujo ----------
  function startGame(game) {
    timers.clear();
    if (game === 'memory') {
      const syls = shuffle(syllablePool).slice(0, 5);
      const cards = shuffle(syls.flatMap((x) => [{ pair: x, text: x.toUpperCase() }, { pair: x, text: x }]))
        .map((c) => ({ ...c, open: false, done: false }));
      set({ phase: 'play', game, cards, first: null, pairs: 0, tries: 0, lock: false });
      return;
    }
    const round = makeRound(game);
    set({ phase: 'play', game, round, idx: 0, results: [], locked: false, picked: null });
    if (round.say) timers.set(round.say, 350);
  }

  function answer(correct, picked) {
    if (s.locked) return;
    const results = [...s.results, correct];
    set({ locked: true, results, picked });
    if (correct) {
      celebrate(6);
      (s.round.after ? s.round.after() : speech.say('¡Muy bien!'));
    } else {
      speech.say(`Era ${s.round.answer.replace(/ · /g, ', ')}`);
    }
    timers.set(() => {
      if (results.length >= ROUNDS) return finish(results.filter(Boolean).length);
      const round = makeRound(s.game, s.round.key);
      set({ round, idx: s.idx + 1, locked: false, picked: null });
      if (round.say) timers.set(round.say, 300);
    }, correct ? 1600 : 2300);
  }

  function finish(score) {
    set({ phase: 'finish', score, won: s.game === 'memory' ? true : score >= TO_WIN });
    if (s.won) celebrate(16);
  }

  // ---------- Memory ----------
  function flip(i) {
    const card = s.cards[i];
    if (s.lock || card.open || card.done) return;
    const cards = s.cards.map((c, j) => (j === i ? { ...c, open: true } : c));
    speech.saySyllable(card.pair);
    if (s.first === null) { set({ cards, first: i }); return; }
    const a = cards[s.first];
    const tries = s.tries + 1;
    if (a.pair === card.pair) {
      const done = cards.map((c) => (c.pair === card.pair ? { ...c, done: true } : c));
      const pairs = s.pairs + 1;
      set({ cards: done, first: null, pairs, tries });
      celebrate(4);
      if (pairs === 5) timers.set(() => finish(5), 1200);
    } else {
      set({ cards, first: null, tries, lock: true });
      timers.set(() => set({ cards: s.cards.map((c) => (c.done ? c : { ...c, open: false })), lock: false }), 1000);
    }
  }

  // ---------- Ordenar ----------
  function place(chip, slot) {
    if (s.locked) return;
    const o = s.round.order;
    const placed = [...o.placed];
    const idx = slot ?? placed.indexOf(null);
    if (idx < 0 || placed[idx]) return;
    placed[idx] = chip;
    const remaining = [...o.chips];
    remaining.splice(remaining.indexOf(chip), 1);
    set({ round: { ...s.round, order: { ...o, placed, chips: remaining } } });
    if (placed.every(Boolean)) timers.set(() => answer(placed.join('|') === o.target.join('|')), 300);
  }
  function unplace(slot) {
    if (s.locked) return;
    const o = s.round.order;
    if (!o.placed[slot]) return;
    const placed = [...o.placed];
    const chip = placed[slot];
    placed[slot] = null;
    set({ round: { ...s.round, order: { ...o, placed, chips: [...o.chips, chip] } } });
  }

  // ---------- Pintar ----------
  function drawMenu() {
    const letters = store.settings.knownLetters;
    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">🎮 Juegos</h1>
        <p class="lead">5 retos · con 4 aciertos, tarjeta sorpresa.</p>
        <p class="text-center text-sm text-gray-500 mt-1">Con sus letras: <span class="read font-bold">${letters.map(esc).join(' ') || 'vocales'}</span></p>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          ${Object.entries(GAMES).map(([id, g]) => `
            <button class="card ${g.bg} p-5 !text-left" data-game="${id}">
              <div class="text-4xl" aria-hidden="true">${g.icon}</div>
              <div class="text-xl font-bold text-purple-700 mt-1">${g.title}</div>
              <p class="text-gray-600">${g.blurb}</p>
            </button>`).join('')}
        </div>
        <div class="mt-6">${albumHtml(store)}</div>
      </section>`;
  }

  function header(progressHtml, right) {
    const g = GAMES[s.game];
    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button class="btn" data-menu>← Juegos</button>
        <h1 class="text-2xl font-bold text-purple-700">${g.icon} ${g.title}</h1>
        <span class="font-bold text-purple-700">${right}</span>
      </div>
      <div class="flex justify-center gap-2 mb-4">${progressHtml}</div>`;
  }

  function tipHtml() {
    return `<details class="tip mt-6"><summary>💡 Para el adulto</summary><ul><li>${GAMES[s.game].tip}</li></ul></details>`;
  }

  function drawPlay() {
    if (s.game === 'memory') {
      el.innerHTML = `<section class="panel">
        ${header(Array.from({ length: 5 }, (_, i) => `<span class="dot ${i < s.pairs ? 'ok' : i === s.pairs ? 'current' : ''}">${i < s.pairs ? '✓' : i + 1}</span>`).join(''), `Intentos: ${s.tries}`)}
        <div class="memory">${s.cards.map((c, i) => `<button class="mem-card ${c.done ? 'matched' : c.open ? 'revealed' : ''}" data-flip="${i}" ${c.done ? 'disabled' : ''} aria-label="${c.open || c.done ? esc(c.text) : 'carta boca abajo'}">${c.open || c.done ? esc(c.text) : '?'}</button>`).join('')}</div>
        ${tipHtml()}
      </section>`;
      return;
    }
    const r = s.round;
    const dots = Array.from({ length: ROUNDS }, (_, i) => {
      const res = s.results[i];
      const cls = res === undefined ? (i === s.idx ? 'current' : '') : res ? 'ok' : 'wrong';
      return `<span class="dot ${cls}">${res === undefined ? i + 1 : res ? '✓' : '×'}</span>`;
    }).join('');
    const feedback = s.locked ? (s.results.at(-1) ? `<p class="text-3xl font-bold text-green-600 text-center mt-5">¡Muy bien! ⭐</p>` : `<p class="text-2xl font-bold text-amber-600 text-center mt-5">Casi. Era <span class="read">${esc(r.answer)}</span></p>`) : '';

    let body;
    if (r.order) {
      const o = r.order;
      body = `
        <div class="grid grid-cols-3 gap-3 max-w-xl mx-auto mb-5">
          ${o.placed.map((c, i) => `<button class="slot" data-slot="${i}" aria-label="Caja ${i + 1}${c ? `: ${esc(c)}` : ' vacía'}">${c ? esc(c) : '○'}</button>`).join('')}
        </div>
        <div class="flex flex-wrap justify-center gap-3">
          ${o.chips.map((c) => `<button class="option read text-3xl !px-7 !py-4" draggable="true" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>
        <p class="text-center text-sm text-gray-500 mt-3">Toca o arrastra. Toca una caja para quitar su sílaba.</p>`;
    } else {
      const cols = r.options.length === 5 ? 'grid-cols-3 md:grid-cols-5' : 'grid-cols-2 md:grid-cols-4';
      body = `<div class="grid ${cols} gap-4">
        ${r.options.map((o, i) => {
          const state = s.locked ? (o.correct ? 'right' : (s.picked === i ? 'wrong' : 'opacity-50')) : '';
          return `<button class="option read ${state}" data-opt="${i}" aria-label="${esc(o.label)}" ${s.locked ? 'disabled' : ''}>${o.html}</button>`;
        }).join('')}
      </div>`;
    }

    el.innerHTML = `<section class="panel">
      ${header(dots, `Aciertos: ${s.results.filter(Boolean).length}`)}
      <p class="text-center text-purple-700 font-semibold">${r.skill}</p>
      <div class="board !min-h-[150px] mt-2 mb-4"><div class="board-text phrase">${r.prompt}</div></div>
      ${r.say ? `<div class="text-center mb-5"><button class="btn btn-soft" data-say>🔊 ${r.sayIsHint ? 'Pista: escuchar' : 'Otra vez'}</button></div>` : ''}
      ${body}
      ${feedback}
      ${tipHtml()}
    </section>`;
  }

  function drawFinish() {
    const won = s.won;
    el.innerHTML = `<section class="panel text-center">
      <div class="text-7xl" aria-hidden="true">${won ? '🏆' : '💪'}</div>
      <h1 class="h-title mt-2">${s.game === 'memory' ? '¡Memory completado!' : `${s.score} de ${ROUNDS}${won ? ' · ¡Has ganado!' : ''}`}</h1>
      <p class="lead">${won ? '¡Tarjeta sorpresa! Puede salir un sticker nuevo… o uno repetido.' : `Con ${TO_WIN} aciertos ganas tarjeta. ¡Otra vez!`}</p>
      ${won ? `<div class="mt-5">${rewardHtml()}</div>` : ''}
      <div class="flex flex-wrap justify-center gap-3 mt-6">
        <button class="btn btn-primary text-lg" data-retry>🔄 Jugar otra vez</button>
        <button class="btn text-lg" data-menu>🎮 Otro juego</button>
      </div>
    </section>`;
  }

  function draw() {
    if (s.phase === 'menu') drawMenu();
    else if (s.phase === 'play') drawPlay();
    else drawFinish();
  }

  on(el, 'click', '[data-game]', (b) => startGame(b.dataset.game));
  on(el, 'click', '[data-menu]', () => { timers.clear(); speech.stop(); set({ phase: 'menu' }); });
  on(el, 'click', '[data-retry]', () => startGame(s.game));
  on(el, 'click', '[data-say]', () => s.round?.say?.());
  on(el, 'click', '[data-opt]', (b) => { const i = Number(b.dataset.opt); answer(s.round.options[i].correct, i); });
  on(el, 'click', '[data-flip]', (b) => flip(Number(b.dataset.flip)));
  on(el, 'click', '[data-chip]', (b) => place(b.dataset.chip));
  on(el, 'click', '[data-slot]', (b) => unplace(Number(b.dataset.slot)));
  on(el, 'dragstart', '[data-chip]', (b, e) => e.dataTransfer?.setData('text/plain', b.dataset.chip));
  on(el, 'dragover', '[data-slot]', (_b, e) => e.preventDefault());
  on(el, 'dragenter', '[data-slot]', (b) => b.classList.add('drag-over'));
  on(el, 'dragleave', '[data-slot]', (b) => b.classList.remove('drag-over'));
  on(el, 'drop', '[data-slot]', (b, e) => {
    e.preventDefault();
    const chip = e.dataTransfer?.getData('text/plain');
    if (chip) place(chip, Number(b.dataset.slot));
  });
  bindReward(el, ctx);

  draw();
  return () => timers.clear();
}
