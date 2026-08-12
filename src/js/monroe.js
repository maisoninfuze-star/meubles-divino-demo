/* ==========================================================================
   Monroe product page
   --------------------------------------------------------------------------
   Two pieces of behaviour: the configuration switch (which repoints price,
   gallery and specs together) and the fit tool.

   The fit tool exists because "will it fit" is the question that stops a sofa
   sale, and the live store answers it with a width buried in the ninth line
   of a supplier paragraph. Here you type your wall and see the walkway you
   would be left with.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.Divino;

  /* Widths are Divino's own, from the Monroe description: a 75" sofa, a 58"
     loveseat and a 32" armchair. Depth is the class standard for this frame. */
  var VARIANTS = [
    { key: 'sofa', fr: 'Canapé', en: 'Sofa', w: 75, d: 35, price: 550,
      img: 'src/img/monroe-room.jpg' },
    { key: 'love', fr: 'Causeuse', en: 'Loveseat', w: 58, d: 35, price: 450,
      img: 'src/img/monroe-loveseat.jpg' },
    { key: 'chair', fr: 'Fauteuil', en: 'Armchair', w: 32, d: 33, price: 330,
      img: 'src/img/monroe-armchair.jpg' }
  ];

  var GALLERY = [
    ['src/img/monroe-room.jpg', 'Monroe en situation'],
    ['src/img/monroe-detail.jpg', 'Détail de la couture'],
    ['src/img/monroe-loveseat.jpg', 'Causeuse Monroe'],
    ['src/img/monroe-armchair.jpg', 'Fauteuil Monroe']
  ];

  var WALKWAY = 30;   // inches; below this a room stops being comfortable
  var SQUEEZE = 18;   // inches; below this you are climbing over furniture

  var cur = VARIANTS[0];

  /* ------------------------------------------------------------- gallery */
  var main = document.getElementById('gmain');
  var thumbs = document.getElementById('gthumbs');

  thumbs.innerHTML = GALLERY.map(function (g, i) {
    return '<button type="button" class="' + (i === 0 ? 'is-on' : '') +
      '" data-src="' + g[0] + '"><img src="' + g[0] + '" alt="' + g[1] + '"></button>';
  }).join('');

  thumbs.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    main.src = b.getAttribute('data-src');
    thumbs.querySelectorAll('button').forEach(function (x) {
      x.classList.toggle('is-on', x === b);
    });
  });

  /* ------------------------------------------------------- configuration */
  var opts = document.getElementById('opts');

  function paintOpts() {
    opts.innerHTML = VARIANTS.map(function (v) {
      return '<button type="button" class="opt' + (v === cur ? ' is-on' : '') +
        '" data-key="' + v.key + '"><b>' + (D.lang() === 'en' ? v.en : v.fr) +
        '</b><span>' + v.w + (D.lang() === 'en' ? ' in' : ' po') + ' · ' +
        D.money(v.price) + '</span></button>';
    }).join('');
  }

  opts.addEventListener('click', function (e) {
    var b = e.target.closest('.opt');
    if (!b) return;
    var k = b.getAttribute('data-key');
    cur = VARIANTS.filter(function (v) { return v.key === k; })[0];
    main.src = cur.img;
    thumbs.querySelectorAll('button').forEach(function (x) {
      x.classList.toggle('is-on', x.getAttribute('data-src') === cur.img);
    });
    paint();
  });

  /* ---------------------------------------------------------- fit tool
     Drawn top-down: the wall runs along the top of the plan, the sofa sits
     against it, and what is left below is the walkway. */
  var plan = document.getElementById('plan');
  var verdict = document.getElementById('verdict');
  var rw = document.getElementById('rw');
  var rd = document.getElementById('rd');

  function drawFit() {
    var roomW = (parseFloat(rw.value) || 0) * 12;   // feet -> inches
    var roomD = (parseFloat(rd.value) || 0) * 12;
    if (roomW < 24 || roomD < 24) { plan.innerHTML = ''; verdict.innerHTML = ''; return; }

    var VB_W = 400, VB_H = 260, PAD = 26;
    var scale = Math.min((VB_W - PAD * 2) / roomW, (VB_H - PAD * 2) / roomD);
    var pw = roomW * scale, pd = roomD * scale;
    var ox = (VB_W - pw) / 2, oy = (VB_H - pd) / 2;

    var fits = cur.w <= roomW - 6;              // 3 inches of air each end
    var sw = Math.min(cur.w, roomW) * scale;
    var sd = cur.d * scale;
    var sx = ox + (pw - sw) / 2;

    var gap = roomD - cur.d;                    // walkway left in front
    var state = !fits || gap < SQUEEZE ? 'no' : (gap < WALKWAY ? 'tight' : 'ok');
    var colour = { ok: '#7fc9a4', tight: '#e8bd72', no: '#e08b7c' }[state];

    plan.innerHTML =
      // floor
      '<rect x="' + ox + '" y="' + oy + '" width="' + pw + '" height="' + pd + '" ' +
        'fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.28)" stroke-width="1"/>' +
      // the wall the sofa backs onto
      '<line x1="' + ox + '" y1="' + oy + '" x2="' + (ox + pw) + '" y2="' + oy +
        '" stroke="rgba(255,255,255,.75)" stroke-width="3"/>' +
      // sofa footprint
      '<rect x="' + sx + '" y="' + oy + '" width="' + sw + '" height="' + sd + '" ' +
        'fill="' + colour + '" fill-opacity=".9" rx="2"/>' +
      // walkway measure
      (gap > 0 ?
        '<line x1="' + (ox + pw / 2) + '" y1="' + (oy + sd) + '" x2="' + (ox + pw / 2) +
          '" y2="' + (oy + pd) + '" stroke="rgba(255,255,255,.55)" stroke-width="1" ' +
          'stroke-dasharray="3 3"/>' +
        '<text x="' + (ox + pw / 2 + 7) + '" y="' + (oy + sd + (pd - sd) / 2 + 4) + '" ' +
          'fill="rgba(255,255,255,.75)" font-size="11" font-family="Inter,sans-serif">' +
          Math.round(gap) + (D.lang() === 'en' ? ' in' : ' po') + '</text>' : '') +
      // room width label
      '<text x="' + (ox + pw / 2) + '" y="' + (oy - 9) + '" text-anchor="middle" ' +
        'fill="rgba(255,255,255,.55)" font-size="11" font-family="Inter,sans-serif">' +
        Math.round(roomW) + (D.lang() === 'en' ? ' in' : ' po') + '</text>';

    var msg = {
      ok: D.t('<b>Ça rentre.</b> Il vous reste ' + Math.round(gap) +
              ' po de passage devant — de quoi circuler sans se cogner.',
              '<b>It fits.</b> You’re left with ' + Math.round(gap) +
              ' in of walkway in front — enough to move around without barking a shin.'),
      tight: D.t('<b>Ça rentre, mais c’est juste.</b> Seulement ' + Math.round(gap) +
                 ' po devant le canapé. Regardez la causeuse.',
                 '<b>It fits, but it’s tight.</b> Only ' + Math.round(gap) +
                 ' in in front of the sofa. Have a look at the loveseat.'),
      no: !fits
        ? D.t('<b>Trop large.</b> Le ' + cur.fr.toLowerCase() + ' fait ' + cur.w +
              ' po et votre mur en fait ' + Math.round(roomW) + '.',
              '<b>Too wide.</b> The ' + cur.en.toLowerCase() + ' is ' + cur.w +
              ' in and your wall is ' + Math.round(roomW) + '.')
        : D.t('<b>La pièce est trop courte.</b> Il ne resterait que ' + Math.round(gap) +
              ' po pour circuler.',
              '<b>The room is too shallow.</b> That leaves only ' + Math.round(gap) +
              ' in to walk through.')
    }[state];

    verdict.className = 'fit__verdict is-' + state;
    verdict.innerHTML = msg;
  }

  rw.addEventListener('input', drawFit);
  rd.addEventListener('input', drawFit);

  /* ------------------------------------------------------------- painting */
  function paint() {
    document.getElementById('price').textContent = D.money(cur.price);
    document.getElementById('fin').textContent =
      D.t('ou ' + D.money(D.monthly(cur.price)) + ' par mois sur 12 mois',
          'or ' + D.money(D.monthly(cur.price)) + ' a month over 12 months');
    document.getElementById('specw').textContent =
      cur.w + (D.lang() === 'en' ? ' in' : ' po');
    paintOpts();
    drawFit();
  }

  document.getElementById('add').addEventListener('click', function () {
    D.addToCart({ name: 'Monroe — ' + (D.lang() === 'en' ? cur.en : cur.fr),
                  price: cur.price });
  });

  document.addEventListener('langchange', paint);
  paint();
})();
