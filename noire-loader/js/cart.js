/* cart count, scroll header, drop-in cart with flying product, bag sheet */
(function () {
  'use strict';
  var home = document.getElementById('home');
  var header = home && home.querySelector('.home__header');
  var pd = document.querySelector('.pd');
  if (!header) { return; }
  var items = [];
  var icon = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M2 2.8a1.1 1.1 0 0 0 0 2.2h2.1l2.5 10.4a2 2 0 0 0 2 1.6h9a2 2 0 0 0 1.9-1.4L22 8a1.2 1.2 0 0 0-1.2-1.6H6.800L6 3.9a1.4 1.4 0 0 0-1.4-1.1z"/><circle cx="9" cy="20.3" r="1.8"/><circle cx="17.5" cy="20.3" r="1.8"/></svg><b></b>';

  function button(extra) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'cartbtn' + (extra ? ' ' + extra : '');
    b.setAttribute('aria-label', 'Cart');
    b.innerHTML = icon;
    b.addEventListener('click', openSheet);
    return b;
  }

  /* main header: cart sits before the bell */
  var bell = header.querySelector('.bell');
  header.insertBefore(button(), bell);

  /* second header: slides in while scrolling down, away while scrolling up */
  var bar = document.createElement('div');
  bar.className = 'topbar';
  bar.innerHTML = '<img src="assets/noire-logo.svg" alt="NOIRÉ">';
  bar.appendChild(button());
  bar.appendChild(bell.cloneNode(true));
  home.parentNode.appendChild(bar);
  var last = 0;
  home.addEventListener('scroll', function () {
    var y = home.scrollTop;
    if (y < 120) { bar.classList.remove('is-on'); last = y; return; }
    if (Math.abs(y - last) < 8) { return; }
    bar.classList.toggle('is-on', y > last);
    last = y;
  }, { passive: true });

  /* product page (not scrollable): cart only exists while something is in it */
  var drop = pd && button('pd__round pd__cart');
  if (drop) { pd.appendChild(drop); }

  var sheet = document.createElement('div');
  sheet.className = 'bagsheet';
  sheet.innerHTML = '<div class="bagsheet__panel" role="dialog" aria-label="Your cart"><div class="bagsheet__grip"><h3>Your Cart <small></small></h3></div><div class="bagsheet__list"></div><div class="bagsheet__foot"><div class="bagsheet__sum"><div><span class="bagsheet__lbl">Items</span><div class="bagsheet__stack"></div></div><div><span class="bagsheet__lbl">Subtotal</span><strong class="bagsheet__total"></strong><small class="bagsheet__n"></small></div></div><button type="button" class="bagsheet__pay">Pay</button><p class="bagsheet__note">Delivery and taxes are worked out at checkout.</p></div></div>';
  document.body.appendChild(sheet);
  var list = sheet.querySelector('.bagsheet__list');
  var panel = sheet.querySelector('.bagsheet__panel');
  var grip = sheet.querySelector('.bagsheet__grip');

  function count() { return items.reduce(function (n, it) { return n + it.qty; }, 0); }
  function badges() {
    var n = count();
    Array.prototype.forEach.call(document.querySelectorAll('.cartbtn'), function (b) {
      b.classList.toggle('has', n > 0);
      if (n) { b.querySelector('b').textContent = n; }
    });
  }
  function render() {
    list.innerHTML = items.length ? '' : '<p class="bagsheet__empty">Your cart is empty.</p>';
    var n = count();
    var total = items.reduce(function (t, it) { return t + it.qty * Number(it.price.replace(/[^0-9.]/g, '')); }, 0);
    var money = '$' + total.toLocaleString('en-US');
    sheet.querySelector('h3 small').textContent = n + (n === 1 ? ' item' : ' items');
    sheet.querySelector('.bagsheet__total').textContent = money;
    sheet.querySelector('.bagsheet__n').textContent = n + (n === 1 ? ' item' : ' items');
    sheet.querySelector('.bagsheet__pay').textContent = 'Pay ' + money;
    sheet.querySelector('.bagsheet__foot').hidden = !items.length;

    var stack = sheet.querySelector('.bagsheet__stack');
    stack.innerHTML = '';
    items.slice(0, 3).forEach(function (it) {
      var im = document.createElement('img');
      im.src = it.img;
      im.alt = '';
      stack.appendChild(im);
    });
    if (items.length > 3) {
      var more = document.createElement('b');
      more.textContent = '+' + (items.length - 3);
      stack.appendChild(more);
    }

    items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'bagrow';
      row.innerHTML = '<div class="bagrow__pic"><img alt=""></div><div class="bagrow__info"><em class="bagrow__tag">In cart</em><h4 class="bagrow__name"></h4><div class="bagrow__foot"><span class="bagrow__chip"><b></b><small></small></span><button type="button" class="bagrow__rm">Remove</button></div></div>';
      row.querySelector('img').src = it.img;
      row.querySelector('.bagrow__name').textContent = it.name;
      row.querySelector('.bagrow__chip b').textContent = 'Size ' + it.size;
      row.querySelector('.bagrow__chip small').textContent = it.price + ' × ' + it.qty;
      row.querySelector('.bagrow__rm').onclick = function () {
        this.disabled = true;
        row.animate([{ opacity: 1, height: row.offsetHeight + 'px' }, { opacity: 0, height: '0px', paddingTop: 0, paddingBottom: 0, marginTop: 0 }], { duration: 350, easing: 'ease', fill: 'forwards' })
          .finished.then(function () {
            items.splice(items.indexOf(it), 1);
            badges();
            render();
          });
      };
      list.appendChild(row);
    });
    if (!panel.classList.contains('is-tall')) { fit(); }
  }

  /* the card hugs its content: measure it, cap it, let the list scroll past that */
  function fit() {
    panel.style.setProperty('--ch', 'auto');
    var h = panel.offsetHeight;
    panel.style.setProperty('--ch', Math.min(h, window.innerHeight * .8) + 'px');
  }
  function openSheet() {
    panel.classList.remove('is-tall');
    render();
    sheet.classList.add('is-on');
  }
  function closeSheet() { sheet.classList.remove('is-on'); }
  sheet.addEventListener('click', function (e) { if (e.target === sheet) { closeSheet(); } });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet.classList.contains('is-on')) { e.stopPropagation(); closeSheet(); }   /* only the sheet */
  }, true);

  /* drag the handle: up to expand, down to shrink or dismiss */
  var from = null, dy = 0, height = 0;
  grip.addEventListener('pointerdown', function (e) {
    from = e.clientY;
    dy = 0;
    height = panel.offsetHeight;
    grip.setPointerCapture(e.pointerId);
    panel.classList.add('is-drag');
  });
  grip.addEventListener('pointermove', function (e) {
    if (from === null) { return; }
    dy = e.clientY - from;
    if (dy > 0) { panel.style.transform = 'translateY(' + dy + 'px)'; panel.style.height = height + 'px'; }
    else { panel.style.transform = 'none'; panel.style.height = Math.min(window.innerHeight - 52, height - dy) + 'px'; }
  });
  function release() {
    if (from === null) { return; }
    from = null;
    var tall = panel.classList.contains('is-tall');
    void panel.offsetHeight;
    panel.classList.remove('is-drag');
    if (dy < -50) { panel.classList.add('is-tall'); }
    else if (dy > 220 || (dy > 90 && !tall)) { closeSheet(); }
    else if (dy > 70) { panel.classList.remove('is-tall'); }
    panel.style.transform = '';
    panel.style.height = '';
  }
  grip.addEventListener('pointerup', release);
  grip.addEventListener('pointercancel', release);

  /* the side thumbnails only feel the cart land: a quick shiver that fades down the column */
  function feel() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    var amp = [5, 3.5, 2];
    Array.prototype.forEach.call(pd.querySelectorAll('.pd__thumbs button'), function (el, i) {
      var a = amp[i] === undefined ? 1.5 : amp[i];
      el.animate([
        { transform: 'translateY(0) scaleY(1)' },
        { transform: 'translateY(' + a + 'px) scaleY(.955)', offset: .28 },
        { transform: 'translateY(' + (-a * .35) + 'px) scaleY(1.02)', offset: .6 },
        { transform: 'translateY(0) scaleY(1)' }
      ], { duration: 520, delay: i * 70, easing: 'cubic-bezier(.3, .7, .4, 1)' });
    });
  }

  /* add to cart: cart drops in, then a copy of the product travels into it */
  if (!drop) { return; }
  pd.querySelector('.pd__add').addEventListener('click', function () {
    var img = pd.querySelector('.pd__stage img');
    var item = {
      img: img.src,
      name: pd.querySelector('.pd__name').textContent,
      price: pd.querySelector('.pd__price').textContent,
      size: pd.querySelector('.pd__size[aria-pressed="true"]').textContent.trim(),
      qty: 1
    };
    var waiting = !drop.classList.contains('has');
    drop.classList.add('has');                         /* drop in first */
    if (waiting) { window.setTimeout(feel, 300); }     /* the bags at the side feel it land */
    if (waiting) { drop.querySelector('b').textContent = ''; }

    var s = img.getBoundingClientRect(), size = 170;
    var x = s.left + s.width / 2 - size / 2, y = s.top + s.height / 2 - size / 2;
    window.setTimeout(function () {
      var t = drop.getBoundingClientRect(), ghost = document.createElement('img');
      ghost.className = 'fly';
      ghost.src = item.img;
      ghost.alt = '';
      ghost.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + size + 'px;height:' + size + 'px';
      document.body.appendChild(ghost);
      var dx = t.left + t.width / 2 - (x + size / 2), dy = t.top + t.height / 2 - (y + size / 2);
      ghost.animate([
        { transform: 'none', opacity: 1 },
        { transform: 'translate(' + dx * .35 + 'px,' + dy * .75 + 'px) scale(.6)', opacity: 1, offset: .55 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.1)', opacity: .3 }
      ], { duration: 750, easing: 'cubic-bezier(.45, 0, .3, 1)', fill: 'forwards' }).finished.then(function () {
        ghost.remove();
        var same = items.filter(function (it) { return it.name === item.name && it.size === item.size; })[0];
        if (same) { same.qty += 1; } else { items.push(item); }
        badges();
        drop.animate([{ scale: 1 }, { scale: 1.2 }, { scale: 1 }], { duration: 350, easing: 'ease' });
        pd.dispatchEvent(new CustomEvent('noire:added'));
      });
    }, waiting ? 520 : 0);
  });
})();
