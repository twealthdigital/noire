/* autoplaying moment cards that open as a story */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.moment'));
  if (!cards.length) { return; }
  var clip = cards[0].querySelector('video');

  var view = document.createElement('div');
  view.className = 'mview';
  view.hidden = true;
  view.setAttribute('role', 'dialog');
  view.setAttribute('aria-modal', 'true');
  view.innerHTML = '<video playsinline preload="none"></video><img alt="">' +
    '<div class="mview__top"><div class="mview__bar"><i></i></div><div class="mview__row"><b></b>' +
    '<button type="button" data-a="sound"></button><button type="button" data-a="close" aria-label="Close">✕</button></div></div>';
  document.body.appendChild(view);

  var video = view.querySelector('video'), img = view.querySelector('img');
  var bar = view.querySelector('i'), sound = view.querySelector('[data-a="sound"]');
  var at = 0, frame = 0, start = 0;

  function label() { sound.textContent = video.muted ? 'Sound off' : 'Sound on'; }

  function tick(now) {
    var p = video.hidden ? (now - start) / 6000 : video.currentTime / (video.duration || 1);
    bar.style.transform = 'scaleX(' + Math.min(1, p) + ')';
    if ((video.hidden && p >= 1) || video.ended) { next(); return; }
    frame = window.requestAnimationFrame(tick);
  }

  function show(i) {
    window.cancelAnimationFrame(frame);
    at = i;
    var card = cards[i], isVideo = !!card.querySelector('video');
    view.querySelector('b').textContent = card.querySelector('span').textContent;
    video.hidden = sound.hidden = !isVideo;
    img.hidden = isVideo;
    video.pause();
    if (isVideo) {
      video.src = 'assets/moment.mp4';
      video.muted = false;
      var p = video.play();
      if (p) { p.catch(function () { video.muted = true; label(); video.play().catch(function () {}); }); }
      label();
    } else {
      img.src = card.querySelector('img').src;
    }
    start = performance.now();
    frame = window.requestAnimationFrame(tick);
  }

  function close() {
    if (view.hidden) { return; }
    window.cancelAnimationFrame(frame);
    video.pause();
    view.hidden = true;
    clip.play().catch(function () {});
  }
  function leave() { window.history.back(); }
  function next() { if (at < cards.length - 1) { show(at + 1); } else { leave(); } }

  cards.forEach(function (card, i) {
    card.addEventListener('click', function () {
      clip.pause();
      view.hidden = false;
      window.history.pushState({ moment: 1 }, '');
      show(i);
    });
  });

  /* tap left to go back, right to go forward */
  view.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (b && b.dataset.a === 'close') { leave(); }
    else if (b) { video.muted = !video.muted; label(); }
    else if (e.clientX < window.innerWidth / 3) { show(Math.max(0, at - 1)); }
    else { next(); }
  });
  window.addEventListener('popstate', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !view.hidden) { leave(); } });

  /* the card clip only plays while it is on screen */
  new IntersectionObserver(function (list) {
    if (list[0].isIntersecting && view.hidden) { clip.play().catch(function () {}); } else { clip.pause(); }
  }, { threshold: .25 }).observe(clip);
})();
