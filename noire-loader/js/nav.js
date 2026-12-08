/* floating nav: home / shop / moments / profile, plus "Shop Now" -> Featured Products */
(function () {
  'use strict';
  var nav = document.getElementById('navbar');
  var home = document.getElementById('home');
  if (!nav || !home) { return; }

  var input   = home.querySelector('.search__input');
  var moments = home.querySelector('.moments');
  var shop    = document.getElementById('shop');
  var tabs    = Array.prototype.slice.call(nav.querySelectorAll('.navtab'));
  var calm    = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = 0, lock = 0, anim = 0;

  function setActive(name) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-tab') === name;
      t.classList.toggle('is-active', on);
      if (on) { t.setAttribute('aria-current', 'page'); } else { t.removeAttribute('aria-current'); }
    });
  }

  /* gentle eased scroll; a touch or wheel hands control straight back */
  function scrollTo(y, done) {
    window.cancelAnimationFrame(anim);
    var from = home.scrollTop, max = home.scrollHeight - home.clientHeight;
    y = Math.max(0, Math.min(max, y));
    var dist = y - from;
    if (calm || Math.abs(dist) < 2) { home.scrollTop = y; if (done) { done(); } return; }
    var dur = Math.min(950, 450 + Math.abs(dist) * .25), t0 = performance.now();
    function stop() { window.cancelAnimationFrame(anim); }
    home.addEventListener('touchstart', stop, { once: true, passive: true });
    home.addEventListener('wheel', stop, { once: true, passive: true });
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;      /* ease in-out */
      home.scrollTop = from + dist * e;
      if (p < 1) { anim = window.requestAnimationFrame(step); } else if (done) { done(); }
    })(t0);
  }

  /* once the page has landed on Moments, the first moment opens by itself */
  function openFirst() {
    var first = moments && moments.querySelector('.moment');
    if (first) { window.setTimeout(function () { first.click(); }, 150); }
  }

  var TOP = 118;                      /* leaves room for the header that slides in */
  function goto(name) {
    lock = Date.now() + 1100;         /* tab stays put while the page glides */
    setActive(name);
    if (name === 'home') { scrollTo(0); return; }
    if (name === 'moments') {
      if (moments) { scrollTo(home.scrollTop + moments.getBoundingClientRect().top - TOP, openFirst); }
      return;
    }
    if (shop) { scrollTo(home.scrollTop + shop.getBoundingClientRect().top - TOP); }
  }

  nav.addEventListener('click', function (e) {
    var tab = e.target.closest('.navtab');
    if (!tab) { return; }
    var name = tab.getAttribute('data-tab');
    if (name === 'profile') { setActive('profile'); return; }                 /* no profile page yet */
    goto(name);
  });

  /* hero "Shop Now" buttons lead to Featured Products */
  home.addEventListener('click', function (e) {
    if (e.target.closest('.slide__btn')) { goto('shop'); }
  });

  /* the active tab follows where you are on the page */
  function spy() {
    raf = 0;
    if (Date.now() < lock) { return; }
    var h = window.innerHeight, name = 'home';
    if (moments && moments.getBoundingClientRect().top < h * .6) { name = 'moments'; }
    else if (shop && shop.getBoundingClientRect().top < h * .5) { name = 'shop'; }
    var cur = nav.querySelector('.navtab.is-active');
    if (!cur || cur.getAttribute('data-tab') !== name) {
      if (cur && cur.getAttribute('data-tab') === 'profile') { return; }
      setActive(name);
    }
  }
  /* spy() and bar() both run from ONE animation frame per scroll burst (below) */

  /* pill on the hero, full bar once the hero has scrolled away (small gap so it doesn't flicker) */
  var hero = home.querySelector('.hero');
  function bar() {
    if (!hero) { return; }
    var b = hero.getBoundingClientRect().bottom;
    var full = nav.classList.contains('is-full');
    if (!full && b < 160) { nav.classList.add('is-full'); }
    else if (full && b > 200) { nav.classList.remove('is-full'); }
  }
  function onScroll() {
    if (raf) { return; }
    raf = window.requestAnimationFrame(function () { spy(); bar(); });
  }
  home.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', bar);
  bar();

  /* step aside while the search field has the keyboard */
  home.addEventListener('focusin', function (e) { if (e.target === input) { nav.classList.add('is-typing'); } });
  home.addEventListener('focusout', function (e) { if (e.target === input) { nav.classList.remove('is-typing'); } });
})();
