// Voz en español con cola de frases.
//
// Antes: speak() cancelaba lo anterior y se llamaba otra vez con setTimeout(850ms),
// así que la sílaba quedaba cortada a medias. Ahora las partes van en cola, una tras otra.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
export const supported = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

let config = { rate: 1, voiceURI: null };
let voice = null;
let token = 0;
const alive = new Set(); // evita que Chrome libere la frase antes de que termine

export function listSpanishVoices() {
  if (!supported) return [];
  return synth.getVoices().filter((v) => /^es([-_]|$)/i.test(v.lang));
}

function chooseVoice() {
  const voices = listSpanishVoices();
  voice =
    voices.find((v) => v.voiceURI === config.voiceURI) ||
    voices.find((v) => /^es[-_]ES$/i.test(v.lang) && /google|microsoft|mónica|monica|paulina|lucia|lucía|elvira|helena|siri/i.test(v.name)) ||
    voices.find((v) => /^es[-_]ES$/i.test(v.lang)) ||
    voices[0] ||
    null;
}

export function configure(next) {
  config = { ...config, ...next };
  chooseVoice();
}

export function onVoicesChanged(fn) {
  if (!supported) return () => {};
  const handler = () => { chooseVoice(); fn(); };
  synth.addEventListener?.('voiceschanged', handler);
  return () => synth.removeEventListener?.('voiceschanged', handler);
}

if (supported) {
  chooseVoice();
  synth.addEventListener?.('voiceschanged', chooseVoice);
}

const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };
const OVERRIDES = {
  // La K suena como C/QU.
  ka: 'cá', ke: 'qué', ki: 'quí', ko: 'có', ku: 'cú',
  // La W suena /gu/ (wasabi, kiwi): «hue» se lee igual en cualquier voz.
  wa: 'huá', we: 'hué', wi: 'huí', wo: 'huó',
};

/**
 * Cómo decir una sílaba suelta.
 * Las voces leen «me», «pe» o «be» como palabras inglesas o como el nombre
 * de la letra. Con tilde en la vocal, toda voz española la lee como sílaba.
 * Devuelve null si no se puede decir aislada (la X: /ks/).
 */
export function syllableToSpeech(syl) {
  const s = String(syl).trim().toLowerCase();
  if (!s) return null;
  if (s.length === 1) return /[aeiou]/.test(s) ? s : null;
  if (s.includes('x')) return null;
  if (OVERRIDES[s]) return OVERRIDES[s];
  if (/[áéíóú]/.test(s)) return s;
  const idx = Math.max(...[...'aeiou'].map((v) => s.lastIndexOf(v)));
  if (idx < 0) return s;
  return s.slice(0, idx) + ACCENT[s[idx]] + s.slice(idx + 1);
}

export function stop() {
  token++;
  if (supported) synth.cancel();
}

/** iOS/Safari solo habla tras un toque: se «desbloquea» con una frase vacía. */
export function unlock() {
  if (!supported) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

/**
 * Dice una lista de partes en orden.
 * parte = { text, rate = 0.85, pause = 250 }
 */
export function say(parts) {
  const list = (Array.isArray(parts) ? parts : [parts])
    .map((p) => (typeof p === 'string' ? { text: p } : p))
    .filter((p) => p && p.text);
  if (!supported || !list.length) return Promise.resolve();
  const my = ++token;
  synth.cancel();
  return new Promise((resolve) => {
    let i = 0;
    const next = () => {
      if (my !== token || i >= list.length) { resolve(); return; }
      const part = list[i++];
      const u = new SpeechSynthesisUtterance(part.text);
      u.lang = voice?.lang || 'es-ES';
      if (voice) u.voice = voice;
      u.rate = Math.min(1.5, Math.max(0.4, (part.rate ?? 0.85) * config.rate));
      u.pitch = 1.05;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        alive.delete(u);
        setTimeout(next, part.pause ?? 250);
      };
      // Red de seguridad por si el navegador no avisa del final.
      const guard = setTimeout(finish, 1500 + (part.text.length * 160) / u.rate);
      u.onend = finish;
      u.onerror = finish;
      alive.add(u);
      synth.speak(u);
    };
    setTimeout(next, 80); // Chrome a veces pierde la frase si se habla justo tras cancel()
  });
}

export const sayWord = (word) => say({ text: word, rate: 0.8 });
export const sayPhrase = (text) => say({ text, rate: 0.8 });

export function saySyllable(syl, exampleWord) {
  const spoken = syllableToSpeech(syl);
  const parts = [];
  if (spoken) parts.push({ text: spoken, rate: 0.75, pause: 450 });
  if (exampleWord) parts.push({ text: exampleWord, rate: 0.8 });
  return say(parts);
}

/** «ma… no… mano»: sílabas despacio y luego la palabra entera. */
export function saySyllablesThenWord(syllables, word) {
  const spoken = syllables.map(syllableToSpeech);
  const parts = [];
  if (syllables.length > 1 && spoken.every(Boolean)) {
    spoken.forEach((text) => parts.push({ text, rate: 0.75, pause: 350 }));
    parts[parts.length - 1].pause = 600;
  }
  parts.push({ text: word, rate: 0.8 });
  return say(parts);
}
