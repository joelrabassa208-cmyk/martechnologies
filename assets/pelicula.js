/* Portada 2026-12: la película avanza con el scroll, pausa en la palma con las palabras,
   y la sección del celular que se levanta del mostrador. */
(function () {
  'use strict';
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cl = function (v, a, b) { return Math.min(1, Math.max(0, (v - a) / (b - a))); };
  var ease = function (t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* ---------- Película ---------- */
  var peli = document.getElementById('inicio');
  var cv = document.getElementById('peli-lienzo');
  if (peli && cv && !calm) {
    peli.classList.add('peli-on');
    var N = 240, PAL = 179, chico = innerWidth < 760;
    var pref = chico ? 'm' : 'd';
    var cx = cv.getContext('2d'), fr = new Array(N), actual = -1, listos = 0, geo = { x: 0, y: 0, w: 1, h: 1 };
    var ini = document.getElementById('peli-ini'), fin = document.getElementById('peli-fin'), guia = document.getElementById('peli-guia');
    var pal = document.getElementById('peli-palabras'), pls = pal ? [].slice.call(pal.children) : [];
    var carga = document.getElementById('peli-carga');
    var ruta = function (i) { return 'assets/pelicula/' + pref + String(i + 1).padStart(3, '0') + '.webp'; };
    var cercano = function (i) {
      for (var d = 0; d < N; d++) {
        if (fr[i - d] && fr[i - d].complete && fr[i - d].naturalWidth) return fr[i - d];
        if (fr[i + d] && fr[i + d].complete && fr[i + d].naturalWidth) return fr[i + d];
      }
    };
    var dibuja = function (i) {
      var im = cercano(i); if (!im) return;
      var r = window.devicePixelRatio || 1, W = cv.width, H = cv.height;
      var s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
      var x = W < 760 * r ? (W - w) * .58 : (W - w) / 2, y = (H - h) / 2;
      cx.drawImage(im, x, y, w, h);
      geo = { x: x / r, y: y / r, w: w / r, h: h / r };
    };
    var pinta = function () {
      var rc = peli.getBoundingClientRect(), tot = peli.offsetHeight - innerHeight;
      var p = Math.min(1, Math.max(0, -rc.top / tot)), A = .5, B = .74;
      var i = p < A ? Math.round(p / A * PAL) : p < B ? PAL : Math.round(PAL + (p - B) / (.95 - B) * (N - 1 - PAL));
      i = Math.min(N - 1, i);
      if (i !== actual) { dibuja(i); actual = i; }
      ini.style.opacity = Math.max(0, 1 - p / .14);
      ini.style.visibility = p > .15 ? 'hidden' : 'visible';
      var f = cl(p, .86, .96);
      fin.style.opacity = f; fin.style.transform = 'translateY(' + ((1 - f) * 20) + 'px)';
      fin.style.visibility = f > .02 ? 'visible' : 'hidden';
      if (guia) guia.style.opacity = p > .03 ? 0 : 1;
      if (pal) {
        pal.style.left = (geo.x + geo.w * .565) + 'px'; pal.style.top = (geo.y + geo.h * .55) + 'px';
        var q = (p - A + .02) / (B - A), sal = cl(p, B, B + .03);
        pls.forEach(function (li, k) {
          var t = cl(q, k * .2, k * .2 + .18);
          li.style.opacity = t * (1 - sal);
          li.style.transform = 'translateY(' + ((1 - t) * 16) + 'px) scale(' + (.92 + .08 * t) + ')';
        });
      }
    };
    var tam = function () {
      var r = window.devicePixelRatio || 1;
      cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r; actual = -1; pinta();
    };
    // primero cuadros salteados para poder arrancar rápido, después el resto
    var orden = [];
    for (var s = 32; s >= 1; s = Math.floor(s / 2)) { for (var k = 0; k < N; k += s) if (orden.indexOf(k) < 0) orden.push(k); if (s === 1) break; }
    orden.forEach(function (n) {
      var im = new Image(); im.decoding = 'async';
      im.onload = function () {
        listos++;
        if (carga) carga.textContent = listos < N ? 'Cargando película ' + Math.round(listos / N * 100) + '%' : '';
        if (Math.abs(n - actual) < 6 || listos < 3) { actual = -1; pinta(); }
      };
      im.src = ruta(n); fr[n] = im;
    });
    addEventListener('scroll', function () { requestAnimationFrame(pinta); }, { passive: true });
    addEventListener('resize', tam);
    tam();
  }

  /* ---------- Celular que se levanta del mostrador ---------- */
  var tel = document.getElementById('en-accion');
  var tA = document.getElementById('tel-aparato');
  if (tel && tA && !calm) {
    tel.classList.add('tel-on');
    var tF = document.getElementById('tel-fondo'), tV = document.getElementById('tel-velo'), tT = document.getElementById('tel-titulo');
    var tPan = document.getElementById('tel-pantalla'), tImg = [].slice.call(tPan.querySelectorAll('img')), tTx = [].slice.call(document.querySelectorAll('#tel-textos > div'));
    var telPinta = function () {
      var rc = tel.getBoundingClientRect(), tot = tel.offsetHeight - innerHeight;
      var p = Math.min(1, Math.max(0, -rc.top / tot)), sube = ease(cl(p, .04, .26)), ancho = innerWidth > 800;
      tF.style.filter = 'blur(' + (sube * 14) + 'px) brightness(' + (1 - sube * .55) + ')';
      tF.style.transform = 'scale(' + (1 + sube * .12) + ')';
      tV.style.opacity = sube;
      var t2 = cl(p, .26, 1);  // mismo ladeo que el celular de la web anterior
      var rx = (1 - sube) * 72 + sube * (10 - t2 * 14), ry = sube * (-22 + t2 * 40), rz = (1 - sube) * -16 + sube * (3 - t2 * 6);
      var dx = (ancho ? .14 : 0) * sube, x0 = -.03, y0 = .31, yf = ancho ? 0 : -.03;
      tA.style.transform = 'translate(calc(-50% + ' + ((x0 * (1 - sube) + dx) * 100) + 'vw),calc(-50% + ' + ((y0 * (1 - sube) + yf * sube) * 100) + 'vh)) perspective(1200px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) rotateZ(' + rz + 'deg) scale(' + (.16 + .84 * sube) + ')';
      tT.style.opacity = cl(p, 0, .05) * (1 - cl(p, .2, .27));
      tPan.classList.toggle('vis', p > .27);
      var k = p < .3 ? -1 : Math.min(3, Math.floor((p - .3) / .17));
      tImg.forEach(function (im, j) { im.classList.toggle('on', j === Math.max(0, k)); });
      tTx.forEach(function (d, j) { d.classList.toggle('on', j === k); });
    };
    addEventListener('scroll', function () { requestAnimationFrame(telPinta); }, { passive: true });
    addEventListener('resize', telPinta);
    telPinta();
  }
})();
