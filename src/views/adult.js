// Ajustes y progreso, para el adulto.
import { buildPools } from '../lib/content.js';
import { esc, on } from '../lib/dom.js';
import { TEACHING_ORDER } from '../lib/graphemes.js';

const label = (key) => key.slice(2);

export function render(el, { store, speech }) {
  let offVoices = () => {};

  const draw = () => {
    const s = store.settings;
    const known = new Set(s.knownLetters);
    const pools = buildPools(s);
    const voices = speech.listSpanishVoices();
    const items = Object.entries(store.progress.items);
    const hard = items.filter(([, p]) => p.help > p.ok).sort((a, b) => b[1].help - a[1].help).slice(0, 24);
    const easy = items.filter(([, p]) => p.ok >= 3 && p.ok >= p.help * 3).slice(0, 40);
    const sessions = store.progress.sessions.slice(0, 7);
    const fmt = (iso) => new Date(iso).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

    el.innerHTML = `
      <section class="panel">
        <h1 class="h-title">⚙️ Para el adulto</h1>
        <p class="lead">Ajusta lo que lee y mira cómo va.</p>

        <div class="grid lg:grid-cols-2 gap-6 mt-6">
          <div>
            <h2 class="text-xl font-bold mb-1">Letras que ya conoce</h2>
            <p class="text-gray-600 text-sm mb-3">Las vocales van siempre. Sale solo lo que se puede leer con estas.</p>
            <div class="flex flex-wrap gap-2">
              ${TEACHING_ORDER.map((l) => `<button class="btn read !min-w-14 text-xl" data-letter="${l}" aria-pressed="${known.has(l)}">${l}</button>`).join('')}
            </div>
            <label class="flex items-center gap-3 mt-4 text-lg">
              <input type="checkbox" class="w-6 h-6 accent-purple-600" data-complex ${s.includeComplex ? 'checked' : ''} />
              Incluir trabadas, cerradas y diptongos (tren, sol, pie)
            </label>
            <p class="mt-3 text-purple-700 font-semibold">Ahora: ${pools.syllables.length} sílabas · ${pools.words.length} palabras · ${pools.phrases.length} frases</p>
          </div>

          <div class="grid gap-4 content-start">
            <label class="block">
              <span class="text-xl font-bold">Nombre</span>
              <input data-name type="text" value="${esc(s.childName)}" maxlength="20" class="mt-1 w-full border-2 border-purple-200 rounded-2xl px-4 py-2 text-xl" />
            </label>

            <div>
              <span class="text-xl font-bold">Voz</span>
              ${speech.supported ? `
                <select data-voice class="mt-1 w-full border-2 border-purple-200 rounded-2xl px-3 py-2 text-lg bg-white">
                  <option value="">Automática (español de España si hay)</option>
                  ${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === s.voiceURI ? 'selected' : ''}>${esc(v.name)} · ${esc(v.lang)}</option>`).join('')}
                </select>
                ${voices.length ? '' : '<p class="text-sm text-amber-700 mt-1">Este navegador no tiene voces en español. Prueba con Chrome o instala una voz española en el sistema.</p>'}
                <label class="flex items-center gap-3 mt-3">Velocidad
                  <input data-rate type="range" min="0.6" max="1.3" step="0.05" value="${s.rate}" class="flex-1 accent-purple-600" />
                  <span class="w-12 text-right">${Math.round(s.rate * 100)}%</span>
                </label>
                <button class="btn btn-soft mt-2" data-test>🔊 Probar: «ma… pa… mamá»</button>
              ` : '<p class="text-amber-700">Este navegador no puede hablar. El resto funciona igual.</p>'}
            </div>

            <label class="flex items-center gap-3 text-lg">
              <input type="checkbox" class="w-6 h-6 accent-purple-600" data-gate ${s.adultGate ? 'checked' : ''} />
              Pedir una suma de adulto al abrir
            </label>
          </div>
        </div>
      </section>

      <section class="panel mt-6">
        <h2 class="text-2xl font-bold text-purple-700">📈 Cómo va</h2>
        <div class="grid md:grid-cols-3 gap-4 mt-4">
          <div class="bg-amber-50 rounded-3xl p-4">
            <h3 class="font-bold">🤝 Le cuesta (${hard.length})</h3>
            <p class="read text-xl mt-2 leading-relaxed">${hard.map(([k]) => esc(label(k))).join(' · ') || '<span class="text-gray-500 text-base">Nada todavía</span>'}</p>
          </div>
          <div class="bg-green-50 rounded-3xl p-4">
            <h3 class="font-bold">✅ Ya lo lee sola (${easy.length})</h3>
            <p class="read text-xl mt-2 leading-relaxed">${easy.map(([k]) => esc(label(k))).join(' · ') || '<span class="text-gray-500 text-base">Nada todavía</span>'}</p>
          </div>
          <div class="bg-purple-50 rounded-3xl p-4">
            <h3 class="font-bold">📅 Últimas sesiones</h3>
            <ul class="mt-2">${sessions.map((x) => `<li>${fmt(x.date)} · ✅ ${x.ok} · 🤝 ${x.help}</li>`).join('') || '<li class="text-gray-500">Ninguna todavía</li>'}</ul>
          </div>
        </div>
        <p class="text-sm text-gray-500 mt-4">Se guarda solo en este dispositivo y navegador.</p>
        <button class="btn mt-2" data-reset>🗑️ Borrar progreso</button>
      </section>`;
  };

  on(el, 'click', '[data-letter]', (b) => {
    const l = b.dataset.letter;
    const set = new Set(store.settings.knownLetters);
    set.has(l) ? set.delete(l) : set.add(l);
    store.updateSettings({ knownLetters: TEACHING_ORDER.filter((x) => set.has(x)) });
    draw();
  });
  on(el, 'change', '[data-complex]', (i) => { store.updateSettings({ includeComplex: i.checked }); draw(); });
  on(el, 'change', '[data-gate]', (i) => store.updateSettings({ adultGate: i.checked }));
  on(el, 'change', '[data-name]', (i) => { store.updateSettings({ childName: i.value.trim() || 'Valentina' }); draw(); });
  on(el, 'change', '[data-voice]', (sel) => {
    store.updateSettings({ voiceURI: sel.value || null });
    speech.configure({ voiceURI: sel.value || null });
  });
  on(el, 'input', '[data-rate]', (r) => {
    const rate = Number(r.value);
    store.updateSettings({ rate });
    speech.configure({ rate });
    r.nextElementSibling.textContent = `${Math.round(rate * 100)}%`;
  });
  on(el, 'click', '[data-test]', () => speech.saySyllablesThenWord(['ma', 'pa'], 'mamá'));
  on(el, 'click', '[data-reset]', () => {
    if (confirm('¿Borrar todo el progreso de lectura? (El álbum de stickers se queda.)')) { store.resetProgress(); draw(); }
  });

  draw();
  offVoices = speech.onVoicesChanged(draw);
  return () => offVoices();
}
