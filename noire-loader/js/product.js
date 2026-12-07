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
  pd.innerHTML = '<div class="pd__bg"></div><div class="pd__stage"><img alt=""></div>' +
    '<button class="pd__round pd__back mag" type="button" aria-label="Back">‹</button>' +
    '<button class="pd__round pd__fav mag" type="button" aria-label="Save">♥</button>' +
    '<div class="pd__thumbs"></div><div class="pd__sheet"><h2 class="pd__name"></h2>' +
    '<div class="pd__meta"><span class="pd__price"></span><span class="pd__rate"></span></div>' +
    '<p class="pd__text">A refined everyday piece with a structured shape and polished details, made to carry from day to evening.</p>' +
    '<span>Size</span><div class="pd__sizes">' +
    ['Mini', 'Small', 'Medium', 'Large'].map(function (s) { return '<button class="pd__size mag rip" type="button">' + s + '</button>'; }).join('') +
    '</div><button class="pd__add mag rip" type="button">Add to Cart</button></div>';
  document.body.appendChild(pd);

  var stage = $('.pd__stage', pd), img = $('img', stage), add = $('.pd__add', pd), fav = $('.pd__fav', pd);
  var current = null, busy = false, timer = null;

  function fill(card) {
    current = card;
    img.src = $('.pcard__media img', card).src;
    $('.pd__name', pd).textContent = $('.pcard__name', card).textContent;
    $('.pd__price', pd).textContent = $('.pcard__price', card).textContent;
    $('.pd__rate', pd).textContent = $('.pcard__rate', card).textContent;
    pd.setAttribute('aria-label', $('.pcard__name', card).textContent);
    fav.setAttribute('aria-pressed', $('.pcard__fav', card).getAttribute('aria-pressed'));
    $$('.pd__size', pd).forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === 2)); });
    window.clearTimeout(timer);
    add.textContent = 'Add to Cart';
    var box = $('.pd__thumbs', pd);
    box.textContent = '';
    cards.filter(function (c) { return c !== card; }).slice(0, 3).forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'mag';
      b.setAttribute('aria-label', $('.pcard__name', c).textContent);
      b.innerHTML = '<img alt="" src="' + $('.pcard__media img', c).src + '">';
      b.onclick = function () { fill(c); img.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], T); };
      box.appendChild(b);
    });
  }

  /* where the card image is, written as keyframes for the big stage */
  function frames(card) {
    var a = $('.pcard__media', card).getBoundingClientRect(), b = stage.getBoundingClientRect();
    return {
      stage: [
        { clipPath: 'inset(0 0 0 0 round 20px)', transformOrigin: '0 0', transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')' },
        { clipPath: 'inset(0 0 0 0 round 0px)', transformOrigin: '0 0', transform: 'none' }
      ],
      /* counter-scale so the bag never stretches */
      img: [
        { transform: 'scale(' + Math.max(1, a.height / a.width * b.width / b.height) + ',' + Math.max(1, a.width / a.height * b.height / b.width) + ')' },
        { transform: 'none' }
      ]
    };
  }

  function play(card, back) {
    var f = frames(card), opt = { duration: T.duration, easing: T.easing, direction: back ? 'reverse' : 'normal', fill: 'both' };
    var list = [stage.animate(f.stage, opt), img.animate(f.img, opt),
      $('.pd__bg', pd).animate([{ opacity: 0 }, { opacity: 1 }], opt),
      $('.pd__sheet', pd).animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], opt)];
    $$('.pd__round, .pd__thumbs', pd).forEach(function (el) { list.push(el.animate([{ opacity: 0 }, { opacity: 1 }], opt)); });
    return list[0].finished.then(function () { return list; });
  }

  function open(card) {
    if (busy || !pd.hidden) { return; }
    busy = true;
    fill(card);
    pd.hidden = false;
    $('.pcard__media', card).style.visibility = 'hidden';
    window.history.pushState({ pd: 1 }, '');
    play(card, false).then(function (list) {
      list.forEach(function (a) { a.cancel(); });
      busy = false;
      $('.pd__back', pd).focus({ preventScroll: true });
    });
  }

  function close() {
    if (pd.hidden) { return; }
    busy = true;
    var card = current.offsetParent && !current.closest('[inert]') ? current : null;
    cards.forEach(function (c) { $('.pcard__media', c).style.visibility = c === card ? 'hidden' : ''; });
    var done = function (list) {
      pd.hidden = true;
      (list || []).forEach(function (a) { a.cancel(); });
      cards.forEach(function (c) { $('.pcard__media', c).style.visibility = ''; });
      busy = false;
    };
    if (card) { play(card, true).then(done); } else { pd.animate([{ opacity: 1 }, { opacity: 0 }], T).finished.then(function () { done(); }); }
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
  $('.pd__back', pd).onclick = function () { window.history.back(); };
  window.addEventListener('popstate', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pd.hidden) { window.history.back(); } });
  fav.onclick = function () {
    $('.pcard__fav', current).click();
    fav.setAttribute('aria-pressed', $('.pcard__fav', current).getAttribute('aria-pressed'));
  };
  $$('.pd__size', pd).forEach(function (b) {
    b.onclick = function () { $$('.pd__size', pd).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); };
  });
  add.addEventListener('click', function () {
    add.firstChild.nodeValue = 'Added to Cart ✓';
    window.clearTimeout(timer);
    timer = window.setTimeout(function () { add.textContent = 'Add to Cart'; }, 1600);
  });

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
