/* "The Experience": the big headline keeps changing and the bag above it swaps with it */
(function () {
  'use strict';
  var root = document.getElementById('experience');
  if (!root) { return; }

  var items = Array.prototype.slice.call(root.querySelectorAll('.exp__item'));
  var pics  = Array.prototype.slice.call(root.querySelectorAll('.exp__pic'));
  var dots  = Array.prototype.slice.call(root.querySelectorAll('.exp__dot'));
  var calm  = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MS    = 5600;
  var cur   = 0, timer = 0, visible = false, held = false;

  root.style.setProperty('--exp-ms', MS + 'ms');

  /* split each headline into words so they can rise one after another */
  items.forEach(function (it) {
    var h = it.querySelector('.exp__title');
    if (!h) { return; }
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) { return; }
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span');
            s.className = 'exp__w';
            s.style.setProperty('--w', n++);
            s.textContent = part;
            frag.appendChild(s);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.nodeName !== 'BR') {
          walk(c);
        }
      });
    })(h);
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  });

  function show(i) {
    var prev = cur;
    cur = (i + items.length) % items.length;
    items.forEach(function (it, k) {
      if (k === cur) { it.classList.remove('is-out'); it.classList.add('is-on'); it.setAttribute('aria-hidden', 'false'); }
      else {
        if (k === prev && prev !== cur) { it.classList.add('is-out'); window.setTimeout(function () { it.classList.remove('is-out'); }, 560); }
        it.classList.remove('is-on'); it.setAttribute('aria-hidden', 'true');
      }
    });
    pics.forEach(function (p, k) { p.classList.toggle('is-on', k === cur); });   /* bag swaps with the words */
    dots.forEach(function (d, k) {
      d.classList.remove('is-on', 'is-done');
      d.setAttribute('aria-current', k === cur ? 'true' : 'false');
      if (k < cur) { d.classList.add('is-done'); }
    });
    void root.offsetWidth;                         /* restart the little progress bar */
    dots[cur] && dots[cur].classList.add('is-on');
  }

  function stop()  { window.clearTimeout(timer); timer = 0; }
  function queue() {
    stop();
    if (calm || !visible || held) { return; }
    timer = window.setTimeout(function () { show(cur + 1); queue(); }, MS);
  }
  function restart() { show(cur); queue(); }

  dots.forEach(function (d, k) {
    d.addEventListener('click', function () { show(k); queue(); });
  });

  /* press and hold to read; also pause when the tab is hidden */
  var lady = root.querySelector('.exp__copy');
  function hold(v) { held = v; root.classList.toggle('is-paused', v); if (v) { stop(); } else { queue(); } }
  if (lady) {
    lady.addEventListener('pointerdown', function () { hold(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { lady.addEventListener(ev, function () { if (held) { hold(false); } }); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) { stop(); } else { queue(); } });

  /* only run while the section is on screen */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible = e.isIntersecting;
        if (visible) { root.classList.add('is-seen'); root.classList.remove('is-paused'); show(cur); queue(); }
        else { stop(); root.classList.add('is-paused'); }
      });
    }, { threshold: .25 }).observe(root);
  } else {
    visible = true; root.classList.add('is-seen'); show(0); queue();
  }

  show(0);
})();

/* closing sign-off: the button simply opens the Shop tab */
(function () {
  'use strict';
  var b = document.getElementById('closeShop');
  if (!b) { return; }
  b.addEventListener('click', function () {
    var tab = document.querySelector('.navtab[data-tab="shop"]');
    if (tab) { tab.click(); }
  });
})();
