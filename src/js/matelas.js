/* ==========================================================================
   Mattress collection
   --------------------------------------------------------------------------
   The size chips are the whole idea of this page. On the live store a size is
   a different product, so "Queen" means loading a different tile and hoping
   it is the right one; here it is a filter that repoints every price on the
   page at once, and a model with no queen simply drops out.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CATALOG || [];
  var grid = document.getElementById('grid');
  var table = document.getElementById('ctable');
  var empty = document.getElementById('empty');
  if (!grid) return;

  var state = { size: 'queen', feel: null };

  // Firmness chips map onto the 1–5 scale build_data.py assigns.
  var FEEL_BANDS = { soft: [1, 2.5], medium: [2.6, 3.6], firm: [3.7, 5] };

  function t(fr, en) { return window.Divino.t(fr, en); }
  function name(m) { return window.Divino.lang() === 'en' ? m.name_en : m.name_fr; }
  function note(m) { return window.Divino.lang() === 'en' ? m.note_en : m.note_fr; }

  function sizeOf(m) {
    for (var i = 0; i < m.sizes.length; i++) {
      if (m.sizes[i].key === state.size) return m.sizes[i];
    }
    return null;
  }

  function matches(m) {
    if (!sizeOf(m)) return false;
    if (state.feel) {
      var b = FEEL_BANDS[state.feel];
      if (m.feel < b[0] || m.feel > b[1]) return false;
    }
    return true;
  }

  function feelMeter(v) {
    var out = '';
    for (var i = 1; i <= 5; i++) {
      out += '<i class="' + (v >= i ? 'on' : (v >= i - 0.5 ? 'half' : '')) + '"></i>';
    }
    return '<span class="feel" role="img" aria-label="' +
      t('Fermeté ' + v + ' sur 5', 'Firmness ' + v + ' out of 5') + '">' + out + '</span>';
  }

  function sizeLabel() {
    var m = C.find(function (x) { return sizeOf(x); });
    if (!m) return '';
    var s = sizeOf(m);
    return window.Divino.lang() === 'en' ? s.label_en : s.label_fr;
  }

  function render() {
    var list = C.filter(matches);

    // ---- cards
    grid.innerHTML = list.map(function (m) {
      var s = sizeOf(m);
      var save = s.compare_at && s.compare_at > s.price
        ? '<s>' + window.Divino.money(s.compare_at) + '</s>' : '';
      return '' +
        '<a class="card js-reveal" id="' + m.slug + '" href="#' + m.slug + '">' +
          '<div class="media media--43 media--zoom">' +
            '<img src="' + m.img + '" width="1184" height="888" loading="lazy" alt="' +
              name(m) + '">' +
          '</div>' +
          '<div class="card__body">' +
            '<h3 class="card__name">' + name(m) + '</h3>' +
            '<p class="card__meta">' + m.kind + ' · ' + m.height_in +
              t(' po · ', ' in · ') + m.firmness.toLowerCase() + '</p>' +
            '<p class="card__price">' + window.Divino.money(s.price) + save +
              '<span class="card__from">' +
              (window.Divino.lang() === 'en' ? s.label_en : s.label_fr) + '</span></p>' +
            (note(m) ? '<p class="card__meta" style="margin-top:.5rem">' + note(m) + '</p>' : '') +
          '</div>' +
        '</a>';
    }).join('');

    // ---- comparison table, cheapest first in the chosen size
    table.innerHTML = list.slice().sort(function (a, b) {
      return sizeOf(a).price - sizeOf(b).price;
    }).map(function (m) {
      var s = sizeOf(m);
      return '<tr>' +
        '<td class="name">' + name(m) + '</td>' +
        '<td>' + m.kind + '</td>' +
        '<td>' + m.height_in + t(' po', ' in') + '</td>' +
        '<td>' + feelMeter(m.feel) + '</td>' +
        '<td class="price">' + window.Divino.money(s.price) + '</td>' +
        '<td><a class="link" href="#' + m.slug + '">' + t('Voir', 'View') + '</a></td>' +
        '</tr>';
    }).join('');

    // ---- count + empty state
    document.querySelector('[data-count]').textContent =
      list.length + ' ' + t('matelas en ', 'mattresses in ') + sizeLabel();
    empty.hidden = list.length > 0;

    // Newly injected cards have not been through the observer yet.
    Array.prototype.forEach.call(grid.children, function (c, i) {
      c.dataset.revealIndex = Math.min(i, 6);
      setTimeout(function () { c.classList.add('is-in'); }, 30 + Math.min(i, 6) * 60);
    });
  }

  // ---- chips
  document.querySelectorAll('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.size = b.getAttribute('data-size');
      document.querySelectorAll('[data-size]').forEach(function (x) {
        x.classList.toggle('is-on', x === b);
      });
      render();
    });
  });

  document.querySelectorAll('[data-feel]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = b.getAttribute('data-feel');
      state.feel = state.feel === v ? null : v;   // second click clears it
      document.querySelectorAll('[data-feel]').forEach(function (x) {
        x.classList.toggle('is-on', x.getAttribute('data-feel') === state.feel);
      });
      render();
    });
  });

  document.addEventListener('langchange', render);
  render();
})();
