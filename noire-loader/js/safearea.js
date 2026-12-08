/* Adaptive top offset for the header.
   1. Device reports a safe area (notch / Dynamic Island, content drawn under
      the status bar): header sits right below that inset.
   2. Touch phone reporting 0 (Android and most phone browsers): the phone has
      its OWN status bar and the page already starts below it, so only a small
      gap is needed. Header moves up.
   3. Non-touch (desktop / plain preview): keep the original 52px offset.
   Runs in <head> so the value is set before first paint. If this script fails,
   the CSS fallback in home.css (max(env(), 52px)) still applies. */
(function () {
  var root = document.documentElement;
  var DESKTOP_OFFSET = 52;  /* original offset, kept for non-touch screens */
  var PHONE_OFFSET = 8;     /* small gap on phones that own their status bar */
  var probe;

  function readInset() {
    try {
      if (!probe) {
        probe = document.createElement('div');
        probe.style.cssText =
          'position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;' +
          'pointer-events:none;padding-top:env(safe-area-inset-top,0px)';
        root.appendChild(probe);
      }
      var v = parseFloat(getComputedStyle(probe).paddingTop);
      return isNaN(v) ? 0 : v;
    } catch (e) { return 0; }
  }

  function isTouchPhone() {
    try {
      var coarse = window.matchMedia('(pointer: coarse)').matches ||
                   window.matchMedia('(hover: none)').matches;
      return coarse && (navigator.maxTouchPoints || 0) > 0 &&
             Math.min(screen.width, screen.height) <= 820;
    } catch (e) { return false; }
  }

  function apply() {
    var inset = readInset();
    var top = inset > 0 ? inset : (isTouchPhone() ? PHONE_OFFSET : DESKTOP_OFFSET);
    root.style.setProperty('--safe-top', top + 'px');
  }

  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', function () { setTimeout(apply, 120); });
  window.addEventListener('pageshow', apply);
})();
