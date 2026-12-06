/* Nuestra Navidad · menú con el árbol, transición a cada esfera, ruleta de películas en cada noche
   y ruleta de comida en el menú. Lo sorteado y lo visto se guarda en este navegador (localStorage), así no se repite.
   Para probar: index.html?probar abre todas las noches y muestra «Reiniciar»; ?fecha=2026-12-13 simula un día. */
(function () {
  'use strict';
  var D = window.NAVIDAD, A = window.ARBOL;
  var $ = function (s) { return document.querySelector(s); };
  var params = new URLSearchParams(location.search);
  var PROBAR = params.has('probar') || D.modoPrueba === true;
  var MENOS_MOV = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // cambiar esta clave borra todo lo sorteado y visto (v2: se empezó de cero después de las pruebas, 6 dic 2026)
  var CLAVE = 'nuestra-navidad-v2';

  /* ---------- Guardado ---------- */
  function vacio() { return { noches: {}, vistas: [] }; }
  function cargar() {
    try { var e = JSON.parse(localStorage.getItem(CLAVE)); if (e && e.noches) return e; } catch (err) { /* nada */ }
    return vacio();
  }
  var E = cargar();
  function guardar() { localStorage.setItem(CLAVE, JSON.stringify(E)); }
  function datosNoche(n) {
    if (!E.noches[n]) E.noches[n] = { peliculas: [], comida: null, comodin: false };
    return E.noches[n];
  }
  var peli = function (id) { return D.peliculas.filter(function (p) { return p.id === id; })[0]; };

  /* ---------- Fechas ---------- */
  function hoyISO() {
    if (params.get('fecha')) return params.get('fecha');
    var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function masDias(iso, n) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function diasEntre(a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5); }
  function fechaLarga(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ De /g, ' de '); }
  function fechaCorta(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('es-DO', { day: 'numeric', month: 'short' }).replace('.', ''); }
  var mayuscula = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  // cerrada → (domingo) hoy → pasada
  function estado(no) {
    var h = hoyISO();
    if (h > no.fecha) return 'pasada';
    if (h === no.fecha) return 'hoy';
    return PROBAR ? 'hoy' : 'cerrada';
  }

  /* ---------- Azar seguro ---------- */
  function azar(n) { var u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] % n; }

  /* ---------- Música ---------- */
  var musica = $('#musica'), fadeId = 0;
  function volumen(meta, ms) {
    var id = ++fadeId, ini = musica.volume, t0 = performance.now();
    (function paso(t) {
      if (id !== fadeId) return;
      var k = Math.min(1, Math.max(0, (t - t0) / ms)); musica.volume = Math.min(1, Math.max(0, ini + (meta - ini) * k));
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }
  function sonar(src, vol) {
    var abs = new URL(src, location.href).href;
    if (musica.src === abs) { musica.play().catch(function () {}); volumen(vol, 1200); return; }
    // baja la canción actual y entra la nueva
    volumen(0, 700);
    setTimeout(function () {
      musica.src = src; musica.volume = 0;
      musica.play().catch(function () {});
      volumen(vol, 1600);
    }, 720);
  }

  /* ---------- Efecto del fondo (nieve, vapor, luces, estrellas) ---------- */
  var cv = $('#efecto'), cx = cv.getContext('2d'), modo = 'nieve-suave', parts = [], fugaz = null;
  function medir() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; }
  addEventListener('resize', medir); medir();
  function nueva(m, alAzar) {
    var W = cv.width, H = cv.height, s = devicePixelRatio;
    if (m === 'vapor') return { x: Math.random() * W, y: alAzar ? Math.random() * H : H + 40 * s, r: (30 + Math.random() * 70) * s, vy: -(0.25 + Math.random() * .5) * s, vx: (Math.random() - .5) * .3 * s, a: .05 + Math.random() * .07 };
    if (m === 'luces') return { x: Math.random() * W, y: Math.random() * H, r: (8 + Math.random() * 28) * s, f: Math.random() * 6.28, v: .01 + Math.random() * .025, c: ['255,214,120', '255,170,90', '255,240,200', '220,80,70'][azar(4)] };
    if (m === 'estrellas') return { x: Math.random() * W, y: Math.random() * H * .8, r: (.6 + Math.random() * 1.8) * s, f: Math.random() * 6.28, v: .02 + Math.random() * .04 };
    var fuerte = m === 'nieve';
    return { x: Math.random() * W, y: alAzar ? Math.random() * H : -10, r: (fuerte ? 1.2 + Math.random() * 3.4 : .8 + Math.random() * 2.2) * s, vy: (fuerte ? .7 + Math.random() * 1.5 : .3 + Math.random() * .8) * s, f: Math.random() * 6.28, a: .5 + Math.random() * .5 };
  }
  function ponerEfecto(m) {
    modo = m; parts = [];
    var n = { 'nieve-suave': 90, nieve: 230, vapor: 26, luces: 46, estrellas: 170 }[m] || 0;
    if (MENOS_MOV) n = Math.round(n / 3);
    for (var i = 0; i < n; i++) parts.push(nueva(m, true));
    document.body.classList.toggle('retro', m === 'nieve');
  }
  function dibujar() {
    var W = cv.width, H = cv.height, s = devicePixelRatio;
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], g;
      if (modo === 'vapor') {
        p.y += p.vy; p.x += p.vx + Math.sin(p.y / 90) * .3;
        g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(255,236,214,' + p.a + ')'); g.addColorStop(1, 'rgba(255,236,214,0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill();
        if (p.y < -p.r) parts[i] = nueva(modo);
      } else if (modo === 'luces') {
        p.f += p.v; var al = .12 + .22 * (1 + Math.sin(p.f)) / 2;
        g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(' + p.c + ',' + al + ')'); g.addColorStop(1, 'rgba(' + p.c + ',0)');
        cx.fillStyle = g; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill();
      } else if (modo === 'estrellas') {
        p.f += p.v; cx.fillStyle = 'rgba(235,242,255,' + (.25 + .75 * (1 + Math.sin(p.f)) / 2) + ')';
        cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill();
      } else {
        p.f += .01; p.y += p.vy; p.x += Math.sin(p.f) * .5 * s;
        cx.fillStyle = 'rgba(255,255,255,' + p.a + ')'; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.29); cx.fill();
        if (p.y > H + 10) parts[i] = nueva(modo);
      }
    }
    if (modo === 'estrellas' && !MENOS_MOV) { // estrella fugaz de vez en cuando
      if (!fugaz && Math.random() < .004) fugaz = { x: Math.random() * W * .7, y: Math.random() * H * .3, t: 0 };
      if (fugaz) {
        fugaz.t += 1; var L = 160 * s, k = fugaz.t / 40, x = fugaz.x + k * 600 * s, y = fugaz.y + k * 260 * s;
        var gr = cx.createLinearGradient(x, y, x - L, y - L * .43);
        gr.addColorStop(0, 'rgba(255,255,255,' + (1 - k) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        cx.strokeStyle = gr; cx.lineWidth = 2 * s; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x - L, y - L * .43); cx.stroke();
        if (fugaz.t > 40) fugaz = null;
      }
    }
    requestAnimationFrame(dibujar);
  }
  ponerEfecto('nieve-suave'); requestAnimationFrame(dibujar);

  /* ---------- Escena: árbol, luces y esferas ---------- */
  var escena = $('#escena');
  var pct = function (v, total) { return (v / total * 100) + '%'; };
  var capas = {};
  A.capas.forEach(function (c, i) {
    var d = document.createElement('div');
    d.className = 'capa' + (c.nombre === 'arbol' ? ' arbol' : ' cuelga');
    d.style.left = pct(c.x, A.ancho); d.style.top = pct(c.y, A.alto); d.style.width = pct(c.w, A.ancho); d.style.height = pct(c.h, A.alto);
    d.style.setProperty('--dur', (6 + i * 1.3) + 's'); d.style.setProperty('--retraso', (-i * 1.7) + 's');
    d.innerHTML = '<img src="media/' + c.nombre + '.webp" alt="">';
    escena.appendChild(d); capas[c.nombre] = { el: d, c: c };
  });

  // luces en un canvas (así el acercamiento a la esfera no redibuja 140 brillos); tres ritmos que se turnan
  var COLORES = [[255, 210, 122], [255, 77, 77], [125, 255, 154], [111, 183, 255], [255, 179, 71]];
  var lc = document.createElement('canvas'); lc.className = 'luces';
  escena.insertBefore(lc, capas['guirnalda-1'] ? capas['guirnalda-1'].el : null);
  var lx = lc.getContext('2d'), encendidas = A.luces.map(function () { return true; });
  function pintarLuces() {
    var W = lc.width, H = lc.height, r0 = W * .0062;
    lx.clearRect(0, 0, W, H); lx.globalCompositeOperation = 'lighter';
    A.luces.forEach(function (p, i) {
      var t = Math.min(1, p[0] / 15), k = t * t * (3 - 2 * t); // se apagan en el borde que se funde con el fondo
      if (k < .02) return;
      var x = p[0] / 100 * W, y = p[1] / 100 * H, c = COLORES[i % COLORES.length], on = encendidas[i], r = r0 * (on ? 4.2 : 2.2);
      var g = lx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,' + (on ? 1 : .45) + ')');
      g.addColorStop(.18, 'rgba(' + c + ',' + (on ? .95 : .35) + ')');
      g.addColorStop(.5, 'rgba(' + c + ',' + (on ? .35 : .08) + ')');
      g.addColorStop(1, 'rgba(' + c + ',0)');
      lx.globalAlpha = k; lx.fillStyle = g; lx.beginPath(); lx.arc(x, y, r, 0, 6.29); lx.fill();
    });
    lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1;
  }
  function medirLuces() { var r = escena.getBoundingClientRect(); lc.width = Math.round(r.width * devicePixelRatio); lc.height = Math.round(r.height * devicePixelRatio); pintarLuces(); }
  addEventListener('resize', medirLuces); medirLuces();
  var tic = 0;
  setInterval(function () {
    if (MENOS_MOV || document.body.classList.contains('en-noche')) return;
    tic++;
    var ritmo = Math.floor(tic / 14) % 3;
    encendidas = encendidas.map(function (_, i) {
      if (ritmo === 0) return Math.random() < .55;                 // titilan
      if (ritmo === 1) return (i + tic) % 4 !== 0;                 // corren
      return tic % 2 === 0 ? i % 2 === 0 : i % 2 === 1;            // alternan
    });
    pintarLuces();
  }, 520);

  // esferas
  var botones = {};
  function pintarEsferas() {
    D.esferas.forEach(function (e) {
      var no = D.noches[e.noche - 1], cap = capas[e.capa].c, b = botones[e.noche];
      if (!b) {
        b = document.createElement('button'); b.type = 'button'; b.className = 'esfera';
        b.style.left = pct(e.cx - e.r - cap.x, cap.w); b.style.top = pct(e.cy - e.r - cap.y, cap.h);
        b.style.width = pct(2 * e.r, cap.w); b.style.height = pct(2 * e.r, cap.h);
        b.addEventListener('click', function () { if (!b.classList.contains('cerrada')) abrirNoche(e.noche); });
        capas[e.capa].el.appendChild(b); botones[e.noche] = b;
      }
      var st = estado(no), txt = '';
      var vistas = pelisDeNoche(e.noche).filter(function (id) { return E.vistas.indexOf(id) >= 0; }).length;
      if (st === 'cerrada') { var f = diasEntre(hoyISO(), no.fecha); txt = '🔒 ' + (f === 1 ? 'falta 1 día' : 'faltan ' + f + ' días'); }
      else if (st === 'hoy') txt = '✨ ¡hoy!';
      else txt = vistas ? '✓ ' + vistas + (vistas === 1 ? ' película' : ' películas') : '';
      b.className = 'esfera ' + st;
      b.setAttribute('aria-disabled', st === 'cerrada' ? 'true' : 'false');
      b.innerHTML = '<span class="esfera-num">Noche ' + no.n + '</span><span class="esfera-fecha">' + fechaCorta(no.fecha) + '</span>' + (txt ? '<span class="esfera-estado">' + txt + '</span>' : '');
      b.setAttribute('aria-label', 'Noche ' + no.n + ', ' + fechaLarga(no.fecha) + (txt ? ', ' + txt.replace(/^\W+/, '') : ''));
      tamEsfera(b);
    });
  }
  // el texto sigue al tamaño de la esfera; en las muy chicas (teléfono) no cabe el estado
  function tamEsfera(b) { b.style.setProperty('--d', b.offsetWidth + 'px'); b.classList.toggle('chica', b.offsetWidth < 95); }
  addEventListener('resize', function () { Object.keys(botones).forEach(function (k) { tamEsfera(botones[k]); }); });

  /* ---------- Comida: solo en el menú, con su ruleta siempre a la vista ---------- */
  function comidaDe(no) { return no.comida || (E.noches[no.n] && E.noches[no.n].comida) || null; }
  function comidasLibres() {
    var usadas = D.noches.map(comidaDe);
    return D.comidas.filter(function (c) { return usadas.indexOf(c.nombre) < 0; });
  }
  var nocheComida = null; // la noche a la que le toca la ruleta de comida
  function pintarComida() {
    var h = hoyISO(), hoy = D.noches.filter(function (no) { return no.fecha === h; })[0];
    var prox = D.noches.filter(function (no) { return no.fecha > h; })[0];
    // hoy: lo que tomamos (si ya está decidido)
    $('#cm-hoy').innerHTML = hoy && comidaDe(hoy) ? '<p class="etiqueta">Esta noche</p><p class="plato">Hoy tomaremos ' + comidaDe(hoy) + ' ☕</p>' : '';
    // la ruleta es para hoy (si aún no hay comida) o para el próximo domingo
    var obj = hoy && !comidaDe(hoy) ? hoy : prox;
    $('#cm-ruleta').hidden = !obj;
    if (!obj) return;
    nocheComida = obj.n;
    var mie = masDias(obj.fecha, -4), ya = comidaDe(obj), abierta = obj === hoy || h >= mie || PROBAR;
    $('#cm-cuando').textContent = obj === hoy ? 'Esta noche' : 'Domingo ' + fechaCorta(obj.fecha);
    $('#cm-titulo').textContent = ya ? ya : '¿Qué compartimos?';
    $('#cm-estado').textContent = ya ? '¡Ya está decidido!' : abierta ? 'Toca el centro de la ruleta.' : 'La ruleta se abre el ' + fechaLarga(mie) + '.';
    if (!ruedaComida.girando) ruedaComida.poner(comidasLibres().map(function (c) { return { id: c.nombre, icono: c.icono }; }));
    $('#rc-girar').disabled = !!ya || !abierta || !ruedaComida.opciones.length;
    $('#cm-ruleta').classList.toggle('apagada', !!ya || !abierta);
  }

  /* ---------- Ruleta (sirve para películas y para comida) ---------- */
  var SEG = ['#9e1018', '#1d4a2f', '#c8941f', '#7a0d14', '#2a6b45', '#b5852a'];
  var actx = null;
  function clic() {
    if (window.SILENCIO) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle'; o.frequency.value = 1400; g.gain.setValueAtTime(.08, actx.currentTime); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .05);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + .06);
    } catch (err) { /* sin sonido */ }
  }
  function Rueda(canvas, boton, alTerminar) {
    var self = this, rx = canvas.getContext('2d');
    self.opciones = []; self.angulo = 0; self.girando = false;
    self.poner = function (ops) { self.opciones = ops; self.angulo = azar(360) / 180 * Math.PI; self.pintar(); boton.disabled = !ops.length; };
    self.pintar = function () {
      var W = canvas.width, R = W / 2 - 14, ops = self.opciones, n = ops.length;
      rx.clearRect(0, 0, W, W);
      if (!n) { rx.beginPath(); rx.arc(W / 2, W / 2, R, 0, 6.29); rx.fillStyle = 'rgba(0,0,0,.35)'; rx.fill(); }
      rx.save(); rx.translate(W / 2, W / 2); rx.rotate(self.angulo);
      for (var i = 0; i < n; i++) {
        var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
        rx.beginPath(); rx.moveTo(0, 0); rx.arc(0, 0, R, a0, a1); rx.closePath();
        // que dos vecinos (también el último con el primero) nunca tengan el mismo color
        var col = SEG[i % SEG.length]; if (i === n - 1 && n > 1 && col === SEG[0]) col = SEG[2];
        rx.fillStyle = n === 1 ? SEG[0] : col; rx.fill();
        rx.strokeStyle = 'rgba(255,240,200,.55)'; rx.lineWidth = 3; rx.stroke();
        // texto a lo largo del radio; en la mitad izquierda se voltea para que no quede de cabeza;
        // la letra se achica hasta que cabe entre el centro y el borde
        rx.save(); rx.rotate((a0 + a1) / 2);
        if (ops[i].icono) {
          // ícono (o «?» para las películas, que son sorpresa) a lo largo del radio
          var arco = 2 * Math.PI / n * R * .66, tamI = Math.min(W * .13, arco * .62);
          rx.translate(R * .66, 0); rx.rotate(Math.PI / 2); rx.textAlign = 'center'; rx.textBaseline = 'middle';
          if (ops[i].icono === '?') { rx.font = 'italic 700 ' + tamI + 'px "Playfair Display", Georgia, serif'; rx.fillStyle = '#ffe9a8'; rx.shadowColor = 'rgba(0,0,0,.45)'; rx.shadowBlur = 8; }
          else rx.font = tamI + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
          rx.fillText(ops[i].icono, 0, 0);
        } else {
          // texto a lo largo del radio; en la mitad izquierda se voltea; la letra se achica hasta que cabe
          var izq = Math.cos((a0 + a1) / 2 + self.angulo) < 0, txt = ops[i].corto, tam = n > 8 ? 28 : 34, cabe = R - 28 - W * .12;
          rx.fillStyle = '#fff8ec'; rx.textBaseline = 'middle';
          do { rx.font = '700 ' + tam + 'px Karla, sans-serif'; tam -= 1; } while (rx.measureText(txt).width > cabe && tam > 16);
          if (izq) { rx.rotate(Math.PI); rx.textAlign = 'left'; rx.fillText(txt, -(R - 28), 0); }
          else { rx.textAlign = 'right'; rx.fillText(txt, R - 28, 0); }
        }
        rx.restore();
      }
      rx.restore();
      rx.beginPath(); rx.arc(W / 2, W / 2, R + 6, 0, 6.29); rx.strokeStyle = '#ecc766'; rx.lineWidth = 12; rx.stroke();
      for (var k = 0; k < 24; k++) { var a = k / 24 * 6.283; rx.beginPath(); rx.arc(W / 2 + Math.cos(a) * (R + 6), W / 2 + Math.sin(a) * (R + 6), 5, 0, 6.29); rx.fillStyle = k % 2 ? '#fff4d0' : '#ff6b5b'; rx.fill(); }
    };
    boton.addEventListener('click', function () {
      var n = self.opciones.length; if (self.girando || !n) return;
      self.girando = true; boton.disabled = true;
      var seg = 2 * Math.PI / n, elegido = azar(n);
      var meta = -(elegido * seg + (azar(70) + 15) / 100 * seg); // la flecha cae dentro del segmento, no en el borde
      var vueltas = (6 + azar(3)) * 2 * Math.PI, ini = self.angulo;
      var fin = ini - vueltas - (((ini - meta) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      var dur = MENOS_MOV ? 1200 : 6000, t0 = performance.now(), ultimo = Math.floor(-ini / seg);
      (function paso(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        self.angulo = ini + (fin - ini) * e; self.pintar();
        var s = Math.floor(-self.angulo / seg); if (s !== ultimo) { ultimo = s; clic(); }
        if (k < 1) requestAnimationFrame(paso);
        else { self.girando = false; boton.disabled = false; setTimeout(function () { alTerminar(self.opciones[elegido]); }, 500); }
      })(t0);
    });
  }

  /* ---------- Resultado ---------- */
  var resultado = null; // { tipo, opcion }
  function marcoImagen(p) {
    return '<span class="desenfoque" style="background-image:url(\'' + p.imagen + '\')"></span><img src="' + p.imagen + '" alt="' + p.titulo + '">';
  }
  function mostrarResultado(tipo, o) {
    resultado = { tipo: tipo, o: o };
    var img = $('#re-img');
    if (tipo === 'peli') { img.className = 'resultado-img'; img.innerHTML = marcoImagen(o.p); $('#re-tipo').textContent = 'La película es'; $('#re-titulo').textContent = o.p.titulo; }
    else { img.className = 'resultado-img comida'; img.textContent = o.icono || '🎄'; $('#re-tipo').textContent = nocheComida && D.noches[nocheComida - 1].fecha === hoyISO() ? 'Esta noche compartimos' : 'Ese domingo compartimos'; $('#re-titulo').textContent = o.id; }
    // películas: un comodín por noche; comida: se puede volver a girar las veces que haga falta
    $('#re-otra').textContent = tipo === 'peli' ? 'Otra (comodín)' : 'Otra';
    $('#re-otra').hidden = tipo === 'peli' ? (datosNoche(actual).comodin || ruedaPeli.opciones.length < 2) : ruedaComida.opciones.length < 2;
    $('#resultado').hidden = false; $('#re-si').focus();
    if (tipo === 'peli' && window.EFECTOS) EFECTOS.reproducir(o.id);
  }
  $('#re-si').addEventListener('click', function () {
    if (resultado.tipo === 'peli') { datosNoche(actual).peliculas.push(resultado.o.id); guardar(); pintarNoche(actual); }
    else { datosNoche(nocheComida).comida = resultado.o.id; guardar(); pintarComida(); }
    $('#resultado').hidden = true;
  });
  $('#re-otra').addEventListener('click', function () {
    $('#resultado').hidden = true;
    if (resultado.tipo === 'peli') { datosNoche(actual).comodin = true; guardar(); $('#nc-aviso').textContent = 'Comodín usado: ¡gira otra vez!'; $('#nc-girar').focus(); }
    else $('#rc-girar').focus();
  });

  var ruedaPeli = new Rueda($('#nc-canvas'), $('#nc-girar'), function (o) { mostrarResultado('peli', o); });
  var ruedaComida = new Rueda($('#rc-canvas'), $('#rc-girar'), function (o) { mostrarResultado('comida', o); });

  /* ---------- Una noche: la ruleta y, debajo, la lista ---------- */
  function libres() { // películas que todavía pueden salir: ni fijas ni ya sorteadas en alguna noche
    var usadas = [];
    D.noches.forEach(function (no) { if (no.fija) usadas.push(no.fija); var dn = E.noches[no.n]; if (dn) usadas = usadas.concat(dn.peliculas); });
    return D.peliculas.filter(function (p) { return usadas.indexOf(p.id) < 0; });
  }
  function pelisDeNoche(n) {
    var no = D.noches[n - 1], dn = E.noches[n];
    return (no.fija ? [no.fija] : []).concat(dn ? dn.peliculas : []);
  }
  function pintarNoche(n) {
    var no = D.noches[n - 1], st = estado(no), lista = pelisDeNoche(n), quedan = libres();
    $('#nc-num').textContent = 'Noche ' + no.n + ' de 4';
    $('#nc-titulo').textContent = no.titulo;
    $('#nc-fecha').textContent = mayuscula(fechaLarga(no.fecha));
    $('#nc-frase').textContent = no.frase;
    // la ruleta no dice qué película es: todas son «?» hasta que sale
    ruedaPeli.poner(quedan.map(function (p) { return { id: p.id, icono: '?', p: p }; }));
    var aviso = '';
    if (!quedan.length) { aviso = 'Ya salieron todas las películas.'; $('#nc-girar').disabled = true; }
    else if (st === 'cerrada') { aviso = 'La ruleta se abre el ' + fechaLarga(no.fecha) + '.'; $('#nc-girar').disabled = true; }
    else aviso = lista.length ? 'Toca el centro para sortear la siguiente película.' : 'Toca el centro para sortear la primera película.';
    $('#nc-aviso').textContent = aviso;
    var html = lista.map(function (id, i) {
      var p = peli(id), vista = E.vistas.indexOf(id) >= 0;
      return '<li class="peli" style="--i:' + (i * .1) + 's"><button type="button" class="peli-img" data-efecto="' + id + '" aria-label="' + p.titulo + ': ver su efecto"><span class="peli-num">' + (i + 1) + '</span>' + marcoImagen(p) + '</button>' +
        '<h4>' + p.titulo + '</h4>' +
        (vista ? '<p class="vista">✓ La vimos</p>' : '<button type="button" class="btn btn-borde btn-chico" data-vista="' + id + '">La vimos</button>') + '</li>';
    }).join('');
    if (quedan.length && st !== 'cerrada') html += '<li class="peli siguiente" style="--i:' + (lista.length * .1) + 's"><div class="peli-img" aria-hidden="true">?</div><h4>Película ' + (lista.length + 1) + '</h4></li>';
    $('#nc-lista').innerHTML = html;
    $('#nc-nota').innerHTML = (lista.length ? '<span class="peli-ayuda">Toca una imagen para ver su efecto ✨</span> ' : '') +
      (PROBAR ? '<button type="button" class="btn btn-borde btn-chico" data-reiniciar>Reiniciar todo (prueba)</button>' : '');
  }
  $('#noche').addEventListener('click', function (e) {
    var v = e.target.closest('[data-vista]'), r = e.target.closest('[data-reiniciar]'), fx = e.target.closest('[data-efecto]');
    if (fx && window.EFECTOS) EFECTOS.reproducir(fx.dataset.efecto);
    if (v && actual) { if (E.vistas.indexOf(v.dataset.vista) < 0) E.vistas.push(v.dataset.vista); guardar(); pintarNoche(actual); }
    if (r) { // dos toques para no borrar por accidente
      if (r.dataset.seguro) { E = vacio(); guardar(); pintarNoche(actual); pintarComida(); }
      else { r.dataset.seguro = '1'; r.textContent = 'Toca otra vez para borrar todo'; }
    }
  });

  /* ---------- Transición: la cámara entra en la esfera ---------- */
  var cortina = $('#cortina'), nocheEl = $('#noche'), actual = null, ocupado = false, presentadas = {};
  function animarCortina(desde, hasta, ms) {
    var x = innerWidth / 2 + 'px', y = innerHeight / 2 + 'px';
    return cortina.animate([{ clipPath: 'circle(' + desde + ' at ' + x + ' ' + y + ')' }, { clipPath: 'circle(' + hasta + ' at ' + x + ' ' + y + ')' }],
      { duration: ms, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }).finished;
  }
  function espera(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function abrirNoche(n) {
    if (ocupado) return; ocupado = true; actual = n;
    var no = D.noches[n - 1], r = botones[n].getBoundingClientRect(), er = escena.getBoundingClientRect();
    var c = { x: r.left + r.width / 2, y: r.top + r.height / 2, d: r.width };
    document.documentElement.style.setProperty('--fondo-noche', no.fondo);
    document.documentElement.style.setProperty('--acento', no.acento);
    var lejos = Math.hypot(innerWidth, innerHeight) + 'px';
    if (no.musica) sonar('media/' + no.musica, .85); else volumen(.3, 900);
    if (MENOS_MOV) { animarCortina('0px', lejos, 400).then(function () { mostrarNoche(n); }); return; }
    // acercar el árbol hasta que la esfera llena la pantalla; entonces sale el color de la noche
    escena.style.transformOrigin = (c.x - er.left) + 'px ' + (c.y - er.top) + 'px';
    escena.style.transform = 'translate(' + (innerWidth / 2 - c.x) + 'px,' + (innerHeight / 2 - c.y) + 'px) scale(' + (Math.max(innerWidth, innerHeight) * 1.25 / c.d) + ')';
    document.body.classList.add('saliendo');
    espera(820).then(function () { return animarCortina('0px', lejos, 750); }).then(function () { mostrarNoche(n); });
  }
  function mostrarNoche(n) {
    var no = D.noches[n - 1], fn = $('#fondo-noche');
    $('#menu').style.visibility = 'hidden';
    fn.style.backgroundImage = no.fondoImagen ? 'url(' + no.fondoImagen + ')' : 'none';
    fn.classList.toggle('con-imagen', !!no.fondoImagen);
    document.body.classList.add('en-noche');
    ponerEfecto(no.efecto);
    pintarNoche(n);
    nocheEl.hidden = false;
    requestAnimationFrame(function () { nocheEl.classList.add('visible'); });
    cortina.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(function () {
      cortina.getAnimations().forEach(function (a) { a.cancel(); });
      ocupado = false; $('#nc-girar').disabled ? $('#volver').focus({ preventScroll: true }) : $('#nc-girar').focus({ preventScroll: true });
      // la película fija de la noche (la 1: Los fantasmas) se presenta con su efecto, una vez por visita
      if (no.fija && !presentadas[n] && window.EFECTOS) { presentadas[n] = true; setTimeout(function () { if (actual === n) EFECTOS.reproducir(no.fija); }, 400); }
    });
  }
  function cerrarNoche() {
    if (ocupado || !actual || ruedaPeli.girando) return; ocupado = true;
    var n = actual; actual = null;
    nocheEl.classList.remove('visible');
    var lejos = Math.hypot(innerWidth, innerHeight) + 'px';
    sonar('media/menu.mp3', .8);
    cortina.animate([{ clipPath: 'circle(' + lejos + ' at 50% 50%)', opacity: 0 }, { clipPath: 'circle(' + lejos + ' at 50% 50%)', opacity: 1 }], { duration: 500, fill: 'forwards' }).finished.then(function () {
      nocheEl.hidden = true;
      document.body.classList.remove('en-noche');
      ponerEfecto('nieve-suave');
      $('#menu').style.visibility = '';
      pintarEsferas(); pintarComida();
      escena.style.transform = '';
      document.body.classList.remove('saliendo');
      return animarCortina(lejos, '0px', MENOS_MOV ? 300 : 1100);
    }).then(function () {
      cortina.getAnimations().forEach(function (a) { a.cancel(); });
      ocupado = false; if (botones[n]) botones[n].focus({ preventScroll: true });
    });
  }
  $('#volver').addEventListener('click', cerrarNoche);
  addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!$('#resultado').hidden) return; // el resultado se decide con sus botones
    cerrarNoche();
  });

  /* ---------- Silenciar (botón y tecla M); se recuerda en este navegador ---------- */
  function silenciar(si) {
    window.SILENCIO = si; musica.muted = si;
    var b = $('#silencio');
    b.textContent = si ? '🔇' : '🔊';
    b.setAttribute('aria-pressed', si ? 'true' : 'false');
    b.setAttribute('aria-label', si ? 'Activar el sonido' : 'Silenciar el sonido');
    b.title = (si ? 'Activar el sonido' : 'Silenciar') + ' (M)';
    try { localStorage.setItem(CLAVE + '-silencio', si ? '1' : ''); } catch (err) { /* nada */ }
  }
  $('#silencio').addEventListener('click', function () { silenciar(!window.SILENCIO); });
  addEventListener('keydown', function (e) {
    if ((e.key === 'm' || e.key === 'M') && !e.ctrlKey && !e.metaKey && !e.altKey) silenciar(!window.SILENCIO);
  });
  silenciar(localStorage.getItem(CLAVE + '-silencio') === '1');

  /* ---------- Pantalla completa (botón ⛶ y tecla F) ---------- */
  var docu = document.documentElement;
  function enCompleta() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function pedirCompleta() {
    var f = docu.requestFullscreen || docu.webkitRequestFullscreen;
    if (f && !enCompleta()) { try { var r = f.call(docu); if (r && r.catch) r.catch(function () {}); } catch (err) { /* el navegador no deja */ } }
  }
  function alternarCompleta() {
    if (enCompleta()) { var x = document.exitFullscreen || document.webkitExitFullscreen; if (x) x.call(document); }
    else pedirCompleta();
  }
  function marcarCompleta() {
    var b = $('#completa'), si = enCompleta();
    b.setAttribute('aria-pressed', si ? 'true' : 'false');
    b.setAttribute('aria-label', si ? 'Salir de pantalla completa' : 'Pantalla completa');
    b.title = (si ? 'Salir de pantalla completa' : 'Pantalla completa') + ' (F)';
  }
  if (!(docu.requestFullscreen || docu.webkitRequestFullscreen)) $('#completa').hidden = true;
  $('#completa').addEventListener('click', alternarCompleta);
  document.addEventListener('fullscreenchange', marcarCompleta);
  document.addEventListener('webkitfullscreenchange', marcarCompleta);
  addEventListener('keydown', function (e) {
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey) alternarCompleta();
  });

  /* ---------- Inicio ---------- */
  pintarEsferas(); pintarComida();
  $('#comenzar').addEventListener('click', function () {
    pedirCompleta(); // al empezar, pantalla completa
    $('#inicio').classList.add('fuera');
    $('#fondo').play().catch(function () {});
    sonar('media/menu.mp3', .8);
    setTimeout(function () { $('#inicio').hidden = true; var h = document.querySelector('.esfera.hoy'); if (h) h.focus({ preventScroll: true }); }, 900);
  });
})();
