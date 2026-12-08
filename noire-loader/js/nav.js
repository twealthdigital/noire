/* bottom navigation: home / search / cart / profile */
(function () {
  'use strict';
  var nav = document.getElementById('navbar');
  var home = document.getElementById('home');
  if (!nav || !home) { return; }

  var input = home.querySelector('.search__input');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toTop() { home.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }

  nav.addEventListener('click', function (e) {
    var tab = e.target.closest('.navtab');
    if (!tab) { return; }
    var which = tab.getAttribute('data-tab');
    if (which === 'home') { toTop(); }
    if (which === 'search') {
      toTop();
      if (input) { window.setTimeout(function () { input.focus({ preventScroll: true }); }, calm ? 0 : 380); }
    }
    if (which === 'cart') {
      var cart = home.querySelector('.home__header .cartbtn');
      if (cart) { cart.click(); }
    }
    /* profile: no page yet */
  });

  /* step aside while the search field has the keyboard */
  home.addEventListener('focusin', function (e) { if (e.target === input) { nav.classList.add('is-typing'); } });
  home.addEventListener('focusout', function (e) { if (e.target === input) { nav.classList.remove('is-typing'); } });
})();
