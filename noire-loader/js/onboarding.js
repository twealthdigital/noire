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

  if (button) {
    button.addEventListener('click', function () {
      document.dispatchEvent(new CustomEvent('noire:get-started'));
    });
  }
})();
