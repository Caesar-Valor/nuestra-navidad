/* Nuestra Navidad · un efecto corto (unos 4 s) para cada película, con su sonido.
   window.EFECTOS.reproducir('fantasmas') lo dibuja en un canvas encima de todo.
   Con «reducir movimiento» del sistema no se reproduce. */
(function () {
  'use strict';
  var cv = document.createElement('canvas'), c = cv.getContext('2d');
  cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var W = 0, H = 0, S = 1, raf = 0, actual = null;
  function medir() { S = devicePixelRatio || 1; W = cv.width = innerWidth * S; H = cv.height = innerHeight * S; }
  addEventListener('resize', medir); medir();
  var R = Math.random, TAU = Math.PI * 2;
  var rango = function (a, b) { return a + R() * (b - a); };

  /* ---------- Sonidos sintetizados (sin archivos) ---------- */
  var ac = null;
  // con el botón de silenciar (window.SILENCIO) no suena nada
  function audio() { if (window.SILENCIO) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function tono(f, ini, dur, tipo, vol, f2) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + ini;
    o.type = tipo || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .12, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
  }
  function ruido(ini, dur, vol, filtro) {
    var a = audio(); if (!a) return;
    var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / n, 2);
    var s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter(), t = a.currentTime + ini;
    f.type = 'lowpass'; f.frequency.value = filtro || 800; s.buffer = b; g.gain.value = vol || .3;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  }
  // fantasma: «uuuuu» que sube y baja, con temblor
  function uuu(ini) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain(), g = a.createGain(), t = a.currentTime + ini;
    o.type = 'sine'; o.frequency.setValueAtTime(330, t); o.frequency.linearRampToValueAtTime(520, t + .8); o.frequency.linearRampToValueAtTime(260, t + 2.2);
    lfo.frequency.value = 6; lg.gain.value = 18; lfo.connect(lg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .4); g.gain.linearRampToValueAtTime(0, t + 2.3);
    o.connect(g).connect(a.destination); o.start(t); lfo.start(t); o.stop(t + 2.4); lfo.stop(t + 2.4);
  }
  var arpegio = function (notas, paso, tipo, vol) { notas.forEach(function (f, i) { tono(f, i * paso, .5, tipo || 'sine', vol || .08); }); };

  /* ---------- Figuras ---------- */
  function estrella(x, y, r, puntas) {
    c.beginPath();
    for (var i = 0; i < puntas * 2; i++) { var a = i * Math.PI / puntas - Math.PI / 2, rr = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function fantasma(x, y, r, t, alfa) {
    c.save(); c.translate(x, y); c.globalAlpha = alfa;
    c.shadowColor = 'rgba(160,255,200,.8)'; c.shadowBlur = r * .6;
    c.fillStyle = 'rgba(245,250,255,.92)'; c.beginPath();
    c.arc(0, 0, r, Math.PI, 0); c.lineTo(r, r * 1.4);
    for (var i = 0; i <= 4; i++) { var xx = r - i * r / 2; c.quadraticCurveTo(xx - r / 4, r * 1.4 + Math.sin(t * 8 + i) * r * .18 + (i % 2 ? r * .25 : 0), xx - r / 2, r * 1.4); }
    c.closePath(); c.fill(); c.shadowBlur = 0;
    c.fillStyle = '#14081f';
    c.beginPath(); c.ellipse(-r * .35, -r * .1, r * .16, r * .24, 0, 0, TAU); c.ellipse(r * .35, -r * .1, r * .16, r * .24, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, r * .45, r * .14, r * .2 + Math.sin(t * 6) * r * .05, 0, 0, TAU); c.fill();
    c.restore();
  }
  function regalo(x, y, r, rot, col) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = col; c.fillRect(-r, -r, 2 * r, 2 * r);
    c.fillStyle = '#ffe9a8'; c.fillRect(-r * .18, -r, r * .36, 2 * r); c.fillRect(-r, -r * .18, 2 * r, r * .36);
    c.beginPath(); c.ellipse(-r * .35, -r * 1.15, r * .35, r * .2, -.5, 0, TAU); c.ellipse(r * .35, -r * 1.15, r * .35, r * .2, .5, 0, TAU); c.fill();
    c.restore();
  }
  function mickey(x, y, r, col) {
    c.fillStyle = col; c.beginPath();
    c.arc(x, y, r, 0, TAU); c.moveTo(x - r * .9 + r * .62, y - r * .95); c.arc(x - r * .9, y - r * .95, r * .62, 0, TAU);
    c.moveTo(x + r * .9 + r * .62, y - r * .95); c.arc(x + r * .9, y - r * .95, r * .62, 0, TAU); c.fill();
  }
  function petalo(x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    var g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ff3355'); g.addColorStop(1, '#8a0a1e');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -r); c.bezierCurveTo(r, -r * .6, r * .7, r, 0, r); c.bezierCurveTo(-r * .7, r, -r, -r * .6, 0, -r); c.fill();
    c.restore();
  }
  function nube(x, y, r, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }

  /* ---------- Los efectos ---------- */
  var EF = {};

  // Los fantasmas de Scrooge: un toque de Halloween, sin exagerar: relámpagos, niebla verde y morada
  // y unos fantasmas tenues que suben flotando
  EF.fantasmas = {
    dur: 4.4,
    ini: function () {
      ruido(0, 1.6, .45, 500); uuu(.6); ruido(2.6, 1.2, .22, 400);
      return {
        fantasmas: Array.from({ length: 4 }, function (_, i) { return { x: (.18 + i * .21 + rango(-.04, .04)) * W, y: H * rango(.85, 1.25), r: rango(34, 56) * S, v: rango(.5, .8), f: R() * TAU, d: .3 + i * .35 }; }),
        niebla: Array.from({ length: 10 }, function (_, i) { return { x: R() * W, y: H * rango(.55, 1), r: rango(.2, .4) * W, c: i % 2 ? '120,255,150' : '170,80,255', v: rango(-.3, .3) * S }; }),
      };
    },
    dibujar: function (e, t, k, fin) {
      c.fillStyle = 'rgba(15,4,28,' + (.5 * fin) + ')'; c.fillRect(0, 0, W, H);
      e.niebla.forEach(function (n) { n.x += n.v; var g = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r); g.addColorStop(0, 'rgba(' + n.c + ',' + (.22 * fin) + ')'); g.addColorStop(1, 'rgba(' + n.c + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(n.x, n.y, n.r, 0, TAU); c.fill(); });
      // relámpagos al principio y a la mitad
      [[0, .35], [2.6, .25]].forEach(function (l) {
        var dt = t - l[0]; if (dt < 0 || dt > l[1]) return;
        c.fillStyle = 'rgba(220,210,255,' + (.7 * (1 - dt / l[1]) * (Math.sin(dt * 90) > 0 ? 1 : .4)) + ')'; c.fillRect(0, 0, W, H);
        c.strokeStyle = 'rgba(255,255,255,' + (1 - dt / l[1]) + ')'; c.lineWidth = 4 * S; c.beginPath();
        var x = W * (l[0] ? .75 : .2), y = 0; c.moveTo(x, y);
        for (var i = 0; i < 9; i++) { x += rango(-60, 60) * S; y += H * .07; c.lineTo(x, y); } c.stroke();
      });
      e.fantasmas.forEach(function (g) {
        if (t < g.d) return;
        g.y -= g.v * 3.6 * S;
        fantasma(g.x + Math.sin(t * 2 + g.f) * 40 * S, g.y, g.r, t + g.f, Math.min(.55, (t - g.d) * 1.2) * fin);
      });
    },
  };

  // Mickey celebra la Navidad: lluvia de orejas de Mickey rojas, amarillas y negras
  EF['mickey-celebra'] = {
    dur: 3.6,
    ini: function () {
      arpegio([523, 659, 784, 1047], .12, 'triangle', .08);
      return Array.from({ length: 70 }, function () { var a = rango(-Math.PI * .95, -Math.PI * .05); var v = rango(9, 20) * S; return { x: W / 2, y: H * .62, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rango(10, 22) * S, c: ['#e2231a', '#ffd400', '#111', '#fff'][Math.floor(R() * 4)] }; });
    },
    dibujar: function (e, t, k, fin) {
      e.forEach(function (p) { p.vy += .35 * S; p.x += p.vx; p.y += p.vy; c.globalAlpha = fin; mickey(p.x, p.y, p.r, p.c); });
      c.globalAlpha = 1;
    },
  };

  // La Navidad mágica de Mickey: varita de estrellas que dibuja un espiral dorado
  EF['mickey-magica'] = {
    dur: 3.6,
    ini: function () { arpegio([1319, 1568, 1760, 2093, 2637], .09, 'sine', .07); return { chispas: [] }; },
    dibujar: function (e, t, k, fin) {
      var a = t * 5, rr = Math.min(W, H) * (.08 + .3 * Math.min(1, t / 2.4));
      var x = W / 2 + Math.cos(a) * rr, y = H / 2 + Math.sin(a) * rr * .7;
      for (var i = 0; i < 4; i++) e.chispas.push({ x: x, y: y, vx: rango(-2, 2) * S, vy: rango(-2, 2) * S, r: rango(4, 11) * S, v: 1 });
      e.chispas.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += .03 * S; p.v -= .012; if (p.v <= 0) return; c.fillStyle = 'rgba(255,' + (200 + Math.floor(R() * 55)) + ',120,' + (p.v * fin) + ')'; estrella(p.x, p.y, p.r, 5); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,' + fin + ')'; c.shadowColor = '#ffd76a'; c.shadowBlur = 30 * S; estrella(x, y, 22 * S, 5); c.fill(); c.shadowBlur = 0;
    },
  };

  // Barbie en el Cascanueces: brillitos rosados y copos que giran como bailarinas
  EF.barbie = {
    dur: 3.8,
    ini: function () {
      arpegio([1175, 1568, 1319, 1760, 1568, 2093], .14, 'sine', .06); // celesta del Hada de Azúcar, más o menos
      return Array.from({ length: 90 }, function () { return { x: R() * W, y: rango(-.5, .7) * H, r: rango(5, 16) * S, v: rango(2.5, 5) * S, rot: R() * TAU, vr: rango(-.08, .08), copo: R() < .4 }; });
    },
    dibujar: function (e, t, k, fin) {
      c.fillStyle = 'rgba(255,120,190,' + (.18 * fin) + ')'; c.fillRect(0, 0, W, H);
      e.forEach(function (p) {
        p.y += p.v; p.x += Math.sin(t * 3 + p.rot) * 1.5 * S; p.rot += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.globalAlpha = fin;
        if (p.copo) { c.strokeStyle = '#fff'; c.lineWidth = 2 * S; for (var i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, p.r); c.stroke(); } }
        else { c.fillStyle = ['#ff8fcf', '#ffd1ec', '#f5b3ff'][Math.floor(p.r) % 3]; estrella(0, 0, p.r, 4); c.fill(); }
        c.restore();
      });
      c.globalAlpha = 1;
    },
  };

  // El expreso polar: el foco del tren barre la pantalla, vapor y el silbato
  EF.expreso = {
    dur: 4,
    ini: function () {
      tono(587, 0, 1.1, 'sine', .07); tono(740, 0, 1.1, 'sine', .06); tono(880, 0, 1.1, 'sine', .04); ruido(0, 1.4, .15, 2500);
      tono(587, 1.3, .7, 'sine', .07); tono(740, 1.3, .7, 'sine', .06);
      return Array.from({ length: 26 }, function (_, i) { return { x: -i * 60 * S, y: H * rango(.78, .95), r: rango(60, 140) * S }; });
    },
    dibujar: function (e, t, k, fin) {
      c.fillStyle = 'rgba(5,15,40,' + (.55 * fin) + ')'; c.fillRect(0, 0, W, H);
      var fx = -W * .2 + k * W * 1.4, g = c.createRadialGradient(fx, H * .6, 0, fx, H * .6, W * .35);
      g.addColorStop(0, 'rgba(255,245,200,' + (.85 * fin) + ')'); g.addColorStop(.25, 'rgba(255,230,150,' + (.3 * fin) + ')'); g.addColorStop(1, 'rgba(255,230,150,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      e.forEach(function (n) { n.x += 9 * S; n.y -= .8 * S; n.r += .6 * S; if (n.x > -n.r && n.x < fx + 100 * S) nube(n.x, n.y, n.r, .35 * fin); });
    },
  };

  // La bella y la bestia 2: pétalos de rosa cayendo con un brillo dorado
  EF.bella = {
    dur: 4,
    ini: function () {
      arpegio([392, 494, 587, 784], .2, 'triangle', .06);
      return Array.from({ length: 60 }, function () { return { x: R() * W, y: rango(-.5, .6) * H, r: rango(10, 22) * S, v: rango(2.2, 4) * S, rot: R() * TAU, vr: rango(-.04, .04), f: R() * TAU }; });
    },
    dibujar: function (e, t, k, fin) {
      var g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .6);
      g.addColorStop(0, 'rgba(255,200,90,' + (.25 * fin) + ')'); g.addColorStop(1, 'rgba(60,0,20,' + (.4 * fin) + ')');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      e.forEach(function (p) { p.y += p.v; p.x += Math.sin(t * 2 + p.f) * 1.6 * S; p.rot += p.vr; c.globalAlpha = fin; petalo(p.x, p.y, p.r, p.rot); });
      c.globalAlpha = 1;
    },
  };

  // El origen de los guardianes: aurora boreal y arena dorada de los sueños
  EF.guardianes = {
    dur: 4.2,
    ini: function () {
      tono(220, 0, 3, 'sine', .05); tono(330, .2, 3, 'sine', .04); tono(440, .4, 3, 'sine', .03);
      return Array.from({ length: 160 }, function () { return { a: R() * TAU, r: rango(.05, .45), v: rango(.01, .03), s: rango(1.5, 4) * S }; });
    },
    dibujar: function (e, t, k, fin) {
      c.fillStyle = 'rgba(2,8,30,' + (.55 * fin) + ')'; c.fillRect(0, 0, W, H);
      for (var b = 0; b < 3; b++) {
        c.beginPath();
        for (var x = 0; x <= W; x += 20 * S) c.lineTo(x, H * (.2 + b * .08) + Math.sin(x / (180 * S) + t * 1.5 + b) * 50 * S);
        c.strokeStyle = ['rgba(80,255,170,', 'rgba(90,180,255,', 'rgba(190,110,255,'][b] + (.35 * fin) + ')';
        c.lineWidth = (60 - b * 12) * S; c.shadowColor = c.strokeStyle; c.shadowBlur = 40 * S; c.stroke();
      }
      c.shadowBlur = 0;
      e.forEach(function (p) { p.a += p.v; var rr = p.r * Math.min(W, H) * (.6 + k * .6); c.fillStyle = 'rgba(255,205,90,' + (.8 * fin) + ')'; c.beginPath(); c.arc(W / 2 + Math.cos(p.a) * rr, H * .62 + Math.sin(p.a) * rr * .45, p.s, 0, TAU); c.fill(); });
    },
  };

  // El regalo prometido: lluvia de regalos
  EF.regalo = {
    dur: 3.8,
    ini: function () {
      arpegio([523, 523, 784, 784, 880, 880, 784], .11, 'square', .035);
      return Array.from({ length: 34 }, function () { return { x: R() * W, y: rango(-1, .3) * H, r: rango(18, 36) * S, v: rango(5, 9) * S, rot: R() * TAU, vr: rango(-.05, .05), c: ['#c8102e', '#1e7a3e', '#1d4f9e', '#d4a017', '#7a2fa0'][Math.floor(R() * 5)] }; });
    },
    dibujar: function (e, t, k, fin) {
      e.forEach(function (p) { p.y += p.v; p.rot += p.vr; c.globalAlpha = fin; regalo(p.x, p.y, p.r, p.rot, p.c); });
      c.globalAlpha = 1;
    },
  };

  // En busca del saco mágico: un remolino de nieve y estrellas que sale de abajo, como del saco
  EF.saco = {
    dur: 3.8,
    ini: function () {
      ruido(0, 1.8, .2, 1800); arpegio([784, 988, 1175, 1568], .15, 'sine', .06);
      return Array.from({ length: 140 }, function () { return { a: R() * TAU, h: 0, v: rango(4, 9) * S, giro: rango(.04, .09), r: rango(2, 6) * S, est: R() < .25, d: R() * 1.2 }; });
    },
    dibujar: function (e, t, k, fin) {
      c.fillStyle = 'rgba(8,20,45,' + (.4 * fin) + ')'; c.fillRect(0, 0, W, H);
      e.forEach(function (p) {
        if (t < p.d) return;
        p.h += p.v; p.a += p.giro;
        var ancho = 40 * S + p.h * .5, x = W / 2 + Math.cos(p.a) * ancho, y = H - p.h;
        c.fillStyle = p.est ? 'rgba(255,220,120,' + fin + ')' : 'rgba(255,255,255,' + (.9 * fin) + ')';
        if (p.est) { estrella(x, y, p.r * 2.2, 5); c.fill(); } else { c.beginPath(); c.arc(x, y, p.r, 0, TAU); c.fill(); }
      });
    },
  };

  /* ---------- Reproducir ---------- */
  function reproducir(id) {
    var ef = EF[id];
    if (!ef || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cancelAnimationFrame(raf); medir();
    var estado = ef.ini(), t0 = performance.now();
    actual = id; cv.classList.add('activo');
    (function cuadro(ahora) {
      // el primer cuadro puede traer una marca de tiempo un poco anterior a t0: nunca tiempo negativo
      var t = Math.max(0, (ahora - t0) / 1000), k = Math.min(1, t / ef.dur), fin = Math.min(1, (ef.dur - t) / .6); // se apaga en los últimos 0,6 s
      c.clearRect(0, 0, W, H);
      if (t >= ef.dur) { cv.classList.remove('activo'); actual = null; return; }
      ef.dibujar(estado, t, k, Math.max(0, fin));
      raf = requestAnimationFrame(cuadro);
    })(t0);
  }
  window.EFECTOS = { reproducir: reproducir, hay: function (id) { return !!EF[id]; } };
})();
