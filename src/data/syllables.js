// [sílaba, palabra de ejemplo, dibujo]
// En directas, trabadas y especiales la palabra contiene una sílaba que EMPIEZA por la sílaba.
// En cerradas/inversas, una sílaba que TERMINA en ella. Lo comprueban los tests.

export const VOWELS = [
  { letter: 'A', word: 'araña', emoji: '🕷️', color: '#e11d48' },
  { letter: 'E', word: 'elefante', emoji: '🐘', color: '#c2410c' },
  { letter: 'I', word: 'iguana', emoji: '🦎', color: '#a16207' },
  { letter: 'O', word: 'oso', emoji: '🐻', color: '#15803d' },
  { letter: 'U', word: 'uvas', emoji: '🍇', color: '#2563eb' },
];

export const BASIC_SYLLABLES = {
  M: [['ma', 'mano', '✋'], ['me', 'mesa', '🍽️'], ['mi', 'miel', '🍯'], ['mo', 'mono', '🐒'], ['mu', 'muñeca', '🪆']],
  P: [['pa', 'pato', '🦆'], ['pe', 'pera', '🍐'], ['pi', 'piña', '🍍'], ['po', 'pollo', '🐔'], ['pu', 'puma', '🐆']],
  L: [['la', 'lana', '🧶'], ['le', 'león', '🦁'], ['li', 'lima', '🍋'], ['lo', 'lobo', '🐺'], ['lu', 'luna', '🌙']],
  S: [['sa', 'sapo', '🐸'], ['se', 'seta', '🍄'], ['si', 'silla', '🪑'], ['so', 'sopa', '🍲'], ['su', 'suma', '➕']],
  T: [['ta', 'taza', '☕'], ['te', 'tomate', '🍅'], ['ti', 'tigre', '🐅'], ['to', 'toro', '🐂'], ['tu', 'tulipán', '🌷']],
  D: [['da', 'dado', '🎲'], ['de', 'dedo', '👆'], ['di', 'dinosaurio', '🦕'], ['do', 'domingo', '📅'], ['du', 'ducha', '🚿']],
  N: [['na', 'naranja', '🍊'], ['ne', 'nene', '👶'], ['ni', 'nido', '🐣'], ['no', 'noche', '🌃'], ['nu', 'nube', '☁️']],
  F: [['fa', 'familia', '👪'], ['fe', 'feliz', '😊'], ['fi', 'ficha', '🧩'], ['fo', 'foca', '🦭'], ['fu', 'fuego', '🔥']],
  B: [['ba', 'barco', '⛵'], ['be', 'bebé', '👶'], ['bi', 'bici', '🚲'], ['bo', 'boca', '👄'], ['bu', 'búho', '🦉']],
  V: [['va', 'vaca', '🐄'], ['ve', 'vela', '🕯️'], ['vi', 'violín', '🎻'], ['vo', 'volcán', '🌋'], ['vu', 'vuelo', '✈️']],
  C: [['ca', 'casa', '🏠'], ['ce', 'cebra', '🦓'], ['ci', 'cine', '🎬'], ['co', 'coche', '🚗'], ['cu', 'cuna', '🛏️']],
  R: [['ra', 'ratón', '🐭'], ['re', 'rey', '👑'], ['ri', 'risa', '😄'], ['ro', 'rosa', '🌹'], ['ru', 'rueda', '🛞']],
  G: [['ga', 'gato', '🐱'], ['ge', 'gelatina', '🍮'], ['gi', 'girasol', '🌻'], ['go', 'gorro', '🧢'], ['gu', 'gusano', '🐛']],
  J: [['ja', 'jamón', '🍖'], ['je', 'jersey', '🧶'], ['ji', 'jirafa', '🦒'], ['jo', 'joya', '💎'], ['ju', 'juguete', '🧸']],
  'Ñ': [['ña', 'piñata', '🪅'], ['ñe', 'muñeca', '🪆'], ['ñi', 'meñique', '🤙'], ['ño', 'niño', '👦'], ['ñu', 'ñu', '🐃']],
  Z: [['za', 'zapato', '👟'], ['zo', 'zorro', '🦊'], ['zu', 'zumo', '🧃']],
  H: [['ha', 'hada', '🧚'], ['he', 'helado', '🍦'], ['hi', 'hilo', '🧵'], ['ho', 'hoja', '🍃'], ['hu', 'huevo', '🥚']],
  Q: [['que', 'queso', '🧀'], ['qui', 'quince', '1️⃣5️⃣']],
  Y: [['ya', 'yate', '🛥️'], ['ye', 'yema', '🥚'], ['yo', 'yogur', '🥛'], ['yu', 'yunque', '⚒️']],
  K: [['ka', 'kárate', '🥋'], ['ke', 'kétchup', '🍅'], ['ki', 'kiwi', '🥝'], ['ko', 'koala', '🐨']],
  W: [['wa', 'wasabi', '🍣'], ['we', 'web', '🌐'], ['wi', 'kiwi', '🥝'], ['wo', 'wok', '🍳']],
  X: [['xa', 'examen', '📝'], ['xe', 'boxeo', '🥊'], ['xi', 'taxi', '🚕'], ['xo', 'saxofón', '🎷']],
};

