// Álbum de stickers: mismos ids que la versión anterior (se conserva el álbum guardado).
export const STICKER_COLLECTIONS = [
  {id:'dulces', name:'🍬 Dulces', stickers:[
    {id:'dulces_caramelo', emoji:'🍬', name:'Caramelo'},
    {id:'dulces_piruleta', emoji:'🍭', name:'Piruleta'},
    {id:'dulces_cupcake', emoji:'🧁', name:'Cupcake'},
    {id:'dulces_helado', emoji:'🍦', name:'Helado'},
    {id:'dulces_donut', emoji:'🍩', name:'Donut'},
    {id:'dulces_galleta', emoji:'🍪', name:'Galleta'}
  ]},
  {id:'naturaleza', name:'🌿 Naturaleza', stickers:[
    {id:'naturaleza_arcoiris', emoji:'🌈', name:'Arcoíris'},
    {id:'naturaleza_sol', emoji:'☀️', name:'Sol'},
    {id:'naturaleza_luna', emoji:'🌙', name:'Luna'},
    {id:'naturaleza_lluvia', emoji:'🌧️', name:'Lluvia'},
    {id:'naturaleza_flor', emoji:'🌸', name:'Flor'},
    {id:'naturaleza_estrella', emoji:'⭐', name:'Estrella'}
  ]},
  {id:'animales', name:'🐾 Animales', stickers:[
    {id:'animales_perro', emoji:'🐶', name:'Perro'},
    {id:'animales_gato', emoji:'🐱', name:'Gato'},
    {id:'animales_caballo', emoji:'🐴', name:'Caballo'},
    {id:'animales_leon', emoji:'🦁', name:'León'},
    {id:'animales_unicornio', emoji:'🦄', name:'Unicornio'},
    {id:'animales_conejo', emoji:'🐰', name:'Conejo'}
  ]},
  {id:'aventuras', name:'🗺️ Aventuras', stickers:[
    {id:'aventuras_cohete', emoji:'🚀', name:'Cohete'},
    {id:'aventuras_globo', emoji:'🎈', name:'Globo'},
    {id:'aventuras_castillo', emoji:'🏰', name:'Castillo'},
    {id:'aventuras_barco', emoji:'⛵', name:'Barco'},
    {id:'aventuras_tren', emoji:'🚂', name:'Tren'},
    {id:'aventuras_avion', emoji:'✈️', name:'Avión'}
  ]},
  {id:'magia', name:'✨ Magia y tesoros', stickers:[
    {id:'magia_hada', emoji:'🧚', name:'Hada'},
    {id:'magia_dragon', emoji:'🐉', name:'Dragón'},
    {id:'magia_varita', emoji:'🪄', name:'Varita'},
    {id:'magia_corona', emoji:'👑', name:'Corona'},
    {id:'magia_diamante', emoji:'💎', name:'Diamante'},
    {id:'magia_regalo', emoji:'🎁', name:'Regalo'}
  ]},
  {id:'mar', name:'🌊 Mar', stickers:[
    {id:'mar_pez', emoji:'🐠', name:'Pez payaso'},
    {id:'mar_pulpo', emoji:'🐙', name:'Pulpo'},
    {id:'mar_ballena', emoji:'🐳', name:'Ballena'},
    {id:'mar_cangrejo', emoji:'🦀', name:'Cangrejo'},
    {id:'mar_concha', emoji:'🐚', name:'Concha'},
    {id:'mar_delfin', emoji:'🐬', name:'Delfín'}
  ]},
  {id:'bichos', name:'🐞 Bichitos', stickers:[
    {id:'bichos_mariquita', emoji:'🐞', name:'Mariquita'},
    {id:'bichos_mariposa', emoji:'🦋', name:'Mariposa'},
    {id:'bichos_abeja', emoji:'🐝', name:'Abeja'},
    {id:'bichos_caracol', emoji:'🐌', name:'Caracol'},
    {id:'bichos_oruga', emoji:'🐛', name:'Oruga'},
    {id:'bichos_hormiga', emoji:'🐜', name:'Hormiga'}
  ]},
  {id:'comida', name:'🍕 Comida rica', stickers:[
    {id:'comida_pizza', emoji:'🍕', name:'Pizza'},
    {id:'comida_fresa', emoji:'🍓', name:'Fresa'},
    {id:'comida_sandia', emoji:'🍉', name:'Sandía'},
    {id:'comida_tortitas', emoji:'🥞', name:'Tortitas'},
    {id:'comida_palomitas', emoji:'🍿', name:'Palomitas'},
    {id:'comida_cruasan', emoji:'🥐', name:'Cruasán'}
  ]},
  {id:'espacio', name:'🪐 Espacio', stickers:[
    {id:'espacio_planeta', emoji:'🪐', name:'Planeta'},
    {id:'espacio_tierra', emoji:'🌍', name:'Tierra'},
    {id:'espacio_cometa', emoji:'☄️', name:'Cometa'},
    {id:'espacio_platillo', emoji:'🛸', name:'Platillo volante'},
    {id:'espacio_marciano', emoji:'👽', name:'Marciano'},
    {id:'espacio_fugaz', emoji:'🌠', name:'Estrella fugaz'}
  ]},
  {id:'juegos', name:'🎨 Juegos y música', stickers:[
    {id:'juegos_pinturas', emoji:'🎨', name:'Pinturas'},
    {id:'juegos_tambor', emoji:'🥁', name:'Tambor'},
    {id:'juegos_piano', emoji:'🎹', name:'Piano'},
    {id:'juegos_osito', emoji:'🧸', name:'Osito'},
    {id:'juegos_yoyo', emoji:'🪀', name:'Yoyó'},
    {id:'juegos_tiovivo', emoji:'🎠', name:'Tiovivo'}
  ]}
];

export const ALL_STICKERS = STICKER_COLLECTIONS.flatMap((c) =>
  c.stickers.map((s) => ({ ...s, categoryId: c.id, categoryName: c.name.replace(/^\S+\s/, '') })),
);

/**
 * Elige el sticker de la tarjeta. Puede salir repetido, pero con un álbum
 * grande casi siempre saldría repetido: 2 de cada 3 veces sale uno que falta.
 */
export function pickSticker(owned, rand = Math.random) {
  const missing = ALL_STICKERS.filter((s) => !owned.has(s.id));
  const pool = missing.length && rand() < 0.67 ? missing : ALL_STICKERS;
  return pool[Math.floor(rand() * pool.length)];
}

export function collectionComplete(owned, categoryId) {
  const c = STICKER_COLLECTIONS.find((x) => x.id === categoryId);
  return !!c && c.stickers.every((s) => owned.has(s.id));
}
