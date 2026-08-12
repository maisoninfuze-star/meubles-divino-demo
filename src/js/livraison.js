/* Financing slider. The store advertises "flexible financing" and publishes no
   rate, so this divides into equal instalments and says on the page that it
   does — better than inventing an APR that the lender would contradict. */
(function () {
  'use strict';
  var D = window.Divino;
  var amt = document.getElementById('amt');
  var out = document.getElementById('permo');
  var sub = document.getElementById('permo-sub');
  if (!amt) return;

  var months = 6;

  function paint() {
    var total = +amt.value;
    out.textContent = D.money(Math.ceil(total / months));
    sub.textContent = D.t(
      'par mois × ' + months + ' · commande de ' + D.money(total),
      'a month × ' + months + ' · on a ' + D.money(total) + ' order');
  }

  amt.addEventListener('input', paint);

  document.querySelectorAll('[data-months]').forEach(function (b) {
    b.addEventListener('click', function () {
      months = +b.getAttribute('data-months');
      document.querySelectorAll('[data-months]').forEach(function (x) {
        x.classList.toggle('is-on', x === b);
      });
      paint();
    });
  });

  document.addEventListener('langchange', paint);
  paint();
})();