export const BASIC_LETTERS = Object.keys(BASIC_SYLLABLES);

export const COMPLEX_CATEGORIES = {
  especiales: {
    name: 'ch · ll · rr · qu · gu',
    items: [
      ['cha', 'chaleco', '🦺'], ['che', 'leche', '🥛'], ['chi', 'chicle', '🍬'], ['cho', 'chocolate', '🍫'], ['chu', 'chupete', '🍼'],
      ['lla', 'llave', '🔑'], ['lle', 'llenar', '🫗'], ['lli', 'gallina', '🐔'], ['llo', 'llorar', '😭'], ['llu', 'lluvia', '🌧️'],
      ['rra', 'guitarra', '🎸'], ['rre', 'torre', '🏰'], ['rri', 'arriba', '⬆️'], ['rro', 'perro', '🐶'], ['rru', 'arruga', '👵'],
      ['que', 'queso', '🧀'], ['qui', 'mosquito', '🦟'], ['gue', 'hoguera', '🔥'], ['gui', 'guitarra', '🎸'],
      ['güe', 'cigüeña', '🐦'], ['güi', 'pingüino', '🐧'],
    ],
  },
  trabadas: {
    name: 'Trabadas: bl · br · cl · cr · dr · fl · fr · gl · gr · pl · pr · tr',
    items: [
      ['bla', 'blanco', '⬜'], ['ble', 'cable', '🔌'], ['bli', 'biblioteca', '📚'], ['blo', 'bloque', '🧱'], ['blu', 'blusa', '👚'],
      ['bra', 'brazo', '💪'], ['bre', 'sombrero', '🤠'], ['bri', 'brillo', '✨'], ['bro', 'brocha', '🖌️'], ['bru', 'bruja', '🧙'],
      ['cla', 'clase', '🏫'], ['cle', 'chicle', '🍬'], ['cli', 'clima', '🌤️'], ['clo', 'cloro', '🏊'], ['clu', 'club', '♣️'],
      ['cra', 'cráter', '🌋'], ['cre', 'crema', '🧴'], ['cri', 'cristal', '💎'], ['cro', 'micrófono', '🎤'], ['cru', 'cruz', '✝️'],
      ['dra', 'dragón', '🐉'], ['dre', 'padre', '👨'], ['dri', 'cocodrilo', '🐊'], ['dro', 'cuadro', '🖼️'], ['dru', 'madrugar', '🌅'],
      ['fla', 'flamenco', '🦩'], ['fle', 'flecha', '🏹'], ['fli', 'conflicto', '⚡'], ['flo', 'flor', '🌸'], ['flu', 'flúor', '🦷'],
      ['fra', 'frase', '💬'], ['fre', 'fresa', '🍓'], ['fri', 'frío', '🥶'], ['fro', 'frotar', '🧽'], ['fru', 'fruta', '🍎'],
      ['gla', 'glaciar', '🧊'], ['gle', 'iglesia', '⛪'], ['gli', 'jeroglífico', '📜'], ['glo', 'globo', '🎈'], ['glu', 'glucosa', '🍬'],
      ['gra', 'granja', '🚜'], ['gre', 'tigre', '🐅'], ['gri', 'grillo', '🦗'], ['gro', 'ogro', '👹'], ['gru', 'grúa', '🏗️'],
      ['pla', 'plato', '🍽️'], ['ple', 'cumpleaños', '🎂'], ['pli', 'aplicar', '🖐️'], ['plo', 'plomo', '⚙️'], ['plu', 'pluma', '🪶'],
      ['pra', 'prado', '🌿'], ['pre', 'premio', '🏆'], ['pri', 'primo', '👦'], ['pro', 'profe', '🧑‍🏫'], ['pru', 'prueba', '🧪'],
      ['tra', 'tractor', '🚜'], ['tre', 'tren', '🚆'], ['tri', 'trineo', '🛷'], ['tro', 'trompeta', '🎺'], ['tru', 'trueno', '⛈️'],
    ],
  },
  cerradas: {
    name: 'Cerradas e inversas: al · en · in · ar · es · sol…',
    items: [
      ['al', 'alga', '🌿'], ['el', 'elfo', '🧝'], ['il', 'mil', '🔢'], ['ol', 'olmo', '🌳'], ['ul', 'último', '🔚'],
      ['an', 'ancla', '⚓'], ['en', 'enchufe', '🔌'], ['in', 'invierno', '❄️'], ['on', 'onda', '🌊'], ['un', 'untar', '🧈'],
      ['ar', 'árbol', '🌳'], ['er', 'hermano', '👦'], ['ir', 'ir', '➡️'], ['or', 'orca', '🐋'], ['ur', 'urna', '🗳️'],
      ['as', 'aspa', '✳️'], ['es', 'escoba', '🧹'], ['is', 'isla', '🏝️'], ['os', 'ostra', '🦪'], ['us', 'autobús', '🚌'],
      ['sol', 'sol', '☀️'], ['pan', 'pan', '🍞'], ['mar', 'mar', '🌊'], ['pes', 'pesca', '🎣'], ['flor', 'flor', '🌸'],
    ],
  },
};
