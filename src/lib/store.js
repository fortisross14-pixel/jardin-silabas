// Datos guardados en este navegador (localStorage), con valores por defecto
// y tolerancia a errores (modo privado, almacenamiento lleno…).

const PREFIX = 'silabas-magicas:';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); } catch { /* sin espacio o bloqueado */ }
}

export const DEFAULT_SETTINGS = {
  childName: 'Valentina',
  knownLetters: ['M', 'P', 'L', 'S'],
  includeComplex: false,
  rate: 1,
  voiceURI: null,
  adultGate: true,
  showImages: true,
  showSyllableColors: true,
  sessionType: 'palabras',
  sessionLength: 8,
};

function loadStickers() {
  const v = read('stickers', null);
  if (Array.isArray(v)) return v;
  // Álbum de la versión anterior (mismo navegador y misma dirección).
  try {
    const old = JSON.parse(localStorage.getItem('valentina-reading-stickers-v2') || 'null');
    if (Array.isArray(old)) return [...new Set(old)];
  } catch { /* nada */ }
  return [];
}

export const store = {
  settings: { ...DEFAULT_SETTINGS, ...read('settings', {}) },
  stickers: loadStickers(),
  progress: { items: {}, sessions: [], ...read('progress', {}) },

  updateSettings(patch) {
    this.settings = { ...this.settings, ...patch };
    write('settings', this.settings);
  },

  addSticker(id) {
    if (this.stickers.includes(id)) return false;
    this.stickers = [...this.stickers, id];
    write('stickers', this.stickers);
    return true;
  },

  /** result: 'ok' (lo lee sola) | 'help' (con ayuda) */
  record(key, result) {
    const item = this.progress.items[key] || { ok: 0, help: 0, last: null };
    item[result] += 1;
    item.last = new Date().toISOString();
    this.progress.items[key] = item;
    write('progress', this.progress);
  },

  addSession(entry) {
    this.progress.sessions = [{ date: new Date().toISOString(), ...entry }, ...this.progress.sessions].slice(0, 60);
    write('progress', this.progress);
  },

  resetProgress() {
    this.progress = { items: {}, sessions: [] };
    write('progress', this.progress);
  },
};
