/* ==========================================================
   NOIRÉ — loading screen controller
   - sizes the drop distance so pieces always start just
     above the top edge, on any screen
   - waits for the animation AND the page to finish loading
   - slides the logo out left while the screen fades, then fires `noire:loaded`
   ========================================================== */
(function () {
  'use strict';

  var HOLD_AFTER_LID = 550;      // ms to admire the finished logo
  var MIN_REDUCED    = 1400;     // ms for reduced-motion users
  var FADE_MS        = 1050;      // matches the CSS transition

  var root   = document.documentElement;
  var loader = document.getElementById('loader');
  if (!loader) { return; }

  var logo    = loader.querySelector('.logo');
  var handles = loader.querySelector('.handles');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Distance (in SVG units) needed to start fully above the screen */
  function setDrop() {
    var vb    = logo.viewBox.baseVal;
    var rect  = logo.getBoundingClientRect();
    var scale = rect.width / vb.width;
    if (!scale) { return; }
    var drop = Math.ceil(rect.top / scale + vb.height + 120);
    logo.style.setProperty('--drop', drop);
  }
  setDrop();

  var animationDone = false;
  var pageReady     = document.readyState === 'complete';
  var finished      = false;

  function leave() {
    if (finished) { return; }
    finished = true;
    document.dispatchEvent(new CustomEvent('noire:leaving'));
    loader.classList.add('is-leaving');
    root.classList.remove('is-loading');

    window.setTimeout(function () {
      if (loader.parentNode) { loader.parentNode.removeChild(loader); }
      document.dispatchEvent(new CustomEvent('noire:loaded'));
    }, FADE_MS);
  }

  function check() {
    if (animationDone && pageReady) { leave(); }
  }

  if (!pageReady) {
    window.addEventListener('load', function () { pageReady = true; check(); }, { once: true });
  }

  if (reduced || !handles) {
    window.setTimeout(function () { animationDone = true; check(); }, MIN_REDUCED);
  } else {
    handles.addEventListener('animationend', function () {
      window.setTimeout(function () { animationDone = true; check(); }, HOLD_AFTER_LID);
    }, { once: true });
  }

  /* Safety net: never trap the visitor behind the loader */
  window.setTimeout(function () { animationDone = true; pageReady = true; check(); }, 9000);
})();
