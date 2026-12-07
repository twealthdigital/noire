/* ==========================================================
   NOIRÉ — onboarding controller
   Starts as the loading screen begins to fade, once the photo
   is decoded, so the drop never stutters.
   ========================================================== */
(function () {
  'use strict';

  var onb = document.getElementById('onboarding');
  if (!onb) { return; }

  var img     = onb.querySelector('.onb__img');
  var button  = document.getElementById('getStarted');
  var started = false;

  function ready() {
    if (img && img.decode) {
      return img.decode().catch(function () {});
    }
    return Promise.resolve();
  }

  function start() {
    if (started) { return; }
    started = true;
    ready().then(function () {
      window.setTimeout(function () {
        onb.classList.add('is-in');
      }, 200);
    });
  }

  if (document.getElementById('loader')) {
    document.addEventListener('noire:leaving', start, { once: true });
    window.setTimeout(start, 12000);   // safety net
  } else {
    start();
  }

  /* slide to unlock */
  var slider = document.getElementById('slider');
  if (button && slider) {
    var from = null, x = 0, done = false;
    var max = function () { return slider.clientWidth - button.offsetWidth - 12; };
    var move = function (v) { x = v; button.style.transform = 'translateX(' + v + 'px)'; };
    var unlock = function () {
      if (done) { return; }
      done = true;
      move(max());                       /* knob rests right, padlock opens on the left */
      slider.classList.add('is-done');
      window.setTimeout(function () {
        document.dispatchEvent(new CustomEvent('noire:get-started'));
      }, 950);
    };
    var release = function (e) {
      if (from === null) { return; }
      from = null;
      slider.classList.remove('is-drag');
      if (e.type === 'pointerup' && x > max() * .8) { unlock(); } else { move(0); }
    };
    button.addEventListener('pointerdown', function (e) {
      if (done) { return; }
      from = e.clientX - x;
      button.setPointerCapture(e.pointerId);
      slider.classList.add('is-drag');
    });
    button.addEventListener('pointermove', function (e) {
      if (from !== null) { move(Math.max(0, Math.min(max(), e.clientX - from))); }
    });
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('click', function (e) { if (e.detail === 0) { unlock(); } });   /* keyboard */
  }
})();
