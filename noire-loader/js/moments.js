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

  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var closing = false, grow = null;

  /* the story grows out of its card, and shrinks back into it */
  function morph(card, back) {
    var r = card.getBoundingClientRect(), row = cards.indexOf(card);
    var small = { top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px',
      borderRadius: row === 0 ? '24px 0 0 24px' : '0 24px 24px 0' };
    var full = { top: '0px', left: '0px', width: window.innerWidth + 'px', height: window.innerHeight + 'px', borderRadius: '0px' };
    var opt = { duration: calm ? 1 : 600, easing: 'cubic-bezier(.4, 0, .15, 1)', fill: 'both' };
    var ui = view.querySelector('.mview__top');
    ui.animate(back ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: .6 }, { opacity: 1 }], opt);
    return view.animate(back ? [full, small] : [small, full], opt);
  }

  /* hold the card clip's current frame so there is no blank flash */
  function still() {
    try {
      var c = document.createElement('canvas');
      c.width = clip.videoWidth; c.height = clip.videoHeight;
      c.getContext('2d').drawImage(clip, 0, 0);
      return c.width ? c.toDataURL('image/jpeg', .85) : clip.poster;
    } catch (e) { return clip.poster; }
  }

  function show(i, from) {
    window.cancelAnimationFrame(frame);
    at = i;
    var card = cards[i], isVideo = !!card.querySelector('video');
    view.querySelector('b').textContent = card.querySelector('span').textContent;
    video.hidden = sound.hidden = !isVideo;
    img.hidden = isVideo;
    video.pause();
    if (isVideo) {
      video.poster = still();
      video.src = 'assets/moment.mp4' + (from ? '#t=' + from.toFixed(2) : '');   /* carry on from the card */
      video.muted = false;
      var p = video.play();
      if (p) { p.catch(function () { video.muted = true; label(); video.play().catch(function () {}); }); }
      label();
    } else {
      img.src = card.querySelector('img').src;
    }
    if (!from && !grow && !calm) {                       /* soft change between stories */
      (isVideo ? video : img).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease' });
    }
    start = performance.now();
    frame = window.requestAnimationFrame(tick);
  }

  function close() {
    if (view.hidden || closing) { return; }
    closing = true;
    window.cancelAnimationFrame(frame);
    var card = cards[at];
    cards.forEach(function (c) { c.style.visibility = c === card ? 'hidden' : ''; });
    if (card.querySelector('video') && video.currentTime) { clip.currentTime = video.currentTime; }
    var anim = morph(card, true);
    anim.finished.then(function () {
      card.style.visibility = '';
      video.pause();
      view.hidden = true;
      view.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
      closing = false;
      clip.play().catch(function () {});
    });
  }
  function leave() { window.history.back(); }
  function next() { if (at < cards.length - 1) { show(at + 1); } else { leave(); } }

  cards.forEach(function (card, i) {
    card.addEventListener('click', function () {
      if (!view.hidden) { return; }
      var from = i === 0 ? Math.max(.01, clip.currentTime) : .01;
      view.hidden = false;
      window.history.pushState({ moment: 1 }, '');
      grow = morph(card, false);
      show(i, from);
      clip.pause();
      card.style.visibility = 'hidden';
      grow.finished.then(function () {
        card.style.visibility = '';
        if (grow) { grow.cancel(); grow = null; }
      }).catch(function () {});
    });
  });

  /* tap left to go back, right to go forward */
  view.addEventListener('click', function (e) {
    if (closing || grow) { return; }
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
