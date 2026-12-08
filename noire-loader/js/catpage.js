/* "See all" on Categories opens a full page of bags: filter chips, search, tiles, floating pill */
(function () {
  'use strict';
  var link = document.querySelector('.sec-head--cats .sec-link');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#pgrid .pcard'));
  if (!link || !cards.length) { return; }

  var CATS = ['Statement', 'Totes', 'Crocodile', 'Top Handle'];
  /* which categories each bag belongs to, and the colour its tile fades from */
  var META = {
    black:    { cats: ['Statement'],             c: '#8a7480' },
    teal:     { cats: ['Totes'],                 c: '#1e9a9a' },
    icy:      { cats: ['Top Handle'],            c: '#a8d4ea' },
    mustard:  { cats: ['Crocodile', 'Statement'], c: '#e0aa3e' },
    lavender: { cats: ['Totes', 'Top Handle'],   c: '#b79be3' },
    croc:     { cats: ['Crocodile'],             c: '#9fc4ea' }
  };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var heart = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>';
  var plus  = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var cross = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  var page = document.createElement('div');
  page.className = 'cp';
  page.setAttribute('role', 'dialog');
  page.setAttribute('aria-modal', 'true');
  page.setAttribute('aria-label', 'Categories');
  page.innerHTML =
    '<div class="cp__top">' +
      '<button class="cp__round cp__back" type="button" aria-label="Back"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<div class="cp__titlerow"><div class="cp__titles"><h2>Categories</h2><p>Bags picked for your style</p></div>' +
      '<button class="cp__round cp__search" type="button" aria-label="Search" aria-pressed="false"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg></button>' +
      '<button class="cp__round cp__saved" type="button" aria-label="Show saved bags" aria-pressed="false">' + heart + '</button></div>' +
      '<div class="cp__find"><input type="search" placeholder="Search bags" aria-label="Search bags"></div>' +
    '</div>' +
    '<div class="cp__chips" aria-label="Filter by category"></div>' +
    '<div class="cp__scroll"><div class="cp__grid"></div></div>' +
    '<button class="cp__pill" type="button" aria-pressed="false"><i>' + heart + '</i><span></span></button>';
  document.body.appendChild(page);

  var $ = function (s) { return page.querySelector(s); };
  var grid = $('.cp__grid'), chipBox = $('.cp__chips'), find = $('.cp__find'), input = find.querySelector('input');
  var savedBtn = $('.cp__saved'), pill = $('.cp__pill'), scroll = $('.cp__scroll');

  /* the bags come from the Featured Products cards, so names, prices and pictures stay in one place */
  var bags = cards.map(function (card) {
    var src = card.querySelector('.pcard__media img').getAttribute('src');
    var key = (src.match(/bags\/([a-z]+)\./) || [])[1];
    var meta = META[key] || { cats: [], c: '#b79be3' };
    return {
      card: card, src: src, cats: meta.cats, color: meta.c,
      name: card.querySelector('.pcard__name').textContent,
      price: card.querySelector('.pcard__price').textContent,
      fav: card.querySelector('.pcard__fav')
    };
  });

  var picked = [], onlySaved = false, query = '', follow = false;

  CATS.forEach(function (name) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cp__chip';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span></span>' + cross;
    b.firstChild.textContent = name;
    b.addEventListener('click', function () {
      var i = picked.indexOf(name);
      if (i < 0) { picked.push(name); } else { picked.splice(i, 1); }
      b.setAttribute('aria-pressed', String(i < 0));
      draw();
    });
    chipBox.appendChild(b);
  });

  function saved(b) { return b.fav.getAttribute('aria-pressed') === 'true'; }
  function savedCount() { return bags.filter(saved).length; }

  function pillText() {
    var n = savedCount();
    pill.querySelector('span').textContent = n ? 'Saved ' + n + (n === 1 ? ' bag' : ' bags') : 'Tap the heart to save';
    pill.setAttribute('aria-pressed', String(onlySaved));
    savedBtn.setAttribute('aria-pressed', String(onlySaved));
  }

  function draw() {
    grid.textContent = '';
    var q = query.trim().toLowerCase();
    var list = bags.filter(function (b) {
      if (picked.length && !b.cats.some(function (c) { return picked.indexOf(c) > -1; })) { return false; }
      if (onlySaved && !saved(b)) { return false; }
      return !q || b.name.toLowerCase().indexOf(q) > -1;
    });
    var n = 0;
    if (!picked.length && !onlySaved && !q) { grid.appendChild(brand(n++)); }
    list.forEach(function (b) { grid.appendChild(tile(b, n++)); });
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'cp__empty';
      p.textContent = onlySaved ? 'No saved bags here yet.' : 'No bags match.';
      grid.appendChild(p);
    }
    pillText();
  }

  function brand(i) {
    var t = document.createElement('div');
    t.className = 'cp__tile cp__tile--brand';
    t.style.setProperty('--i', i);
    t.innerHTML = '<div class="cp__avatar"><img src="assets/noire-logo.svg" alt=""><i><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2L18.5 8"/></svg></i></div><strong>NOIRÉ</strong><button class="cp__follow" type="button"></button>';
    var f = t.querySelector('.cp__follow');
    function label() { f.textContent = follow ? 'Following' : 'Follow'; f.setAttribute('aria-pressed', String(follow)); }
    label();
    f.addEventListener('click', function () { follow = !follow; label(); });
    return t;
  }

  function tile(b, i) {
    var t = document.createElement('div');
    t.className = 'cp__tile';
    t.style.setProperty('--i', i);
    t.style.setProperty('--c', b.color);
    t.innerHTML = '<img alt="" decoding="async" draggable="false"><div class="cp__label"><b></b><span></span></div>' +
      '<button class="cp__fav" type="button">' + heart + '</button><button class="cp__add" type="button">' + plus + '</button>';
    var img = t.querySelector('img');
    img.src = b.src;
    t.querySelector('b').textContent = b.name;
    t.querySelector('.cp__label span').textContent = b.price;
    var fav = t.querySelector('.cp__fav'), add = t.querySelector('.cp__add');
    fav.setAttribute('aria-label', 'Save ' + b.name);
    fav.setAttribute('aria-pressed', String(saved(b)));
    add.setAttribute('aria-label', 'View ' + b.name);
    fav.addEventListener('click', function (e) {
      e.stopPropagation();
      b.fav.click();                                   /* same heart as on the home page */
      fav.setAttribute('aria-pressed', String(saved(b)));
      if (onlySaved && !saved(b)) { draw(); } else { pillText(); }
    });
    function go() { if (window.NOIRE && window.NOIRE.openProduct) { window.NOIRE.openProduct(b.name, img); } }
    add.addEventListener('click', function (e) { e.stopPropagation(); go(); });
    t.addEventListener('click', go);
    return t;
  }

  function toggleSaved() { onlySaved = !onlySaved; draw(); }
  savedBtn.addEventListener('click', toggleSaved);
  pill.addEventListener('click', toggleSaved);

  $('.cp__search').addEventListener('click', function () {
    var on = !find.classList.contains('is-on');
    find.classList.toggle('is-on', on);
    this.setAttribute('aria-pressed', String(on));
    if (on) { window.setTimeout(function () { input.focus({ preventScroll: true }); }, calm ? 0 : 300); }
    else { input.value = ''; query = ''; draw(); }
  });
  input.addEventListener('input', function () { query = input.value; draw(); });

  /* open and close, with the browser back button as the way out */
  function open() {
    if (page.classList.contains('is-on')) { return; }
    draw();
    scroll.scrollTop = 0;
    page.classList.add('is-on');
    window.history.pushState({ cp: 1 }, '');
  }
  function close() { page.classList.remove('is-on'); input.blur(); }
  link.addEventListener('click', function (e) { e.preventDefault(); open(); });
  $('.cp__back').addEventListener('click', function () { window.history.back(); });
  window.addEventListener('popstate', function (e) {
    if (e.state && (e.state.cp || e.state.pd)) { return; }       /* the product page closing leaves this page open */
    close();
  });
  document.addEventListener('keydown', function (e) {
    var pd = document.querySelector('.pd');
    if (e.key === 'Escape' && page.classList.contains('is-on') && (!pd || pd.hidden)) { window.history.back(); }
  });
})();
