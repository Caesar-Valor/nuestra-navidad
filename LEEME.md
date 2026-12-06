# Nuestra Navidad

Abre `index.html` con doble clic (Chrome o Edge). Al tocar **Comenzar** se pone en pantalla completa; el botón ⛶ de arriba a la derecha (o la tecla **F**) entra y sale de ella.
No necesita internet salvo para las letras; sin internet usa otras parecidas.

## Cómo se usa
- **Comenzar** arranca la música y el video del fondo.
- **Menú principal:** la comida, con su **ruleta siempre a la vista** (cada comida tiene su ícono; al salir se ve el nombre completo). Hoy dice que tomaremos un chocolate caliente; la ruleta del próximo domingo se puede girar desde el miércoles antes. La comida no sale dentro de las noches.
- **Cada esfera es una noche** (domingos 6, 13, 20 y 27 de diciembre). Con candado hasta su domingo; ese día brilla.
- **Dentro de la noche:** la ruleta de películas, **secreta** (todas son «?» hasta que sale una; se gira tocando el centro) y, debajo, la lista de lo que vemos esa noche, con su imagen.
- **Efectos:** cada película tiene el suyo (unos 4 s, con sonido): sale al ganar en la ruleta y se repite tocando su imagen en la lista. *Los fantasmas de Scrooge* tiene un toque de Halloween (relámpagos, niebla y unos fantasmas tenues). Están en `js/efectos.js`.
- **«La vimos»** marca la película como vista. Una película que ya salió no vuelve a salir.
- **Comodín:** una vez por noche se puede pedir «Otra» en la ruleta de películas. La de comida se puede volver a girar.
- **Silenciar:** el botón 🔊 de arriba a la derecha (o la tecla **M**) apaga la música, los efectos y la ruleta; se recuerda al volver a abrir.
- **Escape** o «Volver al árbol» regresa al menú.
- Todo se guarda en este navegador y en esta computadora: úsenlo siempre en la misma.

## Archivos
- `peliculas/`: las imágenes de las películas.
- `media/`: video del fondo, árbol y guirnaldas, canción del menú, y la imagen y la canción de cada noche (`noche1.jpg` a `noche4.jpg`, `noche1.mp3` a `noche4.mp3`).
- Para cambiar la imagen o la canción de una noche: reemplaza el archivo en `media/` con el mismo nombre, o escribe el nuevo nombre en `js/datos.js` (`fondoImagen`, `musica`).

## Cambiar cosas
Todo está en `js/datos.js`: películas, comidas, película fija de cada noche, títulos, frases, colores, imagen y canción de cada noche.

## Para probar
- `index.html?probar` abre todas las noches y muestra «Reiniciar todo».
- `index.html?fecha=2026-12-13` hace como si fuera ese día.

## Al publicar un cambio
En `index.html`, sube el número de `?v=` de los archivos CSS y JS (por ejemplo de `?v=3` a `?v=4`). Así los teléfonos bajan la versión nueva y no se quedan con la que tenían guardada.
