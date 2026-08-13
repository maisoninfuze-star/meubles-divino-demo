/* The audit page reads the same generated catalogue the store pages read, so
   the numbers it quotes cannot drift from the ones the demo is built on. */
(function () {
  'use strict';
  var D = window.Divino;
  var C = window.CATALOG || [];
  var A = window.AUDIT || {};

  function render() {
    // Every family that the live store sells as more than one product.
    document.getElementById('dupes').innerHTML = C
      .filter(function (m) { return m.live_handles.length > 1; })
      .sort(function (a, b) { return b.live_handles.length - a.live_handles.length; })
      .map(function (m) {
        return '<tr>' +
          '<td class="name">' + (D.lang() === 'en' ? m.name_en : m.name_fr) + '</td>' +
          '<td class="price">' + m.live_handles.length + '</td>' +
          '<td style="font-size:var(--t-micro);color:var(--ink-mute)"><code>' +
            m.live_handles.join('</code><br><code>') + '</code></td>' +
          '</tr>';
      }).join('');

    var rows = (A.size_conflicts || []);
    document.getElementById('conflicts').innerHTML = rows.length
      ? rows.map(function (c) {
          return '<tr>' +
            '<td style="font-size:var(--t-micro)"><code>' + c.handle + '</code></td>' +
            '<td>' + c.url_says + '</td>' +
            '<td style="color:var(--navy)">' + c.filed_as + '</td>' +
            '</tr>';
        }).join('')
      : '<tr><td colspan="3">' + D.t('Aucun', 'None') + '</td></tr>';
  }

  document.addEventListener('langchange', render);
  render();
})();
