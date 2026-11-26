// Juegos: 5 retos por partida, con 4 aciertos se gana una tarjeta.
// Cada juego trabaja una cosa distinta y usa las letras que ya conoce
// (si hay material suficiente; si no, lo más sencillo).
import { BASIC_SYLLABLES } from '../data/syllables.js';
import { STATEMENTS } from '../data/statements.js';
import { WORD_LIST } from '../data/words.js';
import { readableBy, wordItem } from '../lib/content.js';
import { celebrate, coloredWord, esc, makeTimers, on } from '../lib/dom.js';
import { pickDistinct, randomFrom, shuffle } from '../lib/random.js';
import { buildRound, listenRound, missingRound, similarSyllables, truthRound } from '../lib/rounds.js';
import { isSimpleWord, syllabifyPhrase } from '../lib/syllabify.js';
import { albumHtml, bindReward, rewardHtml } from './reward.js';

const ROUNDS = 5;
const TO_WIN = 4;
const BUBBLES_NEEDED = 3;

const GAMES = {
  listen: { icon: '🔊', title: 'Escucha y toca', blurb: 'Oye una sílaba o palabra y tócala.', skill: 'Oído → letra', bg: 'bg-blue-50', tip: 'Antes de tocar, que repita en voz alta lo que ha oído.' },
  readPicture: { icon: '👀', title: 'Lee y elige el dibujo', blurb: 'Sin sonido: lee la palabra y toca su dibujo.', skill: 'Leer → entender', bg: 'bg-green-50', tip: 'Que lea en alto antes de elegir. Si duda, tapad sílaba a sílaba.' },
  missing: { icon: '❓', title: '¿Qué sílaba falta?', blurb: 'A la palabra le falta un trozo. ¿Cuál?', skill: 'Sílabas dentro de palabras', bg: 'bg-yellow-50', tip: 'Que lea la palabra completa probando cada opción.' },
  build: { icon: '🧩', title: 'Construye la palabra', blurb: 'Mira el dibujo y ordena las sílabas. ¡Sobra una!', skill: 'Formar palabras', bg: 'bg-pink-50', tip: 'Que diga cada sílaba al ponerla, y la palabra entera al final.' },
  bubbles: { icon: '🫧', title: 'Atrapa la sílaba', blurb: 'Explota las burbujas con la sílaba buena.', skill: 'Reconocer rápido', bg: 'bg-cyan-50', tip: 'Que lea en alto cada burbuja que toca.' },
  truth: { icon: '✅', title: '¿Verdad o mentira?', blurb: 'Lee la frase: ¿es verdad o es broma?', skill: 'Entender frases', bg: 'bg-orange-50', tip: 'Ella lee, tú no. Después preguntad por qué es verdad o mentira.' },
  memory: { icon: '🧠', title: 'Memory', blurb: 'Parejas: MA ↔ ma, o palabra ↔ dibujo.', skill: 'Memoria y lectura', bg: 'bg-rose-50', tip: 'Que lea cada carta en alto al darle la vuelta.' },
};

