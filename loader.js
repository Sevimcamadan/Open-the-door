/**
 * LOADER — Open the Door
 * Text reveals bottom→top, percentage tracks the reveal.
 * Pure vanilla JS + CSS. No dependencies.
 */

(function () {
  'use strict';

  /* ── Config ── */
  var DURATION  = 3400; // ms — total reveal duration
  var HOLD      = 400;  // ms — pause at 100% before exit

  /* ── DOM ── */
  var loader      = document.getElementById('loader');
  var brandEl     = document.querySelector('.loader__brand');
  var numEl       = document.getElementById('loader-num');
  var percentEl   = document.querySelector('.loader__percent');
  var mainContent = document.getElementById('main-content');

  if (!loader) return;

  /* ── Scroll lock ── */
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';

  /* ── Show percentage after first paint ── */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      percentEl.classList.add('visible');
    });
  });

  /* ── Easing ──
     easeOutCubic: fast start, graceful settle.
     Text glides up and comes to rest elegantly.
  */
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  /* ── Animation loop ──
     Both text reveal and percentage are driven
     by the same progress value every frame.
  */
  var current   = 0;
  var startTime = null;

  function tick(timestamp) {
    if (!startTime) startTime = timestamp;

    var t      = Math.min((timestamp - startTime) / DURATION, 1);
    var eased  = easeOutCubic(t);

    /* Text: clip-path inset top 100% → 0%
       inset(top right bottom left)
       As top inset shrinks, visible area grows from the bottom upward */
    var topInset = (1 - eased) * 100;
    brandEl.style.clipPath = 'inset(' + topInset + '% 0 0 0)';

    /* Percentage counter */
    var value = Math.round(eased * 100);
    if (value !== current) {
      current = value;
      numEl.textContent = current;
    }

    if (t < 1) {
      requestAnimationFrame(tick);
    } else {
      brandEl.style.clipPath = 'inset(0% 0 0 0)';
      numEl.textContent = '100';
      setTimeout(exitLoader, HOLD);
    }
  }

  requestAnimationFrame(tick);

  /* ── Exit sequence ── */
  function exitLoader() {
    // 1. Percentage fades + drifts right
    percentEl.classList.remove('visible');
    percentEl.classList.add('fade-out');

    // 2. Loader (with text inside) slides off the top
    setTimeout(function () {
      loader.classList.add('exit');
    }, 280);

    // 3. Reveal main content as curtain lifts
    setTimeout(function () {
      if (mainContent) {
        mainContent.style.transition = 'opacity 0.85s ease, transform 0.85s ease';
        mainContent.style.opacity    = '1';
        mainContent.style.transform  = 'translateY(0)';
      }
    }, 650);

    // 4. Remove loader from DOM after animation completes
    setTimeout(function () {
      loader.style.display = 'none';
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }, 1600);
  }

})();
