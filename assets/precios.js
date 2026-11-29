/* Precios de servicios: siempre en dólares. "Pesos ARG" muestra el aproximado al dólar oficial del Banco Nación
   (vendedor) de hoy, que da el servidor de MAR: el mismo número que usa el panel para los links de pago. */
(function () {
  var box = document.getElementById('precios');
  if (!box) return;
  var API = 'https://mar-technologies.onrender.com/v1/cotizacion';
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var pref = tz.indexOf('America/Argentina') === 0 || tz === 'America/Buenos_Aires' ? 'ars' : 'usd';
  var dolar = null;
  function miles(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function show(c) {
    if (c === 'ars' && !dolar) c = 'usd';
    box.querySelectorAll('[data-usd-num]').forEach(function (el) {
      var usd = Number(el.getAttribute('data-usd-num'));
      el.textContent = c === 'ars' ? '≈ $' + miles(Math.round(usd * dolar / 1000) * 1000) : 'USD ' + miles(usd);
    });
    box.querySelectorAll('.moneda button').forEach(function (b) {
      var on = b.getAttribute('data-moneda') === c;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.style.background = on ? 'rgba(76,141,255,0.22)' : 'transparent';
      b.style.color = on ? '#F4F7FB' : '#AAB7CA';
    });
    var nota = document.getElementById('nota-moneda');
    if (nota) nota.textContent = c === 'ars'
      ? 'Aproximado en pesos al dólar oficial del Banco Nación de hoy ($' + miles(dolar) + '). Se cobra al tipo de cambio del día de cada pago.'
      : 'Precios en dólares estadounidenses (USD). En Argentina se pueden pagar en pesos al dólar oficial del Banco Nación del día.';
  }
  box.querySelectorAll('.moneda button').forEach(function (b) {
    b.addEventListener('click', function () { pref = b.getAttribute('data-moneda'); show(pref); });
  });
  show('usd');
  fetch(API).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
    if (d && d.venta > 0) { dolar = d.venta; show(pref); }
    else box.querySelectorAll('[data-moneda="ars"]').forEach(function (b) { b.hidden = true; });
  }).catch(function () { box.querySelectorAll('[data-moneda="ars"]').forEach(function (b) { b.hidden = true; }); });
})();
