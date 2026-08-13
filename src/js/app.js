/* ==========================================================================
   Meuble Divino — shared behaviour
   --------------------------------------------------------------------------
   Five things every page needs: language, header, scroll reveals, the cart
   count, and the two calculators (delivery date, monthly payment) that appear
   on more than one page.

   No framework and no build step. The demo has to open from a folder on a
   laptop in a showroom with no wifi.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- language
     Translations live on the element as data-fr / data-en, so a string sits
     next to the markup it belongs to and nothing can drift out of sync. */
  var LANG_KEY = 'divino:lang';
  var lang = localStorage.getItem(LANG_KEY) || 'fr';

  function applyLang(next) {
    lang = next;
    localStorage.setItem(LANG_KEY, next);
    document.documentElement.lang = next;

    document.querySelectorAll('[data-fr],[data-en]').forEach(function (el) {
      var v = el.getAttribute('data-' + next);
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-fr-ph],[data-en-ph]').forEach(function (el) {
      var v = el.getAttribute('data-' + next + '-ph');
      if (v != null) el.placeholder = v;
    });
    document.querySelectorAll('[data-fr-label],[data-en-label]').forEach(function (el) {
      var v = el.getAttribute('data-' + next + '-label');
      if (v != null) el.setAttribute('aria-label', v);
    });

    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      var on = b.getAttribute('data-lang-btn') === next;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-current', on ? 'true' : 'false');
    });

    document.dispatchEvent(new CustomEvent('langchange', { detail: next }));
  }

  window.Divino = window.Divino || {};
  window.Divino.lang = function () { return lang; };
  window.Divino.t = function (fr, en) { return lang === 'en' ? en : fr; };

  /* ------------------------------------------------------------------ money */
  function money(n) {
    return (lang === 'en' ? '$' : '') +
      n.toLocaleString(lang === 'en' ? 'en-CA' : 'fr-CA', {
        minimumFractionDigits: 0, maximumFractionDigits: 0
      }) + (lang === 'en' ? '' : ' $');
  }
  window.Divino.money = money;

  /* --------------------------------------------------------------- delivery
     Divino delivers from Ahuntsic. The island is next-day, the near suburbs
     take a day longer, and the rest of the 450 is a scheduled run. Free over
     $249 — which is the store's own live threshold, not an invented one. */
  var FREE_OVER = 249;
  var ZONES = [
    { test: /^H[1234]/i, days: 1, fr: 'Île de Montréal', en: 'Island of Montreal' },
    { test: /^H[789]/i, days: 2, fr: 'Laval et Ouest-de-l’Île', en: 'Laval & West Island' },
    { test: /^H/i, days: 2, fr: 'Grand Montréal', en: 'Greater Montreal' },
    { test: /^J/i, days: 3, fr: 'Rive-Sud et Rive-Nord', en: 'South & North Shore' }
  ];

  function addBusinessDays(from, n) {
    var d = new Date(from.getTime());
    while (n > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) n--;   // the store is closed Sunday
    }
    return d;
  }

  function longDate(d) {
    return d.toLocaleDateString(lang === 'en' ? 'en-CA' : 'fr-CA',
      { weekday: 'long', day: 'numeric', month: 'long' });
  }

  window.Divino.delivery = function (postal) {
    var p = (postal || '').replace(/\s+/g, '');
    if (p.length < 3) return null;
    for (var i = 0; i < ZONES.length; i++) {
      if (ZONES[i].test.test(p)) {
        var z = ZONES[i];
        return {
          zone: lang === 'en' ? z.en : z.fr,
          days: z.days,
          date: longDate(addBusinessDays(new Date(), z.days))
        };
      }
    }
    return { outside: true };
  };
  window.Divino.freeOver = FREE_OVER;

  /* --------------------------------------------------------------- financing
     Illustrative only: the store offers financing but publishes no rate, so
     the demo divides by twelve and says so rather than inventing an APR. */
  window.Divino.monthly = function (price, months) {
    return Math.ceil(price / (months || 12));
  };

  /* ------------------------------------------------------------------- cart */
  var CART_KEY = 'divino:cart';
  function cartCount() {
    try { return (JSON.parse(localStorage.getItem(CART_KEY)) || []).length; }
    catch (e) { return 0; }
  }
  function paintCart() {
    var n = cartCount();
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }
  window.Divino.addToCart = function (item) {
    var c = [];
    try { c = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) {}
    c.push(item);
    localStorage.setItem(CART_KEY, JSON.stringify(c));
    paintCart();
    toast(window.Divino.t('Ajouté au panier', 'Added to bag'), item.name);
  };

  /* ------------------------------------------------------------------ toast */
  var toastEl;
  function toast(title, sub) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<strong>' + title + '</strong>' +
      (sub ? '<span>' + sub + '</span>' : '');
    toastEl.classList.add('is-on');
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  }
  window.Divino.toast = toast;

  /* ----------------------------------------------------------------- header
     Header retreats on the way down and comes back on the way up, so a long
     product page is not permanently wearing a hat. */
  function header() {
    var el = document.querySelector('[data-header]');
    if (!el) return;
    var last = 0;
    addEventListener('scroll', function () {
      var y = scrollY;
      el.classList.toggle('is-stuck', y > 24);
      el.classList.toggle('is-away', y > 320 && y > last + 4);
      if (Math.abs(y - last) > 4) last = y;
    }, { passive: true });

    var burger = document.querySelector('[data-burger]');
    var drawer = document.querySelector('[data-drawer]');
    if (burger && drawer) {
      burger.addEventListener('click', function () {
        var open = drawer.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open);
        document.body.style.overflow = open ? 'hidden' : '';
      });
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer || e.target.closest('a')) {
          drawer.classList.remove('is-open');
          burger.setAttribute('aria-expanded', 'false');
          document.body.style.overflow = '';
        }
      });
    }
  }

  /* ---------------------------------------------------------------- gallery
     Generic thumbnail strip: any .gallery whose thumbs are plain buttons with
     an <img> inside swaps the main image. Pages that need more than that (the
     Monroe page ties the gallery to its configuration switch) bind their own
     handler and are skipped here via data-gallery-custom. */
  function gallery() {
    document.querySelectorAll('.gallery:not([data-gallery-custom])').forEach(function (g) {
      var main = g.querySelector('.gallery__main img');
      var strip = g.querySelector('.gallery__thumbs');
      if (!main || !strip) return;

      // When the main slot is an ambient film, the <img> beneath it is only a
      // poster. Choosing a thumbnail means the visitor wants that still, so
      // the film steps aside rather than carrying on behind it.
      var film = g.querySelector('.gallery__main video');

      strip.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var img = b.querySelector('img');
        if (!img) return;

        if (film) { film.pause(); film.remove(); film = null; }
        main.removeAttribute('aria-hidden');
        main.src = img.currentSrc || img.src;
        main.alt = img.alt || main.alt;

        strip.querySelectorAll('button').forEach(function (x) {
          x.classList.toggle('is-on', x === b);
        });
      });
    });
  }

  /* ------------------------------------------------------------ ambient film
     Any <video data-autoplay> plays only while it is on screen and only if the
     visitor has not asked for reduced motion. Several silent loops decoding at
     once behind a long page is a real battery cost on a phone. */
  function films() {
    var vids = document.querySelectorAll('video[data-autoplay]');
    if (!vids.length) return;

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      vids.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
      return;
    }

    vids.forEach(function (v) {
      v.muted = true;                     // required before autoplay is allowed
      v.addEventListener('playing', function () { v.classList.add('is-playing'); });
    });

    if (!('IntersectionObserver' in window)) {
      vids.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var p = e.target.play();
          if (p && p.catch) p.catch(function () {});
        } else {
          e.target.pause();
        }
      });
    }, { threshold: 0.15 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* -----------------------------------------------------------------  reveal
     The hidden state is opt-in: `.js-reveal` is only invisible while
     <html> carries `reveal-armed`, and this function is what puts it there.
     So the visible page is the default, and script only ever takes visibility
     away when it has an observer ready to give it back.

     That matters because a transition-gated reveal is the classic way to ship
     a blank section: transitions do not run in background tabs or headless
     renderers, and IntersectionObserver never fires for content the renderer
     decides is off screen. Both cases now fail open, and a timer disarms the
     whole mechanism if anything else goes wrong. */
  function reveal() {
    var els = document.querySelectorAll('.js-reveal');
    if (!els.length) return;

    var root = document.documentElement;
    var disarm = function () { root.classList.remove('reveal-armed'); };

    if (!('IntersectionObserver' in window) ||
        location.search.indexOf('noreveal') > -1 ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;                       // never armed: everything stays visible
    }

    root.classList.add('reveal-armed');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        // Siblings in a grid come in one after another rather than as a block.
        var i = +(el.dataset.revealIndex || 0);
        setTimeout(function () { el.classList.add('is-in'); }, i * 70);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });

    // Failsafe: whatever has not been revealed within four seconds is shown
    // unconditionally. A visitor never sees an empty section because an
    // observer did not fire.
    setTimeout(disarm, 4000);
  }

  /* -------------------------------------------------------------- delivery UI
     One markup pattern, used on the home page, both product pages and the
     delivery page: a postal-code field that answers with a date. */
  function deliveryWidgets() {
    document.querySelectorAll('[data-delivery]').forEach(function (box) {
      var input = box.querySelector('input');
      var out = box.querySelector('[data-delivery-out]');
      if (!input || !out) return;

      function run() {
        var r = window.Divino.delivery(input.value);
        if (!r) { out.innerHTML = ''; out.className = 'delivery__out'; return; }
        if (r.outside) {
          out.className = 'delivery__out is-out';
          out.innerHTML = window.Divino.t(
            'Hors de notre zone de livraison — appelez-nous, on trouve une solution.',
            'Outside our delivery area — call us and we will sort something out.');
          return;
        }
        out.className = 'delivery__out is-ok';
        out.innerHTML = window.Divino.t(
          'Livraison à <strong>' + r.zone + '</strong> — chez vous <strong>' + r.date + '</strong>',
          'Delivery to <strong>' + r.zone + '</strong> — at your door <strong>' + r.date + '</strong>');
      }
      input.addEventListener('input', run);
      box.addEventListener('submit', function (e) { e.preventDefault(); run(); });
      document.addEventListener('langchange', run);
    });
  }

  /* ------------------------------------------------------------------- init */
  function init() {
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-btn')); });
    });
    // Stagger index for anything in a grid, set once so reveal() can read it.
    document.querySelectorAll('[data-stagger]').forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) {
        var r = c.classList.contains('js-reveal') ? c : c.querySelector('.js-reveal');
        if (r) r.dataset.revealIndex = Math.min(i, 6);
      });
    });
    applyLang(lang);
    header();
    gallery();
    films();
    reveal();
    paintCart();
    deliveryWidgets();
    document.documentElement.classList.add('is-ready');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
