/* ==========================================================================
   Home page
   ========================================================================== */
(function () {
  'use strict';
  var D = window.Divino;

  /* ---------------------------------------------------------- hero film
     The film starts muted and only once it can actually play, so the poster
     never cuts to a black frame mid-decode. It is also paused whenever the
     hero is off screen — an 8 MB clip decoding behind six sections of copy is
     battery the visitor did not agree to spend. */
  function film() {
    var v = document.getElementById('herofilm');
    if (!v) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { v.remove(); return; }

    v.addEventListener('playing', function () { v.classList.add('is-playing'); });
    var go = v.play();
    if (go && go.catch) go.catch(function () { /* autoplay refused: poster stands in */ });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { threshold: 0.05 }).observe(v);
    }
  }

  /* ------------------------------------------------------ mattress strip */
  function strip() {
    var el = document.getElementById('strip');
    var C = window.CATALOG || [];
    if (!el || !C.length) return;

    function paint() {
      el.innerHTML = C.map(function (m) {
        var q = m.sizes.filter(function (s) { return s.key === 'queen'; })[0] || m.sizes[0];
        var name = D.lang() === 'en' ? m.name_en : m.name_fr;
        var size = D.lang() === 'en' ? q.label_en : q.label_fr;
        return '<a href="matelas.html#' + m.slug + '">' +
          '<div class="media media--zoom"><img src="' + m.img + '" width="1184" height="888" ' +
            'loading="lazy" alt="' + name + '"></div>' +
          '<p class="strip__name">' + name + '</p>' +
          '<p class="strip__meta">' + m.kind + ' · ' + m.height_in +
            D.t(' po · ', ' in · ') + m.firmness.toLowerCase() + '</p>' +
          '<p class="strip__price">' + D.money(q.price) + ' · ' + size + '</p>' +
          '</a>';
      }).join('');
    }
    document.addEventListener('langchange', paint);
    paint();
  }

  /* Prices written as raw numbers in the markup, formatted here so switching
     language reformats them (1 050 $ / $1,050) instead of needing two copies. */
  function prices() {
    function paint() {
      document.querySelectorAll('[data-price]').forEach(function (el) {
        el.textContent = D.money(+el.getAttribute('data-price'));
      });
    }
    document.addEventListener('langchange', paint);
    paint();
  }

  film();
  strip();
  prices();
})();

/* ==========================================================================
   Room index — the photograph tracks the pointer
   --------------------------------------------------------------------------
   Position is written in a rAF loop and eased toward the cursor rather than
   snapped to it, so the image trails slightly instead of jittering on every
   mousemove event. Nothing runs until a row is actually hovered.
   ========================================================================== */
(function () {
  'use strict';
  var index = document.querySelector('[data-index]');
  if (!index) return;
  if (matchMedia('(hover: none)').matches) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var peek = index.querySelector('[data-peek]');
  var img = peek && peek.querySelector('img');
  if (!peek || !img) return;

  var tx = 0, ty = 0, x = 0, y = 0, raf = null, on = false;

  function loop() {
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;
    peek.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + (on ? 1 : 0.94) + ')';
    // Keep animating a moment after leaving so the exit eases out too.
    if (on || Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) raf = requestAnimationFrame(loop);
    else { raf = null; }
  }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }

  index.addEventListener('pointermove', function (e) {
    tx = e.clientX; ty = e.clientY; start();
  });

  index.querySelectorAll('[data-peek-src]').forEach(function (a) {
    a.addEventListener('pointerenter', function () {
      var src = a.getAttribute('data-peek-src');
      if (img.getAttribute('src') !== src) img.src = src;
      on = true; peek.classList.add('is-on'); start();
    });
  });
  index.addEventListener('pointerleave', function () {
    on = false; peek.classList.remove('is-on'); start();
  });

  // Preload so the first hover is not an empty frame.
  index.querySelectorAll('[data-peek-src]').forEach(function (a) {
    var i = new Image(); i.src = a.getAttribute('data-peek-src');
  });
})();
