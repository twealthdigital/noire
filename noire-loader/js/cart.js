/* cart count, scroll header, drop-in cart with flying product, bag sheet */
(function () {
  'use strict';
  var home = document.getElementById('home');
  var header = home && home.querySelector('.home__header');
  var pd = document.querySelector('.pd');
  if (!header) { return; }
  var items = [];
  var icon = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12h11.2L21 7H6"/></svg><b></b>';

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
  sheet.innerHTML = '<div class="bagsheet__panel" role="dialog" aria-label="Your cart"><h3>Your Cart <button type="button" data-close>Close</button></h3><div></div></div>';
  document.body.appendChild(sheet);
  var list = sheet.querySelector('h3 + div');

  function count() { return items.reduce(function (n, it) { return n + it.qty; }, 0); }
  function badges() {
    var n = count();
    Array.prototype.forEach.call(document.querySelectorAll('.cartbtn'), function (b) {
      b.classList.toggle('has', n > 0);
      if (n) { b.querySelector('b').textContent = n; }
    });
  }
  function render() {
    list.textContent = items.length ? '' : 'Your cart is empty.';
    items.forEach(function (it) {
      var row = document.createElement('div');
      row.className = 'bagrow';
      row.innerHTML = '<img alt=""><span></span><button type="button">Remove</button>';
      row.querySelector('img').src = it.img;
      row.querySelector('span').innerHTML = '<span></span><small></small>';
      row.querySelector('span span').textContent = it.name;
      row.querySelector('small').textContent = it.size + ' · ' + it.price + ' × ' + it.qty;
      row.querySelector('button').onclick = function () {
        this.disabled = true;
        row.animate([{ opacity: 1, height: row.offsetHeight + 'px' }, { opacity: 0, height: '0px', paddingTop: 0, paddingBottom: 0 }], { duration: 350, easing: 'ease', fill: 'forwards' })
          .finished.then(function () {
            items.splice(items.indexOf(it), 1);
            badges();
            render();
          });
      };
      list.appendChild(row);
    });
  }
  function openSheet() { render(); sheet.classList.add('is-on'); }
  sheet.addEventListener('click', function (e) {
    if (e.target === sheet || e.target.hasAttribute('data-close')) { sheet.classList.remove('is-on'); }
  });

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
      });
    }, waiting ? 520 : 0);
  });
})();
