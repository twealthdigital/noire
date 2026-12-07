/* ==========================================================
   NOIRÉ — home page + story controller
   ========================================================== */
(function () {
  'use strict';

  var onb   = document.getElementById('onboarding');
  var home  = document.getElementById('home');
  var story = document.getElementById('story');
  if (!home) { return; }

  var meta     = document.querySelector('meta[name="theme-color"]');
  var STORY_MS = 6000;
  var entered  = false;

  /* ---------- Onboarding -> Home ---------- */

  function goHome() {
    if (entered) { return; }
    entered = true;

    if (onb) { onb.classList.add('is-leaving'); }
    home.removeAttribute('aria-hidden');
    home.classList.add('is-in');
    if (meta) { meta.setAttribute('content', '#f3e3da'); }   // status bar matches home

    window.setTimeout(function () {
      if (onb) { onb.hidden = true; onb.style.display = 'none'; }
      document.dispatchEvent(new CustomEvent('noire:home-ready'));
    }, 1100);
  }

  document.addEventListener('noire:get-started', goHome);

  /* ---------- Banner carousel ---------- */

  (function () {
    var track  = document.getElementById('heroTrack');
    if (!track) { return; }
    var slides = Array.prototype.slice.call(track.querySelectorAll('.slide'));
    var dots   = Array.prototype.slice.call(document.querySelectorAll('#heroDots .dot'));
    var cur = 0, swiped = false;

    function go(n) {
      n = Math.max(0, Math.min(slides.length - 1, n));
      cur = n;
      slides.forEach(function (s, i) {
        var on = i === n;
        s.classList.toggle('is-active', on);
        if (on) { s.removeAttribute('role'); s.removeAttribute('tabindex'); }
        else    { s.setAttribute('role', 'button'); s.setAttribute('tabindex', '0'); }
      });
      /* widths: 90 / 10, then 10 / 90 */
      var W = n === 0 ? [9, 1] : [1, 9];
      var seen = false;
      slides.forEach(function (s, i) {
        s.classList.remove('w0', 'w1', 'w9');
        s.classList.add('w' + W[i]);
        s.classList.toggle('has-gap', W[i] > 0 && seen);
        if (W[i] > 0) { seen = true; }
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === n);
        d.setAttribute('aria-selected', i === n ? 'true' : 'false');
      });
    }

    slides.forEach(function (s, i) {
      s.addEventListener('click', function (e) {
        if (i !== cur) { e.preventDefault(); go(i); }
      });
      s.addEventListener('keydown', function (e) {
        if (i !== cur && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(i); }
      });
    });

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); });
    });

    /* swipe left / right */
    var sx = null, sy = 0;
    track.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; swiped = false; });
    track.addEventListener('pointerup', function (e) {
      if (sx === null) { return; }
      var dx = e.clientX - sx, dy = e.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        swiped = true;
        go(cur + (dx < 0 ? 1 : -1));
      }
    });
    track.addEventListener('pointercancel', function () { sx = null; });
    track.addEventListener('click', function (e) {          /* a swipe is not a tap */
      if (swiped) { e.stopPropagation(); e.preventDefault(); swiped = false; }
    }, true);

    go(0);
  })();

  /* ---------- Categories: auto moving valley carousel ---------- */

  (function () {
    var box   = document.getElementById('cats');
    var track = document.getElementById('catsTrack');
    if (!box || !track) { return; }

    var items = Array.prototype.slice.call(track.children);
    var n = items.length, cur = 0, step = 80, timer = null;
    var AUTO_MS = 2300;

    function measure() {
      step = Math.max(62, Math.min(86, box.clientWidth / 4.6));
    }

    function place() {
      items.forEach(function (el, i) {
        var d  = i - cur;
        d = (((d + n / 2) % n) + n) % n - n / 2;       /* shortest way round */
        var g  = Math.exp(-d * d / 2.2);               /* 1 in the centre, falls off smoothly */
        var ad = Math.abs(d);
        var o  = ad > 2.5 ? 0 : .42 + .58 * Math.exp(-d * d / 3.2);

        el.style.transform = 'translate3d(' + (d * step).toFixed(1) + 'px,' + (24 * g).toFixed(1) + 'px,0) scale(' + (.78 + .57 * g).toFixed(3) + ')';
        el.style.opacity = o.toFixed(2);
        el.style.zIndex = String(10 - Math.round(ad));
        el.style.pointerEvents = o === 0 ? 'none' : '';
        el.classList.toggle('is-active', i === cur);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        if (document.hidden) { return; }
        cur = (cur + 1) % n;
        place();
      }, AUTO_MS);
    }

    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }

    items.forEach(function (el, i) {
      el.addEventListener('click', function () {
        if (i === cur) { return; }
        cur = i;
        place();
        start();
      });
    });

    window.addEventListener('resize', function () { measure(); place(); });

    measure();
    place();
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { box.classList.add('is-ready'); });
    });
    start();

    /* hearts */
    Array.prototype.forEach.call(document.querySelectorAll('.pcard__fav'), function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
  })();

  /* ---------- Story ---------- */

  if (!story) { return; }

  var openBtn  = document.getElementById('openStory');
  var closeBtn = document.getElementById('closeStory');
  var bar      = story.querySelector('.story__bar i');
  var startY   = null, dy = 0, closing = false;

  function openStory() {
    closing = false;
    story.style.transform = '';
    story.style.opacity = '';
    story.style.setProperty('--story-ms', STORY_MS + 'ms');
    story.removeAttribute('aria-hidden');

    /* restart the progress bar */
    story.classList.remove('is-open', 'is-paused');
    void story.offsetWidth;
    story.classList.add('is-open');
    if (meta) { meta.setAttribute('content', '#000000'); }
  }

  function closeStory() {
    if (closing) { return; }
    closing = true;
    story.classList.remove('is-open', 'is-paused', 'is-dragging');
    story.style.transform = '';
    story.style.opacity = '';
    story.setAttribute('aria-hidden', 'true');
    if (meta) { meta.setAttribute('content', '#f3e3da'); }
  }

  if (openBtn)  { openBtn.addEventListener('click', openStory); }
  if (closeBtn) { closeBtn.addEventListener('click', closeStory); }
  if (bar)      { bar.addEventListener('animationend', closeStory); }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && story.classList.contains('is-open')) { closeStory(); }
  });

  /* hold to pause, drag down to dismiss */
  story.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.story__close')) { return; }
    startY = e.clientY;
    dy = 0;
    story.classList.add('is-paused');
  });

  story.addEventListener('pointermove', function (e) {
    if (startY === null) { return; }
    dy = Math.max(0, e.clientY - startY);
    if (dy > 6) {
      story.classList.add('is-dragging');
      var p = Math.min(dy / 420, 1);
      story.style.transform = 'translate3d(0,' + dy + 'px,0) scale(' + (1 - p * .08) + ')';
      story.style.opacity = String(1 - p * .5);
    }
  });

  function release() {
    if (startY === null) { return; }
    startY = null;
    story.classList.remove('is-dragging');
    if (dy > 110) {
      closeStory();
    } else {
      story.style.transform = '';
      story.style.opacity = '';
      story.classList.remove('is-paused');
    }
    dy = 0;
  }

  story.addEventListener('pointerup', release);
  story.addEventListener('pointercancel', release);
})();
