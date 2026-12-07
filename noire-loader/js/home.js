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