export function render(el, ctx) {
  const { store, speech } = ctx;
  const timers = makeTimers();
  const can = readableBy(store.settings);

  // ---------- Material ----------
  const allWords = WORD_LIST.map(wordItem);
  const mine = (min, filter) => {
    const own = allWords.filter((w) => can.word(w.text) && filter(w));
    return own.length >= min ? own : allWords.filter((w) => isSimpleWord(w.text) && filter(w));
  };
  const cv = Object.values(BASIC_SYLLABLES).flat().map(([x]) => x).filter((x) => /^[bcdfgjlmnñprstvz][aeiou]$/.test(x));
  const mySyl = cv.filter((x) => can.known.has(x[0].toUpperCase()));
  const syllables = mySyl.length >= 6 ? mySyl : cv;
  const pictured = mine(6, (w) => !!w.emoji);
  const listenWords = mine(6, (w) => w.text.length >= 3 && w.text.length <= 7);
  const vowelsOnly = store.settings.knownLetters.length === 0;
  const statements = (() => {
    const own = STATEMENTS.filter(([, yes, no]) => can.phrase(yes) && can.phrase(no));
    return own.length >= 6 ? own : STATEMENTS;
  })();

  let s = { phase: 'menu' };
  const set = (patch) => { s = { ...s, ...patch }; draw(); };
  let bubbleTimer = null;
  const stopBubbles = () => { clearInterval(bubbleTimer); bubbleTimer = null; };

  // ---------- Retos ----------
  function makeRound(game, idx, prev) {
    if (game === 'listen') {
      const r = listenRound(idx, { syllables, words: listenWords, vowelsOnly }, prev);
      const say = r.kind === 'word' ? () => speech.sayWord(r.answer) : () => speech.saySyllable(r.answer);
      return { ...r, key: r.answer, label: r.answer, say, auto: true };
    }
    if (game === 'readPicture') {
      const w = randomFrom(pictured.filter((x) => x.text !== prev));
      const options = shuffle([w, ...pickDistinct(pictured, 3, (x) => x.emoji, [w.emoji])]);
      return { key: w.text, word: w, label: w.text, options, after: () => speech.saySyllablesThenWord(w.syllables, w.text) };
    }
    if (game === 'missing') {
      const r = missingRound(pictured, syllables, prev);
      return { ...r, key: r.word.text, label: r.word.text, after: () => speech.saySyllablesThenWord(r.word.syllables, r.word.text) };
    }
    if (game === 'build') {
      const r = buildRound(pictured, syllables, prev);
      return { ...r, key: r.word.text, label: r.word.syllables.join(' · '), say: () => speech.sayWord(r.word.text), hint: true, after: () => speech.saySyllablesThenWord(r.word.syllables, r.word.text) };
    }
    if (game === 'bubbles') {
      const target = randomFrom(syllables.filter((x) => x !== prev));
      return { key: target, target, label: target, others: similarSyllables(target, syllables, 4), caught: 0, mistakes: 0, say: () => speech.saySyllable(target), auto: true };
    }
    if (game === 'truth') {
      const r = truthRound(statements, prev);
      return { ...r, label: r.isTrue ? 'Verdad' : 'Mentira', after: () => speech.sayPhrase(r.text) };
    }
    return null;
  }

  function startGame(game, memoryMode = 'case') {
    timers.clear(); stopBubbles(); speech.stop();
    if (game === 'memory') {
      let cards;
      if (memoryMode === 'picture') {
        const ws = shuffle(pictured).slice(0, 5);
        cards = ws.flatMap((w) => [{ pair: w.text, text: w.text, say: w.text }, { pair: w.text, text: w.emoji, pic: true, say: w.text }]);
      } else {
        const syls = shuffle(syllables).slice(0, 5);
        cards = syls.flatMap((x) => [{ pair: x, text: x.toUpperCase(), syl: x }, { pair: x, text: x, syl: x }]);
      }
      set({ phase: 'play', game, memoryMode, cards: shuffle(cards).map((c) => ({ ...c, open: false, done: false })), first: null, pairs: 0, tries: 0, lock: false });
      return;
    }
    const round = makeRound(game, 0);
    set({ phase: 'play', game, round, idx: 0, results: [], locked: false, picked: null });
    afterDraw();
  }

  /** Lo que pasa al empezar cada reto (voz automática, burbujas). */
  function afterDraw() {
    const r = s.round;
    if (r.auto && r.say) timers.set(r.say, 350);
    if (s.game === 'bubbles') startBubbles();
  }

  function answer(correct, picked = null) {
    if (s.locked) return;
    stopBubbles();
    const results = [...s.results, correct];
    set({ locked: true, results, picked });
    if (correct) {
      celebrate(6);
      if (s.round.after) s.round.after(); else speech.say('¡Muy bien!');
    } else if (s.round.after) {
      s.round.after();
    } else {
      speech.say(`Era ${s.round.label}`);
    }
    timers.set(() => {
      if (results.length >= ROUNDS) { finish(results.filter(Boolean).length); return; }
      const round = makeRound(s.game, s.idx + 1, s.round.key);
      set({ round, idx: s.idx + 1, locked: false, picked: null });
      afterDraw();
    }, correct ? 1900 : 2600);
  }

  function finish(score) {
    stopBubbles();
    const won = s.game === 'memory' || score >= TO_WIN;
    set({ phase: 'finish', score, won });
    if (won) celebrate(16);
  }

  // ---------- Burbujas ----------
  function startBubbles() {
    const area = el.querySelector('[data-bubble-area]');
    if (!area) return;
    const r = s.round;
    // Una buena de cada tres, en orden al azar.
    let bag = [];
    const spawn = () => {
      if (!bag.length) bag = shuffle([true, false, false]);
      const isTarget = bag.pop();
      const b = document.createElement('button');
      b.className = 'bubble read';
      b.dataset.bubble = isTarget ? 'yes' : 'no';
      b.textContent = isTarget ? r.target : randomFrom(r.others);
      b.style.left = `${5 + Math.random() * 78}%`;
      b.style.animationDuration = `${6.5 + Math.random() * 2}s`;
      b.addEventListener('animationend', () => b.remove());
      area.appendChild(b);
    };
    spawn();
    bubbleTimer = setInterval(spawn, 1100);
    timers.set(() => { if (!s.locked && s.round === r) answer(false); }, 35000);
  }

  function popBubble(b) {
    if (s.locked || b.classList.contains('popped')) return;
    const r = s.round;
    if (b.dataset.bubble === 'yes') {
      b.classList.add('popped');
      r.caught += 1;
      speech.saySyllable(r.target);
      setTimeout(() => b.remove(), 300);
    } else {
      b.classList.add('nope');
      r.mistakes += 1;
    }
    const counter = el.querySelector('[data-bubble-count]');
    if (counter) counter.textContent = '🫧'.repeat(r.caught) + '⚪'.repeat(Math.max(0, BUBBLES_NEEDED - r.caught));
    if (r.caught >= BUBBLES_NEEDED) answer(r.mistakes <= 1);
  }

  // ---------- Memory ----------
  function flip(i) {
    const card = s.cards[i];
    if (s.lock || card.open || card.done) return;
    const cards = s.cards.map((c, j) => (j === i ? { ...c, open: true } : c));
    if (card.syl) speech.saySyllable(card.syl); else speech.sayWord(card.say);
    if (s.first === null) { set({ cards, first: i }); return; }
    const a = cards[s.first];
    const tries = s.tries + 1;
    if (a.pair === card.pair) {
      const pairs = s.pairs + 1;
      set({ cards: cards.map((c) => (c.pair === card.pair ? { ...c, done: true } : c)), first: null, pairs, tries });
      celebrate(4);
      if (pairs === 5) timers.set(() => finish(5), 1200);
    } else {
      set({ cards, first: null, tries, lock: true });
      timers.set(() => set({ cards: s.cards.map((c) => (c.done ? c : { ...c, open: false })), lock: false }), 1100);
    }
  }

  // ---------- Construir ----------
  function place(id, slot) {
    if (s.locked) return;
    const r = s.round;
    const chip = r.chips.find((c) => c.id === id);
    if (!chip || r.placed.some((p) => p?.id === id)) return;
    const placed = [...r.placed];
    const at = slot ?? placed.indexOf(null);
    if (at < 0 || placed[at]) return;
    placed[at] = chip;
    speech.saySyllable(chip.text);
    set({ round: { ...r, placed } });
    if (placed.every(Boolean)) {
      const ok = placed.map((p) => p.text).join('|') === r.word.syllables.join('|');
      timers.set(() => answer(ok), 400);
    }
  }
  function unplace(slot) {
    if (s.locked || !s.round.placed[slot]) return;
    const placed = [...s.round.placed];
    placed[slot] = null;
    set({ round: { ...s.round, placed } });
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
          ${Object.entries(GAMES).map(([id, g]) => (id === 'memory' ? `
            <div class="card ${g.bg} p-5 !text-left">
              <div class="text-4xl" aria-hidden="true">${g.icon}</div>
              <div class="text-xl font-bold text-purple-700 mt-1">${g.title}</div>
              <p class="text-gray-600">${g.blurb}</p>
              <div class="flex gap-2 mt-3">
                <button class="btn" data-memory="case">Aa · aa</button>
                <button class="btn" data-memory="picture">🖼️ · palabra</button>
              </div>
            </div>` : `
            <button class="card ${g.bg} p-5 !text-left" data-game="${id}">
              <div class="text-4xl" aria-hidden="true">${g.icon}</div>
              <div class="text-xl font-bold text-purple-700 mt-1">${g.title}</div>
              <p class="text-gray-600">${g.blurb}</p>
            </button>`)).join('')}
        </div>
        <div class="mt-6">${albumHtml(store)}</div>
      </section>`;
  }

  function header(progressHtml, right) {
    const g = GAMES[s.game];
    return `
      <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
        <button class="btn" data-menu>← Juegos</button>
        <h1 class="text-2xl font-bold text-purple-700">${g.icon} ${g.title}</h1>
        <span class="font-bold text-purple-700">${right}</span>
      </div>
      <div class="flex justify-center gap-2 mb-2">${progressHtml}</div>
      <p class="text-center text-purple-700 font-semibold mb-3">${g.skill}</p>`;
  }

  const tipHtml = () => `<details class="tip mt-6"><summary>💡 Para el adulto</summary><ul><li>${GAMES[s.game].tip}</li></ul></details>`;

  const optionClass = (i, correct) => (s.locked ? (correct ? 'right' : s.picked === i ? 'wrong' : 'opacity-50') : '');

  function bodyFor(r) {
    const g = s.game;
    if (g === 'listen') {
      const big = r.kind === 'word' ? 'text-4xl' : 'text-6xl';
      const cols = r.options.length === 5 ? 'grid-cols-3 md:grid-cols-5' : 'grid-cols-2 md:grid-cols-4';
      return `
        <div class="board !min-h-[120px] mb-3"><div class="text-6xl" aria-hidden="true">👂</div></div>
        <div class="text-center mb-5"><button class="btn btn-soft" data-say>🔊 Otra vez</button></div>
        <div class="grid ${cols} gap-4">${r.options.map((o, i) => `<button class="option read ${optionClass(i, o === r.answer)}" data-opt="${i}" ${s.locked ? 'disabled' : ''}><span class="${big}">${esc(o)}</span></button>`).join('')}</div>`;
    }
    if (g === 'readPicture') {
      return `
        <div class="board !min-h-[150px] mb-5"><div class="board-text">${esc(r.word.text)}</div></div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">${r.options.map((o, i) => `<button class="option ${optionClass(i, o === r.word)}" data-opt="${i}" aria-label="${esc(o.text)}" ${s.locked ? 'disabled' : ''}><span class="text-6xl" aria-hidden="true">${o.emoji}</span></button>`).join('')}</div>`;
    }
    if (g === 'missing') {
      const parts = r.word.syllables.map((syl, i) => (i === r.hole
        ? `<span class="gap-slot">${s.locked ? esc(r.answer) : '?'}</span>`
        : `<span>${esc(syl)}</span>`)).join('');
      return `
        <div class="board !min-h-[180px] mb-5"><div class="text-6xl mb-2" aria-hidden="true">${r.word.emoji}</div><div class="board-text">${parts}</div></div>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">${r.options.map((o, i) => `<button class="option read ${optionClass(i, o === r.answer)}" data-opt="${i}" ${s.locked ? 'disabled' : ''}><span class="text-5xl">${esc(o)}</span></button>`).join('')}</div>`;
    }
    if (g === 'build') {
      const used = new Set(r.placed.filter(Boolean).map((p) => p.id));
      const cols = { 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4' }[r.placed.length];
      return `
        <div class="board !min-h-[140px] mb-3"><div class="text-7xl" aria-hidden="true">${r.word.emoji}</div></div>
        <div class="text-center mb-4"><button class="btn btn-soft" data-say>🔊 Pista: escuchar</button></div>
        <div class="grid ${cols} gap-3 max-w-2xl mx-auto mb-5">
          ${r.placed.map((c, i) => `<button class="slot" data-slot="${i}" aria-label="Caja ${i + 1}${c ? `: ${esc(c.text)}` : ' vacía'}">${c ? esc(c.text) : '○'}</button>`).join('')}
        </div>
        <div class="flex flex-wrap justify-center gap-3">
          ${r.chips.filter((c) => !used.has(c.id)).map((c) => `<button class="option read text-3xl !px-7 !py-4" draggable="true" data-chip="${c.id}">${esc(c.text)}</button>`).join('')}
        </div>
        <p class="text-center text-sm text-gray-500 mt-3">Toca o arrastra. Toca una caja para quitarla.</p>`;
    }
    if (g === 'bubbles') {
      return `
        <div class="flex items-center justify-center gap-4 mb-3">
          <span class="text-lg">Atrapa:</span>
          <span class="read text-5xl font-bold text-purple-700 bg-purple-100 rounded-2xl px-5 py-1">${esc(r.target)}</span>
          <button class="btn btn-soft" data-say aria-label="Escuchar">🔊</button>
        </div>
        <p class="text-center text-2xl mb-2" data-bubble-count aria-live="polite">${'⚪'.repeat(BUBBLES_NEEDED)}</p>
        <div class="bubble-area" data-bubble-area></div>`;
    }
    if (g === 'truth') {
      let n = 0;
      const phrase = syllabifyPhrase(r.text).map(({ word, syllables: sy }) => {
        const html = store.settings.showSyllableColors ? coloredWord(sy, n) : esc(word);
        n += sy.length;
        return `<span class="word">${html}</span>`;
      }).join(' ');
      return `
        <div class="board !min-h-[200px] mb-5"><div class="text-7xl mb-3" aria-hidden="true">${r.emoji}</div><div class="board-text phrase">${phrase}</div></div>
        <div class="grid grid-cols-2 gap-4 max-w-xl mx-auto">
          <button class="option ${optionClass(0, r.isTrue)}" data-opt="0" ${s.locked ? 'disabled' : ''}><span class="text-5xl" aria-hidden="true">👍</span><div class="text-2xl">Verdad</div></button>
          <button class="option ${optionClass(1, !r.isTrue)}" data-opt="1" ${s.locked ? 'disabled' : ''}><span class="text-5xl" aria-hidden="true">🤪</span><div class="text-2xl">Mentira</div></button>
        </div>`;
    }
    return '';
  }

  function isCorrect(i) {
    const r = s.round;
    if (s.game === 'listen' || s.game === 'missing') return r.options[i] === r.answer;
    if (s.game === 'readPicture') return r.options[i] === r.word;
    if (s.game === 'truth') return (i === 0) === r.isTrue;
    return false;
  }

  function drawPlay() {
    if (s.game === 'memory') {
      el.innerHTML = `<section class="panel">
        ${header(Array.from({ length: 5 }, (_, i) => `<span class="dot ${i < s.pairs ? 'ok' : i === s.pairs ? 'current' : ''}">${i < s.pairs ? '✓' : i + 1}</span>`).join(''), `Intentos: ${s.tries}`)}
        <div class="memory">${s.cards.map((c, i) => {
          const shown = c.open || c.done;
          return `<button class="mem-card ${c.done ? 'matched' : c.open ? 'revealed' : ''} ${c.pic && shown ? '!text-5xl' : ''}" data-flip="${i}" ${c.done ? 'disabled' : ''} aria-label="${shown ? esc(c.pic ? c.say : c.text) : 'carta boca abajo'}">${shown ? esc(c.text) : '?'}</button>`;
        }).join('')}</div>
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
    const feedback = s.locked
      ? (s.results.at(-1)
        ? '<p class="text-3xl font-bold text-green-600 text-center mt-5">¡Muy bien! ⭐</p>'
        : `<p class="text-2xl font-bold text-amber-600 text-center mt-5">Casi. Era <span class="read">${esc(r.label)}</span></p>`)
      : '';
    el.innerHTML = `<section class="panel">
      ${header(dots, `Aciertos: ${s.results.filter(Boolean).length}`)}
      ${bodyFor(r)}
      ${feedback}
      ${tipHtml()}
    </section>`;
  }

  function drawFinish() {
    el.innerHTML = `<section class="panel text-center">
      <div class="text-7xl" aria-hidden="true">${s.won ? '🏆' : '💪'}</div>
      <h1 class="h-title mt-2">${s.game === 'memory' ? `¡Memory en ${s.tries} intentos!` : `${s.score} de ${ROUNDS}${s.won ? ' · ¡Has ganado!' : ''}`}</h1>
      <p class="lead">${s.won ? '¡Tarjeta sorpresa!' : `Con ${TO_WIN} aciertos ganas tarjeta. ¡Otra vez!`}</p>
      ${s.won ? `<div class="mt-5">${rewardHtml()}</div>` : ''}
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
  on(el, 'click', '[data-memory]', (b) => startGame('memory', b.dataset.memory));
  on(el, 'click', '[data-menu]', () => { timers.clear(); stopBubbles(); speech.stop(); set({ phase: 'menu' }); });
  on(el, 'click', '[data-retry]', () => startGame(s.game, s.memoryMode));
  on(el, 'click', '[data-say]', () => s.round?.say?.());
  on(el, 'click', '[data-opt]', (b) => { const i = Number(b.dataset.opt); answer(isCorrect(i), i); });
  on(el, 'click', '[data-flip]', (b) => flip(Number(b.dataset.flip)));
  on(el, 'click', '[data-chip]', (b) => place(Number(b.dataset.chip)));
  on(el, 'click', '[data-slot]', (b) => unplace(Number(b.dataset.slot)));
  on(el, 'pointerdown', '[data-bubble]', (b, e) => { e.preventDefault(); popBubble(b); });
  on(el, 'dragstart', '[data-chip]', (b, e) => e.dataTransfer?.setData('text/plain', b.dataset.chip));
  on(el, 'dragover', '[data-slot]', (_b, e) => e.preventDefault());
  on(el, 'dragenter', '[data-slot]', (b) => b.classList.add('drag-over'));
  on(el, 'dragleave', '[data-slot]', (b) => b.classList.remove('drag-over'));
  on(el, 'drop', '[data-slot]', (b, e) => {
    e.preventDefault();
    const id = e.dataTransfer?.getData('text/plain');
    if (id !== '' && id !== undefined) place(Number(id), Number(b.dataset.slot));
  });
  bindReward(el, ctx);

  draw();
  return () => { timers.clear(); stopBubbles(); };
}
