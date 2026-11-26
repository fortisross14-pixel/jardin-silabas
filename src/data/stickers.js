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
  ]}
];

export const ALL_STICKERS = STICKER_COLLECTIONS.flatMap((c) =>
  c.stickers.map((s) => ({ ...s, categoryName: c.name.replace(/^\S+\s/, '') })),
);
