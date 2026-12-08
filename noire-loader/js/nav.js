/* floating nav: home / shop / categories / profile, plus "Shop Now" -> Featured Products */
(function () {
  'use strict';
  var nav = document.getElementById('navbar');
  var home = document.getElementById('home');
  if (!nav || !home) { return; }

  var input   = home.querySelector('.search__input');
  var catHead = home.querySelector('.sec-head--cats');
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
  function scrollTo(y) {
    window.cancelAnimationFrame(anim);
    var from = home.scrollTop, max = home.scrollHeight - home.clientHeight;
    y = Math.max(0, Math.min(max, y));
    var dist = y - from;
    if (calm || Math.abs(dist) < 2) { home.scrollTop = y; return; }
    var dur = Math.min(950, 450 + Math.abs(dist) * .25), t0 = performance.now();
    function stop() { window.cancelAnimationFrame(anim); }
    home.addEventListener('touchstart', stop, { once: true, passive: true });
    home.addEventListener('wheel', stop, { once: true, passive: true });
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;      /* ease in-out */
      home.scrollTop = from + dist * e;
      if (p < 1) { anim = window.requestAnimationFrame(step); }
    })(t0);
  }

  var TOP = 118;                      /* leaves room for the header that slides in */
  function goto(name) {
    lock = Date.now() + 1100;         /* tab stays put while the page glides */
    setActive(name);
    if (name === 'home') { scrollTo(0); return; }
    var el = name === 'shop' ? shop : catHead;
    if (el) { scrollTo(home.scrollTop + el.getBoundingClientRect().top - TOP); }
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
    if (shop && shop.getBoundingClientRect().top < h * .5) { name = 'shop'; }
    else if (catHead && catHead.getBoundingClientRect().top < h * .45) { name = 'categories'; }
    var cur = nav.querySelector('.navtab.is-active');
    if (!cur || cur.getAttribute('data-tab') !== name) {
      if (cur && cur.getAttribute('data-tab') === 'profile') { return; }
      setActive(name);
    }
  }
  home.addEventListener('scroll', function () { if (!raf) { raf = window.requestAnimationFrame(spy); } }, { passive: true });

  /* pill on the hero, full bar once the hero has scrolled away (small gap so it doesn't flicker) */
  var hero = home.querySelector('.hero');
  function bar() {
    if (!hero) { return; }
    var b = hero.getBoundingClientRect().bottom;
    var full = nav.classList.contains('is-full');
    if (!full && b < 160) { nav.classList.add('is-full'); }
    else if (full && b > 200) { nav.classList.remove('is-full'); }
  }
  home.addEventListener('scroll', bar, { passive: true });
  window.addEventListener('resize', bar);
  bar();

  /* step aside while the search field has the keyboard */
  home.addEventListener('focusin', function (e) { if (e.target === input) { nav.classList.add('is-typing'); } });
  home.addEventListener('focusout', function (e) { if (e.target === input) { nav.classList.remove('is-typing'); } });
})();
