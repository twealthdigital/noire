/* Adaptive top safe area.
   - Device reports a safe area (notch / Dynamic Island / status bar):
     the header sits right below it, so it moves UP to the real inset.
   - Device reports none (desktop, simulators, most in-browser views):
     the header keeps its original 52px offset, exactly as before.
   Runs in <head> so the value is set before first paint. If this script
   ever fails, the CSS fallback in home.css (max(env(), 52px)) still applies. */
(function () {
  var root = document.documentElement;
  var FALLBACK = 52;   /* original offset used when no safe area is reported */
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

  function apply() {
    var inset = readInset();
    root.style.setProperty('--safe-top', (inset > 0 ? inset : FALLBACK) + 'px');
  }

  apply();
  window.addEventListener('resize', apply);
  window.addEventListener('orientationchange', function () { setTimeout(apply, 120); });
  window.addEventListener('pageshow', apply);
})();
