/* ==========================================================================
   Chrome behaviour — top line, overlay menu
   ========================================================================== */
(function () {
  'use strict';

  /* --------------------------------------------------------- top line ----
     Transparent over the hero film, solid once past it. Measured against the
     first section's height rather than a magic number so it still works on
     the pages whose hero is short. */
  var bar = document.querySelector('[data-topline]');
  if (bar) {
    // Only the page with a film behind the bar gets the light-on-photograph
    // treatment. Everywhere else the bar sits on white from the first pixel,
    // and inheriting `is-over` there paints white type on a white page.
    var film = document.querySelector('main > section.film');
    var trigger = function () {
      return film ? Math.max(film.offsetHeight - 90, 60) : 24;
    };
    var state = null;
    var onScroll = function () {
      var past = scrollY > trigger();
      if (past === state) return;
      state = past;
      bar.classList.toggle('is-solid', past);
      bar.classList.toggle('is-over', !!film && !past);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    onScroll();
  }

  /* ----------------------------------------------------- overlay menu ---- */
  var menu = document.querySelector('[data-menu]');
  if (!menu) return;

  var openBtn = document.querySelector('[data-menu-open]');
  var closeBtn = menu.querySelector('[data-menu-close]');
  var view = menu.querySelector('[data-menu-img]');
  var links = [].slice.call(menu.querySelectorAll('.sitemenu__nav a'));
  var lastFocus = null;

  // Mark the row for the page you are already on.
  var here = location.pathname.split('/').pop() || 'index.html';
  links.forEach(function (a) {
    if (a.getAttribute('href').split('#')[0] === here) a.classList.add('is-active');
  });

  // Preload the preview images so the first hover is not a blank panel.
  links.forEach(function (a) {
    var src = a.getAttribute('data-img');
    if (src) { var i = new Image(); i.src = src; }
  });

  function preview(src) {
    if (!view || !src || view.getAttribute('src') === src) return;
    view.classList.add('is-swapping');
    var next = new Image();
    next.onload = function () {
      view.src = src;
      view.classList.remove('is-swapping');
    };
    next.src = src;
  }
  links.forEach(function (a) {
    var src = a.getAttribute('data-img');
    if (!src) return;
    a.addEventListener('mouseenter', function () { preview(src); });
    a.addEventListener('focus', function () { preview(src); });
  });

  function open() {
    lastFocus = document.activeElement;
    menu.hidden = false;
    // One frame between unhiding and animating, or the transition is skipped.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { menu.classList.add('is-open'); });
    });
    document.documentElement.style.overflow = 'hidden';
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');
    (links[0] || closeBtn || menu).focus({ preventScroll: true });
    addEventListener('keydown', onKey);
  }

  function close() {
    menu.classList.remove('is-open');
    document.documentElement.style.overflow = '';
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    removeEventListener('keydown', onKey);
    var end = function () { menu.hidden = true; };
    // Wait out the panel transition, but never hang if it never fires.
    var t = setTimeout(end, 700);
    menu.addEventListener('transitionend', function once(e) {
      if (e.target !== menu.querySelector('.sitemenu__panel')) return;
      clearTimeout(t); end(); menu.removeEventListener('transitionend', once);
    });
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  /* Focus stays inside the overlay while it is open: it covers the viewport,
     so tabbing to the page behind it would land on things nobody can see. */
  function onKey(e) {
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    var f = menu.querySelectorAll('a[href], button:not([disabled])');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  if (openBtn) openBtn.addEventListener('click', open);
  if (closeBtn) closeBtn.addEventListener('click', close);
  menu.addEventListener('click', function (e) {
    if (e.target === menu || e.target.closest('.sitemenu__view')) close();
  });
})();
