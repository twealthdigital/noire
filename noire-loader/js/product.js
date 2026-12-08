/* product view with shared image transition, magnetic buttons */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var cards = $$('#pgrid .pcard');
  if (!cards.length) { return; }
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = { duration: calm ? 1 : 560, easing: 'cubic-bezier(.3, 0, .1, 1)' };

  var pd = document.createElement('div');
  pd.className = 'pd';
  pd.hidden = true;
  pd.setAttribute('role', 'dialog');
  pd.setAttribute('aria-modal', 'true');
  pd.innerHTML = '<div class="pd__bg"></div><div class="pd__stage"><div class="pd__wash"></div><img alt=""></div>' +
    '<button class="pd__round pd__back mag" type="button" aria-label="Back">‹</button>' +
    '<div class="pd__sheet"><span class="pd__tag"></span>' +
    '<div class="pd__head"><span class="pd__mini"><img alt=""></span><div class="pd__id"><h2 class="pd__name"></h2><span class="pd__rate"></span></div></div>' +
    '<p class="pd__text">A refined everyday piece with a structured shape and polished details, made to carry from day to evening.</p>' +
    '<div class="pd__sizewrap"><span class="pd__cap">Size</span><div class="pd__sizes">' +
    ['Mini', 'Small', 'Medium', 'Large'].map(function (s) { return '<button class="pd__size mag rip" type="button">' + s + '</button>'; }).join('') +
    '</div></div>' +
    '<div class="pd__split"><div><span class="pd__cap">More bags</span><div class="pd__thumbs"></div></div>' +
    '<div><span class="pd__cap">Price</span><strong class="pd__price"></strong></div></div>' +
    '<button class="pd__add mag rip" type="button"><span class="pd__lbl">Add to Cart</span><i class="pd__spin" aria-hidden="true"></i>' +
    '<i class="pd__tick" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 12.5l4.2 4.2L18.5 8"/></svg></i></button>' +
    '<p class="pd__note">Delivery and taxes are worked out at checkout.</p></div>';
  document.body.appendChild(pd);

  var stage = $('.pd__stage', pd), img = $('img', stage), add = $('.pd__add', pd);
  var current = null, swapping = false, busy = false, timer = null, fail = null, started = 0;
  var origin = null;                      /* an image elsewhere (the categories page) the bag grows out of */
  var MIN_BUSY = 1300;                    /* the loader is always seen, even on a fast add */

  function fill(card) {
    current = card;
    img.src = $('.pcard__media img', card).src;
    $('.pd__mini img', pd).src = img.src;
    var tags = { top: 'Top Selling', 'new': 'New Arrival', trend: 'Trending' };
    $('.pd__tag', pd).textContent = tags[(card.getAttribute('data-tags') || '').split(' ')[0]] || 'Featured';
    $('.pd__name', pd).textContent = $('.pcard__name', card).textContent;
    $('.pd__price', pd).textContent = $('.pcard__price', card).textContent;
    $('.pd__rate', pd).textContent = $('.pcard__rate', card).textContent;
    pd.setAttribute('aria-label', $('.pcard__name', card).textContent);
    $$('.pd__size', pd).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === 2)); });
    resetAdd();
    var box = $('.pd__thumbs', pd);
    box.textContent = '';
    /* the bag being viewed comes first, marked as active; then three others */
    [card].concat(cards.filter(function (c) { return c !== card; }).slice(0, 3)).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mag' + (c === card ? ' is-active' : '');
      b.setAttribute('aria-label', $('.pcard__name', c).textContent);
      if (c === card) { b.setAttribute('aria-current', 'true'); }
      b.innerHTML = '<img alt="" src="' + $('.pcard__media img', c).src + '">';
      b.onclick = function () {
        if (c === card || swapping) { return; }
        swapping = true;
        var dir = cards.indexOf(c) > cards.indexOf(card) ? 1 : -1;   /* later bag swipes in from the right, earlier from the left */
        var text = $$('.pd__tag, .pd__head, .pd__text, .pd__price', pd);
        var out = img.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateX(' + (-dir * 70) + '%) scale(.88)', opacity: 0 }],
          { duration: calm ? 1 : 240, easing: 'cubic-bezier(.5, 0, .9, .5)', fill: 'forwards' });
        text.forEach(function (el) { el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(' + (-dir * 28) + 'px)' }], { duration: calm ? 1 : 200, easing: 'ease-in', fill: 'forwards' }); });
        out.finished.then(function () {
          if (origin) { origin.style.visibility = ''; origin = null; }
          fill(c);
          return img.decode ? img.decode().catch(function () {}) : null;
        }).then(function () {
          out.cancel();
          img.animate([{ transform: 'translateX(' + (dir * 70) + '%) scale(.88)', opacity: 0 }, { transform: 'none', opacity: 1 }], T);
          $$('.pd__tag, .pd__head, .pd__text, .pd__price', pd).forEach(function (el) {
            el.getAnimations().forEach(function (a) { a.cancel(); });
            el.animate([{ opacity: 0, transform: 'translateX(' + (dir * 28) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: calm ? 1 : 380, easing: 'cubic-bezier(.22, 1, .36, 1)' });
          });
          swapping = false;
        });
      };
      box.appendChild(b);
    });
    if (cards.length > 4) {
      var more = document.createElement('b');
      more.className = 'pd__more';
      more.textContent = '+' + (cards.length - 4);
      box.appendChild(more);
    }
  }

  /* the box where a contained image is really drawn */
  function drawn(el) {
    var r = el.getBoundingClientRect(), c = window.getComputedStyle(el);
    var l = parseFloat(c.paddingLeft), t = parseFloat(c.paddingTop);
    var w = r.width - l - parseFloat(c.paddingRight), h = r.height - t - parseFloat(c.paddingBottom);
    var k = Math.min(w / el.naturalWidth, h / el.naturalHeight) || 0;
    var dw = el.naturalWidth * k, dh = el.naturalHeight * k;
    return { x: r.left + l + (w - dw) / 2, y: r.top + t + (h - dh) / 2, w: dw, left: r.left, top: r.top };
  }

  /* only the bag travels, with no background behind it */
  function frames(card) {
    var a = drawn(origin || $('.pcard__media img', card)), b = drawn(img), k = a.w / b.w || 1;
    var x = a.x - b.left - k * (b.x - b.left), y = a.y - b.top - k * (b.y - b.top);
    return [
      { transformOrigin: '0 0', transform: 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')' },
      { transformOrigin: '0 0', transform: 'none' }
    ];
  }

  function play(card, back) {
    var f = frames(card), opt = { duration: T.duration, easing: T.easing, direction: back ? 'reverse' : 'normal', fill: 'both' };
    var list = [img.animate(f, opt),
      $('.pd__bg', pd).animate([{ opacity: 0 }, { opacity: 1 }], opt),
      $('.pd__sheet', pd).animate([{ transform: 'translateY(120%)' }, { transform: 'none' }], opt)];
    $$('.pd__round, .pd__thumbs', pd).forEach(function (el) { list.push(el.animate([{ opacity: 0 }, { opacity: 1 }], opt)); });
    return list[0].finished.then(function () { return list; });
  }

  function open(card, from) {
    if (busy || !pd.hidden) { return; }
    busy = true;
    origin = from || null;
    fill(card);
    pd.classList.remove('is-there');
    pd.hidden = false;
    (origin || $('.pcard__media img', card)).style.visibility = 'hidden';
    window.history.pushState({ pd: 1 }, '');
    (img.decode ? img.decode().catch(function () {}) : Promise.resolve()).then(function () { return play(card, false); }).then(function (list) {
      list.forEach(function (a) { a.cancel(); });
      busy = false;
      pd.classList.add('is-there');
      $('.pd__back', pd).focus({ preventScroll: true });
    });
  }

  function close() {
    if (pd.hidden) { return; }
    busy = true;
    var card = origin || (current.offsetParent && !current.closest('[inert]')) ? current : null;
    cards.forEach(function (c) { $('.pcard__media img', c).style.visibility = c === card ? 'hidden' : ''; });
    if (origin) { origin.style.visibility = 'hidden'; }
    var faded = pd.classList.contains('is-there') && !calm ? 260 : 0;
    pd.classList.remove('is-there');                 /* background leaves first */
    var done = function (list) {
      pd.hidden = true;
      (list || []).forEach(function (a) { a.cancel(); });
      cards.forEach(function (c) { $('.pcard__media img', c).style.visibility = ''; });
      if (origin) { origin.style.visibility = ''; origin = null; }
      busy = false;
    };
    window.setTimeout(function () {
      if (card) { play(card, true).then(done); } else { pd.animate([{ opacity: 1 }, { opacity: 0 }], T).finished.then(function () { done(); }); }
    }, faded);
  }

  var down = [0, 0];
  cards.forEach(function (card) {
    var media = $('.pcard__media', card), view = $('.pcard__view', card);
    view.classList.add('mag', 'rip');
    media.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; });
    media.addEventListener('click', function (e) {
      if (!e.target.closest('.pcard__fav') && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 10) { open(card); }
    });
    view.addEventListener('click', function () { window.setTimeout(function () { open(card); }, 140); });
  });
  /* other pages can open a bag by name, growing it out of their own picture */
  window.NOIRE = window.NOIRE || {};
  window.NOIRE.openProduct = function (name, from) {
    var c = cards.filter(function (x) { return $('.pcard__name', x).textContent === name; })[0];
    if (c) { open(c, from); }
  };
  $('.pd__back', pd).onclick = function () { window.history.back(); };
  window.addEventListener('popstate', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pd.hidden) { window.history.back(); } });
  $$('.pd__size', pd).forEach(function (b) {
    b.onclick = function () { $$('.pd__size', pd).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); };
  });
  /* add to cart button: full width -> circle with a white loader -> white disc with a wine tick -> back */
  function resetAdd() {
    window.clearTimeout(timer);
    window.clearTimeout(fail);
    add.removeAttribute('data-state');
    add.removeAttribute('aria-busy');
    add.removeAttribute('aria-label');
  }
  function finishAdd() {
    if (add.getAttribute('data-state') !== 'busy') { return; }
    window.clearTimeout(fail);
    timer = window.setTimeout(function () {
      add.setAttribute('data-state', 'done');
      add.removeAttribute('aria-busy');
      add.setAttribute('aria-label', 'Added to cart');
      timer = window.setTimeout(resetAdd, 1800);
    }, Math.max(0, MIN_BUSY - (Date.now() - started)));
  }
  add.addEventListener('click', function (e) {
    if (add.hasAttribute('data-state')) { e.stopImmediatePropagation(); return; }   /* busy or done: ignore taps */
    resetAdd();
    started = Date.now();
    add.setAttribute('data-state', 'busy');
    add.setAttribute('aria-busy', 'true');
    add.setAttribute('aria-label', 'Adding to cart');
    fail = window.setTimeout(finishAdd, 4000);       /* safety net */
  });
  pd.addEventListener('noire:added', finishAdd);

  /* magnet: buttons lean toward a nearby cursor, or toward the finger on press */
  $$('#chips .chip').forEach(function (b) { b.classList.add('mag', 'rip'); });
  function pull(el, e, reach) {
    var r = el.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    var near = Math.abs(dx) < r.width / 2 + reach && Math.abs(dy) < r.height / 2 + reach;
    el.style.translate = near && !calm ? (dx * .07).toFixed(1) + 'px ' + (dy * .12).toFixed(1) + 'px' : '';
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'touch') { $$('.pcard__view').forEach(function (el) { pull(el, e, 18); }); }
  });
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('.pcard__view, .rip');
    if (!el) { return; }
    if (el.classList.contains('pcard__view')) { pull(el, e, 0); }
    if (el.classList.contains('rip')) {
      var r = el.getBoundingClientRect(), dot = document.createElement('span');
      dot.className = 'rip__dot';
      dot.style.left = (e.clientX - r.left) + 'px';
      dot.style.top = (e.clientY - r.top) + 'px';
      el.appendChild(dot);
      window.setTimeout(function () { dot.remove(); }, 650);
    }
  });
  ['pointerup', 'pointercancel'].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.pointerType === 'touch') { $$('.pcard__view').forEach(function (el) { el.style.translate = ''; }); }
    });
  });
})();
