/* ==========================================================================
   Opening title
   --------------------------------------------------------------------------
   The armchair draws itself, the wordmark rises, and the whole card lifts away
   to reveal the hero film underneath. About two and a half seconds.

   Three rules keep it from becoming the thing everyone hates:
     · once per session, not once per page view;
     · any click, key or scroll skips it immediately;
     · it is injected by script, so with JavaScript off there is no curtain to
       get stuck behind, and it never delays the page for a search crawler.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'divino:intro';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Replaying it on every navigation would be a punishment, not a brand.
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) { return; }
  if (reduced || !document.body) return;

  // The mark, at title size. pathLength="1" normalises every stroke so one
  // dash-offset animation draws them all at the same rate regardless of their
  // real geometry.
  var MARK =
    '<svg class="intro__mark" viewBox="0 0 240 210" aria-hidden="true">' +
      '<path class="intro__panel" d="M14 30 L96 16 L96 168 L14 182 Z"/>' +
      '<g class="intro__chair" fill="none" stroke="#fff" stroke-width="4.5" ' +
         'stroke-linecap="round" stroke-linejoin="round">' +
        '<rect pathLength="1" x="62" y="40" width="86" height="78" rx="16"/>' +
        '<rect pathLength="1" x="34" y="74" width="32" height="51" rx="14"/>' +
        '<rect pathLength="1" x="144" y="74" width="32" height="51" rx="14"/>' +
        '<rect pathLength="1" x="28" y="118" width="154" height="26" rx="9"/>' +
        '<path pathLength="1" d="M47 144 l-12 31"/>' +
        '<path pathLength="1" d="M163 144 l12 31"/>' +
      '</g>' +
    '</svg>';

  var el = document.createElement('div');
  el.style.color = 'var(--bone)';
  el.className = 'intro';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML =
    '<div class="intro__inner">' + MARK +
      '<div class="intro__word">' +
        '<span class="intro__line"><b>Meuble</b></span>' +
        '<span class="intro__line"><b>Divino</b></span>' +
      '</div>' +
      '<span class="intro__rule"></span>' +
      '<span class="intro__tag">Montréal</span>' +
    '</div>';

  document.body.appendChild(el);
  document.documentElement.classList.add('is-intro');

  var done = false;
  function finish() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    el.classList.add('is-out');
    document.documentElement.classList.remove('is-intro');
    setTimeout(function () { el.remove(); }, 1100);
    off();
  }

  function onKey(e) { if (e.key) finish(); }
  function off() {
    removeEventListener('keydown', onKey);
    removeEventListener('wheel', finish);
    removeEventListener('touchstart', finish);
    el.removeEventListener('click', finish);
  }

  addEventListener('keydown', onKey);
  addEventListener('wheel', finish, { passive: true });
  addEventListener('touchstart', finish, { passive: true });
  el.addEventListener('click', finish);

  // The timeline in site.css runs 2.45s; lift on its heels.
  setTimeout(finish, 2450);
})();
