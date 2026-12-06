/* Nuestra Navidad · todo lo que se cambia está aquí.
   - Películas: la imagen va en la carpeta peliculas/. `corto` es el nombre que cabe en la ruleta.
   - Una película «fija» va siempre en esa noche (primera de la lista) y no entra en la ruleta.
   - fondoImagen y musica de cada noche: archivos en media/ (null = el video de fondo y la canción del menú, más bajita).
   - La comida no sale en las noches: se ve y se sortea en el menú principal. */
window.NAVIDAD = {
  // MODO PRUEBA: true = todas las noches y la ruleta de comida abiertas, y botón «Reiniciar todo».
  // Cuando terminen de probar: ponerlo en false (y tocar antes «Reiniciar todo» para borrar lo sorteado en la prueba).
  modoPrueba: false,

  peliculas: [
    { id: 'fantasmas', corto: 'Los fantasmas de Scrooge', titulo: 'Los fantasmas de Scrooge', imagen: 'peliculas/fantasmas-scrooge.jpg' },
    { id: 'mickey-celebra', corto: 'Mickey celebra la Navidad', titulo: 'Mickey celebra la Navidad', imagen: 'peliculas/mickey-celebra.jpg' },
    { id: 'mickey-magica', corto: 'Navidad mágica de Mickey', titulo: 'La Navidad mágica de Mickey', imagen: 'peliculas/mickey-magica.jpg' },
    { id: 'barbie', corto: 'Barbie en el Cascanueces', titulo: 'Barbie en el Cascanueces', imagen: 'peliculas/barbie.jpg' },
    { id: 'expreso', corto: 'El expreso polar', titulo: 'El expreso polar', imagen: 'peliculas/expreso-polar.jpg' },
    { id: 'bella', corto: 'La bella y la bestia 2', titulo: 'La bella y la bestia 2: Una Navidad encantada', imagen: 'peliculas/bella-y-bestia-2.jpg' },
    { id: 'guardianes', corto: 'El origen de los guardianes', titulo: 'El origen de los guardianes', imagen: 'peliculas/guardianes.jpg' },
    { id: 'regalo', corto: 'El regalo prometido', titulo: 'El regalo prometido', imagen: 'peliculas/regalo-prometido.jpg' },
    { id: 'saco', corto: 'En busca del saco mágico', titulo: 'En busca del saco mágico', imagen: 'peliculas/saco-magico.jpg' },
  ],

  // cada comida con su ícono: en la ruleta del menú se ve el ícono y al salir, el nombre completo
  comidas: [
    { nombre: 'Té de jengibre + galletas de jengibre para decorar juntos', icono: '🍪' },
    { nombre: 'Fondue de chocolate con fresas, guineo y malvaviscos', icono: '🍓' },
    { nombre: 'Ponche + pastelitos de pollo y queso', icono: '🥟' },
    { nombre: 'Palomitas navideñas (chocolate blanco y M&M) + soda italiana', icono: '🍿' },
    { nombre: 'Pizza casera en forma de árbol + refresco', icono: '🍕' },
    { nombre: 'Rollitos de canela calientes + café con leche espumada', icono: '🥐' },
    { nombre: 'Tabla de quesos, uvas y jamón + sangría navideña', icono: '🧀' },
    { nombre: "S'mores al horno + leche con chocolate", icono: '🔥' },
    { nombre: 'Crepes con Nutella y fresas + chocolate blanco caliente', icono: '🥞' },
    { nombre: 'Telera con jamón y queso al horno + ponche', icono: '🥪' },
    { nombre: 'Manzanas acarameladas + sidra caliente', icono: '🍎' },
    { nombre: 'Waffles con helado y sirope + eggnog', icono: '🧇' },
  ],

  noches: [
    {
      n: 1, fecha: '2026-12-06', titulo: 'Noche de chocolate', frase: 'Manta, taza caliente y nuestras películas.',
      efecto: 'vapor', fondo: '#2a160e', acento: '#e0a96d', fondoImagen: 'media/noche1.jpg', musica: 'noche1.mp3',
      comida: 'un chocolate caliente con pan y queso derretido', fija: null,
    },
    {
      n: 2, fecha: '2026-12-13', titulo: 'Noche de luces', frase: 'El árbol encendido y dos películas.',
      efecto: 'luces', fondo: '#2b1608', acento: '#ffcf7a', fondoImagen: 'media/noche2.jpg', musica: 'noche2.mp3',
      comida: null, fija: null,
    },
    {
      n: 3, fecha: '2026-12-20', titulo: 'Noche de pueblito', frase: 'Casitas encendidas y nieve, como en las películas.',
      efecto: 'nieve', fondo: '#0f2a18', acento: '#c8f7b5', fondoImagen: 'media/noche3.jpg', musica: 'noche3.mp3',
      comida: null, fija: null,
    },
    {
      n: 4, fecha: '2026-12-27', titulo: 'Noche de cierre', frase: 'La última noche del año juntos.',
      efecto: 'estrellas', fondo: '#2a0b33', acento: '#f3c2ff', fondoImagen: 'media/noche4.jpg', musica: 'noche4.mp3',
      comida: null, fija: null,
    },
  ],

  // dónde está cada esfera en arbolcuatroesferas.jpg (centro y radio en píxeles) y en qué capa cuelga
  esferas: [
    { noche: 1, capa: 'guirnalda-1', cx: 630, cy: 616, r: 120 },
    { noche: 2, capa: 'guirnalda-2', cx: 880, cy: 420, r: 87 },
    { noche: 3, capa: 'guirnalda-2', cx: 1070, cy: 988, r: 184 },
    { noche: 4, capa: 'guirnalda-3', cx: 1400, cy: 840, r: 161 },
  ],
};
