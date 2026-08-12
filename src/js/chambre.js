/* ==========================================================================
   Bedroom room-builder
   --------------------------------------------------------------------------
   A bed frame ships without a mattress or a box spring. Customers find that
   out on delivery day, which is the single worst moment to find it out.

   Every price here is Divino's own: the Ember queen set, the queen mattresses
   from the consolidated catalogue, and the two queen box springs they stock.
   Nothing is bundled at an invented discount.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.Divino;
  var C = window.CATALOG || [];

  var SET = {
    id: 'ember', price: 4249, img: 'src/img/ember-room.jpg',
    fr: 'Ensemble de chambre Ember — Queen', en: 'Ember Bedroom Set — Queen',
    subFr: '6 pièces · lit, commode, miroir, chiffonnier, 2 tables de nuit',
    subEn: '6 pieces · bed, dresser, mirror, chest, 2 nightstands'
  };

  // Divino's own queen box springs.
  var BASES = [
    { id: 'bs-std', price: 100, img: 'src/img/room-matelas.jpg',
      fr: 'Sommier Queen', en: 'Queen box spring',
      subFr: 'Hauteurs 2, 4, 7 ou 10 po', subEn: 'Available 2, 4, 7 or 10 in' },
    { id: 'bs-split', price: 195, img: 'src/img/room-matelas.jpg',
      fr: 'Sommier Queen divisé', en: 'Split queen box spring',
      subFr: 'En deux morceaux — passe dans un escalier tournant',
      subEn: 'In two halves — clears a turning staircase' }
  ];

  var state = { mattress: null, base: null };

  function label(o) { return D.lang() === 'en' ? o.en : o.fr; }
  function sub(o) { return D.lang() === 'en' ? o.subEn : o.subFr; }

  function queens() {
    return C.map(function (m) {
      var s = m.sizes.filter(function (x) { return x.key === 'queen'; })[0];
      if (!s) return null;
      return {
        id: m.slug, price: s.price, img: m.img,
        fr: m.name_fr, en: m.name_en,
        subFr: m.kind + ' · ' + m.height_in + ' po · ' + m.firmness.toLowerCase(),
        subEn: m.kind + ' · ' + m.height_in + ' in · ' + m.firmness.toLowerCase()
      };
    }).filter(Boolean).sort(function (a, b) { return a.price - b.price; });
  }

  var TICK = '<span class="piece__tick"><svg viewBox="0 0 24 24" aria-hidden="true">' +
             '<path d="m5 13 4 4L19 7"/></svg></span>';

  function row(o, on, fixed) {
    return '<button type="button" class="piece ' + (on ? 'is-on' : 'is-off') + '" ' +
      'data-id="' + o.id + '"' + (fixed ? ' disabled aria-disabled="true"' : '') +
      ' aria-pressed="' + !!on + '">' +
      '<img class="piece__img" src="' + o.img + '" alt="" loading="lazy">' +
      '<span><span class="piece__name">' + label(o) + '</span>' +
      '<span class="piece__sub">' + sub(o) + '</span></span>' +
      '<span style="display:flex;align-items:center;gap:.8rem">' +
        '<span class="piece__price">' + D.money(o.price) + '</span>' +
        (fixed ? '' : TICK) + '</span></button>';
  }

  function render() {
    var ms = queens();

    document.getElementById('base').innerHTML = row(SET, true, true);
    document.getElementById('mattresses').innerHTML =
      ms.map(function (m) { return row(m, state.mattress === m.id); }).join('');
    document.getElementById('bases').innerHTML =
      BASES.map(function (b) { return row(b, state.base === b.id); }).join('');

    var lines = [{ o: SET }];
    var m = ms.filter(function (x) { return x.id === state.mattress; })[0];
    var b = BASES.filter(function (x) { return x.id === state.base; })[0];
    if (m) lines.push({ o: m });
    if (b) lines.push({ o: b });

    var sum = lines.reduce(function (t, l) { return t + l.o.price; }, 0);

    document.getElementById('lines').innerHTML = lines.map(function (l) {
      return '<div class="total__row"><span>' + label(l.o) +
        '</span><span class="tnum">' + D.money(l.o.price) + '</span></div>';
    }).join('');

    document.getElementById('sum').textContent = D.money(sum);
    document.getElementById('mo').textContent =
      D.t('ou ' + D.money(D.monthly(sum)) + ' par mois sur 12 mois',
          'or ' + D.money(D.monthly(sum)) + ' a month over 12 months');
    document.getElementById('free').textContent = sum >= D.freeOver
      ? D.t('Livraison et montage gratuits.', 'Delivery and assembly included.')
      : '';
  }

  function bind(id, key) {
    document.getElementById(id).addEventListener('click', function (e) {
      var b = e.target.closest('.piece');
      if (!b || b.disabled) return;
      var v = b.getAttribute('data-id');
      state[key] = state[key] === v ? null : v;   // clicking the chosen one clears it
      render();
    });
  }
  bind('mattresses', 'mattress');
  bind('bases', 'base');

  document.getElementById('addall').addEventListener('click', function () {
    D.addToCart({ name: D.t('Chambre Ember complète', 'Complete Ember bedroom') });
  });

  document.addEventListener('langchange', render);
  render();
})();
