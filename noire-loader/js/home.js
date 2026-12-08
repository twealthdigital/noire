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
    /* tap hint shown only while a banner is collapsed */
    slides.forEach(function (slide) {
      var ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.setAttribute('aria-hidden', 'true');
      slide.appendChild(ripple);

      var wasClosed = false;
      slide.addEventListener('pointerdown', function () { wasClosed = !slide.classList.contains('is-active'); }, true);
      slide.addEventListener('click', function (e) {
        if (!wasClosed) { return; }
        wasClosed = false;
        var r = slide.getBoundingClientRect(), dot = document.createElement('span');
        dot.className = 'tap-burst';
        dot.style.left = (e.clientX - r.left) + 'px';
        dot.style.top = (e.clientY - r.top) + 'px';
        slide.appendChild(dot);
        window.setTimeout(function () { dot.remove(); }, 750);
      }, true);
    });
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

  /* ---------- Categories: auto moving valley carousel (3 in view) ---------- */

  (function () {
    var box   = document.getElementById('cats');
    var track = document.getElementById('catsTrack');
    if (!box || !track) { return; }

    /* 4 real categories + a hidden second lap, so the loop never pops in view */
    var real = Array.prototype.slice.call(track.children);
    real.forEach(function (el) {
      var copy = el.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      var cb = copy.querySelector('button');
      if (cb) { cb.setAttribute('tabindex', '-1'); }
      track.appendChild(copy);
    });

    var items = Array.prototype.slice.call(track.children);
    var n = items.length, cur = 0, step = 168, fit = 1, timer = null;
    var AUTO_MS = 2300;

    function measure() {
      step = Math.min(190, box.clientWidth * .415);
      fit  = Math.min(1, box.clientWidth / 390);          /* shrink on narrow phones */
    }

    function place() {
      items.forEach(function (el, i) {
        var d = i - cur;
        d = (((d + n / 2) % n) + n) % n - n / 2;           /* shortest way round */
        var ad = Math.abs(d);
        var g  = Math.exp(-d * d / .25);                    /* 1 in the centre, drops fast */
        var o  = ad > 1.5 ? 0 : 1;                         /* solid, so columns match the panel */
        var y  = 26 * (1 - g);
        var s  = (.48 + .52 * g) * fit;                    /* centre is about twice the sides */

        el.style.transform = 'translate3d(' + (d * step).toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s.toFixed(3) + ')';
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

    /* product filters + sliding pages of 4 */
    var chips = document.querySelectorAll('#chips .chip');
    var grid  = document.getElementById('pgrid');
    var pager = document.getElementById('pager');
    var all   = Array.prototype.slice.call(grid.querySelectorAll('.pcard'));
    var strip = document.createElement('div');
    var page = 0, count = 1, sx = null, sy = 0;
    strip.className = 'ptrack';

    function btn(text, label, to, off, current) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.setAttribute('aria-label', label);
      b.disabled = off;
      if (current) { b.setAttribute('aria-current', 'page'); }
      b.addEventListener('click', function () { show(to); });
      pager.appendChild(b);
    }

    function show(p) {
      page = Math.max(0, Math.min(count - 1, p));
      strip.style.transform = 'translate3d(' + (-100 * page) + '%,0,0)';
      Array.prototype.forEach.call(strip.children, function (el, i) { el.inert = i !== page; });
      pager.textContent = '';
      pager.hidden = count < 2;
      btn('‹', 'Previous page', page - 1, page === 0);
      for (var i = 0; i < count; i++) { btn(String(i + 1), 'Page ' + (i + 1), i, false, i === page); }
      btn('›', 'Next page', page + 1, page === count - 1);
    }

    function build(f) {
      var list = all.filter(function (card) {
        return f === 'all' || card.getAttribute('data-tags').split(' ').indexOf(f) >= 0;
      });
      strip.textContent = '';
      count = Math.max(1, Math.ceil(list.length / 4));
      for (var i = 0; i < count; i++) {
        var el = document.createElement('div');
        el.className = 'ppage';
        list.slice(i * 4, i * 4 + 4).forEach(function (card) { el.appendChild(card); });
        strip.appendChild(el);
      }
      show(0);
    }

    /* filter change: leaving cards fade, staying cards glide, new ones rise in */
    var turn = 0;
    var ease = 'cubic-bezier(.4, 0, .2, 1)';
    function matches(card, f) {
      return f === 'all' || card.getAttribute('data-tags').split(' ').indexOf(f) >= 0;
    }
    function rearrange(f) {
      var mine = ++turn;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !strip.animate) { build(f); return; }

      var onScreen = strip.children[page] ? Array.prototype.slice.call(strip.children[page].children) : [];
      var staying = all.filter(function (c) { return matches(c, f); }).slice(0, 4);
      var fades = onScreen.filter(function (c) { return staying.indexOf(c) < 0; }).map(function (c) {
        return c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.92)' }],
          { duration: 280, easing: 'ease', fill: 'forwards' });
      });

      window.setTimeout(function () {
        if (mine !== turn) { return; }                    /* a newer tap took over */
        var before = onScreen.map(function (c) { return c.getBoundingClientRect(); });
        all.forEach(function (c) { c.getAnimations().forEach(function (a) { a.cancel(); }); });
        strip.style.transition = 'none';
        build(f);
        var now = Array.prototype.slice.call(strip.children[0].children);
        var after = now.map(function (c) { return c.getBoundingClientRect(); });
        now.forEach(function (c, i) {
          var j = onScreen.indexOf(c);
          if (j >= 0 && staying.indexOf(c) >= 0) {
            c.animate([{ transform: 'translate(' + (before[j].left - after[i].left) + 'px,' + (before[j].top - after[i].top) + 'px)' }, { transform: 'none' }],
              { duration: 700, easing: ease });
          } else {
            c.animate([{ opacity: 0, transform: 'translateY(18px) scale(.94)' }, { opacity: 1, transform: 'none' }],
              { duration: 550, delay: 150 + i * 70, easing: ease, fill: 'backwards' });
          }
        });
        void strip.offsetWidth;
        strip.style.transition = '';
      }, fades.length ? 280 : 0);
    }

    grid.textContent = '';
    grid.appendChild(strip);
    build('all');

    /* swipe left / right */
    grid.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; });
    grid.addEventListener('pointerup', function (e) {
      if (sx === null) { return; }
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - sy)) { show(page + (dx < 0 ? 1 : -1)); }
      sx = null;
    });

    Array.prototype.forEach.call(chips, function (chip) {
      chip.addEventListener('click', function () {
        Array.prototype.forEach.call(chips, function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        rearrange(chip.getAttribute('data-f'));
      });
    });

    /* hearts */
    Array.prototype.forEach.call(document.querySelectorAll('.pcard__fav'), function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
  })();

  /* ---------- Safe area fade: follows the background under it ---------- */

  (function () {
    var fade = document.getElementById('safeFade');
    var shop = document.getElementById('shop');
    if (!fade || !shop) { return; }

    var CREAM = [243, 227, 218];
    var STOPS = [[0, [122, 10, 46]], [.28, [125, 18, 53]], [.55, [164, 83, 106]], [.78, [214, 176, 184]], [1, [243, 227, 218]]];
    var ticking = false, lastRgb = '';

    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function mix(a, b, t) {
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    }
    function wineAt(f) {
      var i = 1;
      while (i < STOPS.length - 1 && f > STOPS[i][0]) { i++; }
      var p = STOPS[i - 1], q = STOPS[i];
      return mix(p[1], q[1], (f - p[0]) / (q[0] - p[0]));
    }

    function update() {
      ticking = false;
      var h       = fade.offsetHeight || 68;
      var top     = shop.getBoundingClientRect().top;        /* shop top, from the screen top */
      var w       = clamp((h - top) / h, 0, 1);              /* 0 cream ... 1 fully on the wine */
      var f       = clamp((h * .5 - top) / shop.offsetHeight, 0, 1);
      var c       = mix(CREAM, wineAt(f), w);
      var rgb     = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]);
      if (rgb === lastRgb) { return; }                       /* nothing changed: no style recalculation */
      lastRgb = rgb;
      fade.style.setProperty('--fc',  'rgb(' + rgb + ')');
      fade.style.setProperty('--fc0', 'rgba(' + rgb + ',0)');
    }

    function onScroll() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }

    home.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    document.addEventListener('noire:get-started', function () { fade.classList.add('is-on'); });
    update();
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
