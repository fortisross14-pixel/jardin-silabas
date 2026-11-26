// Palabras para leer. Las sílabas se calculan solas (lib/syllabify.js).
// Solo lleva dibujo cuando el emoji representa la palabra sin dudas.

export const WORDS = [
  // Directas (consonante + vocal)
  ['mamá', '👩'], ['papá', '👨'], ['mano', '✋'], ['mono', '🐒'], ['mimo', '🤗'], ['mapa', '🗺️'], ['mesa'], ['mula'], ['ama'], ['amo'],
  ['pato', '🦆'], ['pera', '🍐'], ['pipa'], ['puma', '🐆'], ['pala'], ['palo'], ['pelo'], ['pino', '🌲'], ['pomo'], ['papel', '📄'],
  ['sapo', '🐸'], ['sopa', '🍲'], ['seta', '🍄'], ['sofá', '🛋️'], ['suma', '➕'], ['oso', '🐻'], ['mesa'], ['masa'], ['paso'], ['peso'],
  ['luna', '🌙'], ['lobo', '🐺'], ['lima', '🍋'], ['lupa', '🔍'], ['loro', '🦜'], ['lata', '🥫'], ['ala'], ['sala'], ['pila', '🔋'],
  ['tomate', '🍅'], ['taza', '☕'], ['toro', '🐂'], ['tela'], ['topo'], ['pata'], ['pelota', '⚽'], ['maleta', '🧳'], ['paloma', '🕊️'], ['patata', '🥔'],
  ['dado', '🎲'], ['dedo', '👆'], ['duna', '🏜️'], ['moneda', '🪙'], ['nido', '🐣'], ['nube', '☁️'], ['nata'], ['luna', '🌙'], ['enano'], ['mono', '🐒'],
  ['boca', '👄'], ['bota', '🥾'], ['bebé', '👶'], ['bata'], ['vaca', '🐄'], ['vela', '🕯️'], ['uva', '🍇'], ['nave', '🚀'],
  ['casa', '🏠'], ['cama', '🛏️'], ['cuna'], ['coco', '🥥'], ['cara'], ['copa', '🏆'], ['foca', '🦭'], ['foto', '📷'], ['café'], ['cine', '🎬'],
  ['gato', '🐱'], ['goma'], ['gorila', '🦍'], ['rosa', '🌹'], ['ropa', '👕'], ['rata', '🐀'], ['pera', '🍐'], ['jirafa', '🦒'], ['joya', '💎'], ['yoyó', '🪀'],
  ['zapato', '👟'], ['zumo', '🧃'], ['piña', '🍍'], ['niño', '👦'], ['niña', '👧'], ['caballo', '🐴'], ['silla', '🪑'], ['pollo', '🐔'], ['llave', '🔑'],
  ['coche', '🚗'], ['leche', '🥛'], ['noche', '🌃'], ['chocolate', '🍫'], ['perro', '🐶'], ['burro'], ['queso', '🧀'], ['hada', '🧚'], ['helado', '🍦'], ['hoja', '🍃'],
  ['humo', '💨'], ['kiwi', '🥝'], ['taxi', '🚕'], ['mariposa', '🦋'], ['camino'], ['manada'], ['morado'], ['cometa', '🪁'], ['muñeca', '🪆'], ['pepino', '🥒'],
  // Con trabadas, cerradas o diptongos
  ['tren', '🚆'], ['flor', '🌸'], ['sol', '☀️'], ['pan', '🍞'], ['mar', '🌊'], ['pez', '🐟'], ['sal', '🧂'], ['plato', '🍽️'], ['pluma', '🪶'], ['bruja', '🧙'],
  ['fresa', '🍓'], ['globo', '🎈'], ['dragón', '🐉'], ['árbol', '🌳'], ['ratón', '🐭'], ['león', '🦁'], ['camión', '🚚'], ['libro', '📖'], ['lápiz', '✏️'], ['reloj', '⌚'],
  ['nariz', '👃'], ['pie', '🦶'], ['huevo', '🥚'], ['avión', '✈️'], ['cebra', '🦓'], ['tigre', '🐅'], ['princesa', '👸'], ['castillo', '🏰'], ['estrella', '⭐'], ['conejo', '🐰'],
  ['tortuga', '🐢'], ['elefante', '🐘'], ['cocodrilo', '🐊'], ['pingüino', '🐧'], ['unicornio', '🦄'], ['arcoíris', '🌈'], ['plátano', '🍌'], ['pesca', '🎣'], ['redondo'], ['lluvia', '🌧️'],
  ['churro'], ['guitarra', '🎸'], ['jamón', '🍖'], ['fuego', '🔥'], ['cielo'], ['tienda', '🏪'], ['bici', '🚲'], ['barco', '⛵'], ['granja', '🚜'], ['grillo', '🦗'],
];

/** Lista sin duplicados: [{word, emoji}] */
export const WORD_LIST = [...new Map(WORDS.map(([word, emoji]) => [word, { word, emoji: emoji || null }])).values()];
