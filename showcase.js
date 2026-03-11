/**
 * SHOWCASE — Open the Door
 *
 * Cinematic film panel system.
 * Navigation: page scroll (snap) · keyboard · drag
 * Entrance: triggered after loader reveals #main-content.
 *
 * ─────────────────────────────────────────────────────────────────────
 * TO ADD A FILM: copy any entry in the FILMS array and fill the fields.
 * The component is fully data-driven — no other changes needed.
 * ─────────────────────────────────────────────────────────────────────
 */

(function () {
  'use strict';


  /* ═══════════════════════════════════════════════════════════════════
     FILM DATA
     ─────────────────────────────────────────────────────────────────
     title    : Array of strings — one element per visual line.
     label    : Short category label (shown above title + in table).
     director : Director name for the metadata table.
     year     : Four-digit year string.
     duration : Runtime string, e.g. '1h 52m' or '28m'.
     href     : Destination URL for the Explore button.
     image    : Path to your film image (relative to index.html).
                Leave empty ('') to use the CSS gradient fallback.
     gradient : CSS gradient used when no image is provided.
     award    : { year: string, lines: string[] } — festival info top-left.
     reviews  : Array of { source, stars, quote } — right-side column.
  ═══════════════════════════════════════════════════════════════════ */

  var FILMS = [
    {
      id:       'louis-culture',
      title:    ['Louis', 'Culture'],
      label:    'Music Film',
      director: 'Open the Door',
      year:     '2024',
      duration: '7m',
      href:     'film.html?id=louis-culture',
      image:    '',   /* ← set to e.g. 'images/louis-culture.jpg' */
      gradient: [
        'linear-gradient(160deg,',
        '  #050505 0%,',
        '  #111111 30%,',
        '  #0a0a0a 65%,',
        '  #020202 100%',
        ')'
      ].join('\n'),
      award: {
        year:  '2024',
        lines: ['Music Film', 'East London']
      },
      reviews: [
        { source: 'Clash Magazine', stars: '★★★★★', quote: 'Raw and\nimmediate' },
        { source: 'Dazed',          stars: '★★★★',  quote: 'Visually\nstunning' },
      ],
    },
    {
      id:       'whisper-of-embers',
      title:    ['Whisper', 'of Embers'],
      label:    'Feature Film',
      director: 'Sofia Andersson',
      year:     '2023',
      duration: '1h 52m',
      href:     'film.html?id=whisper-of-embers',
      image:    '',   /* ← set to e.g. 'images/film-1.jpg' */
      gradient: [
        'linear-gradient(160deg,',
        '  #0e0400 0%,',
        '  #2c1100 28%,',
        '  #3d1a04 55%,',
        '  #1a0800 78%,',
        '  #0a0000 100%',
        ')'
      ].join('\n'),
      award: {
        year:  '2023',
        lines: ['Cannes Film Festival', 'Official Selection']
      },
      reviews: [
        { source: 'Variety',      stars: '★★★★★', quote: 'Haunting\nand luminous' },
        { source: 'The Guardian', stars: '★★★★',  quote: 'A searing\ndebut' },
      ],
    },
    {
      id:       'still-waters',
      title:    ['Still', 'Waters'],
      label:    'Short Film',
      director: 'Lena Morel',
      year:     '2022',
      duration: '28m',
      href:     'film.html?id=still-waters',
      image:    '',   /* ← set to e.g. 'images/film-2.jpg' */
      gradient: [
        'linear-gradient(160deg,',
        '  #000b14 0%,',
        '  #001a2e 28%,',
        '  #02203a 55%,',
        '  #001020 78%,',
        '  #000810 100%',
        ')'
      ].join('\n'),
      award: {
        year:  '2022',
        lines: ['Sundance Film Festival', 'Short Film Award']
      },
      reviews: [
        { source: 'IndieWire',    stars: '★★★★★', quote: 'Quietly\ndevastating' },
        { source: 'Screen Daily', stars: '★★★★',  quote: 'Masterful\nrestraint' },
      ],
    },

    /* ── Add a third film here when ready ─────────────────────────
    {
      id:       'into-the-light',
      title:    ['Into', 'the Light'],
      label:    'Documentary',
      director: 'Marc Fontaine',
      year:     '2024',
      duration: '1h 10m',
      href:     '#',
      image:    '',
      gradient: [
        'linear-gradient(160deg,',
        '  #060010 0%,',
        '  #14002e 35%,',
        '  #1c0040 60%,',
        '  #0a0020 80%,',
        '  #050010 100%',
        ')'
      ].join('\n'),
      award: {
        year:  '2024',
        lines: ['Berlin International', 'Film Festival']
      },
      reviews: [
        { source: 'Le Monde',       stars: '★★★★★', quote: 'Visionary\ncinema' },
        { source: 'Sight & Sound',  stars: '★★★★',  quote: 'Deeply\nmoved' },
      ],
    },
    ─────────────────────────────────────────────────────────────── */
  ];


  /* ═══════════════════════════════════════════════════════════════════
     CONFIG
  ═══════════════════════════════════════════════════════════════════ */

  var TRANSITION_LOCK_MS = 1600;  /* Lock navigation during slide transition  */
  var DRAG_THRESHOLD_PX  = 80;   /* Min drag distance to trigger navigation   */
  var PARALLAX_X_PX      = 14;   /* Max horizontal parallax offset on bg      */
  var PARALLAX_Y_PX      = 8;    /* Max vertical parallax offset on bg        */


  /* ═══════════════════════════════════════════════════════════════════
     STATE
  ═══════════════════════════════════════════════════════════════════ */

  var currentIndex    = 0;
  var isTransitioning = false;

  /* Cached DOM references (populated in cacheEls) */
  var container, slideEls, scrollStage;


  /* ═══════════════════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════════════════ */

  function init() {
    container = document.getElementById('showcase');
    if (!container) return;

    buildDOM();
    buildScrollPages();
    cacheEls();
    bindEvents();

    /* Expose public API for header.js and any future modules */
    window.showcaseAPI = { films: FILMS, goTo: goTo };

    /*
     * Entrance timing:
     * Wait for #main-content's opacity transition to complete
     * (fired by the loader's exit sequence) before activating
     * the first slide. This ensures the bg zoom + info stagger
     * play as the page fully reveals — not before.
     */
    waitForReveal(function () {
      /* Reset scroll position in case the browser restored it */
      if (scrollStage) scrollStage.scrollTop = 0;
      activateSlide(0);
    });
  }

  /**
   * Wait until the loader has revealed #main-content, then call cb.
   * Falls back to immediate if #main-content is already visible or absent.
   */
  function waitForReveal(cb) {
    var main = document.getElementById('main-content');

    if (!main) { cb(); return; }

    /* Already visible — no loader, or loader already done */
    var computedOpacity = parseFloat(window.getComputedStyle(main).opacity);
    if (computedOpacity > 0.5) { cb(); return; }

    main.addEventListener('transitionend', function handler(e) {
      if (e.target === main && e.propertyName === 'opacity') {
        main.removeEventListener('transitionend', handler);
        cb();
      }
    });
  }


  /* ═══════════════════════════════════════════════════════════════════
     DOM BUILDER
     Generates the film frame and all slides.
  ═══════════════════════════════════════════════════════════════════ */

  function buildDOM() {
    var html = '';

    /* ── Film frame (rounded corners, clips bg images) ───────────── */
    html += '<div class="showcase__frame">';
    html +=   '<div class="showcase__slides">';

    FILMS.forEach(function (film, i) {
      var bgStyle = film.image
        ? 'background-image:url("' + escAttr(film.image) + '");background-color:#000;'
        : 'background:' + film.gradient + ';';

      html += '<div class="showcase__slide" data-index="' + i + '">';

      /* Background image / gradient */
      html +=   '<div class="showcase__bg" style="' + bgStyle + '"></div>';

      /* Vignette overlays */
      html +=   '<div class="showcase__vignette"></div>';

      /* Award — top left */
      html +=   '<div class="showcase__award">';
      html +=     '<span class="showcase__award-year">' + escHtml(film.award.year) + '</span>';
      html +=     '<div class="showcase__award-event">';
      film.award.lines.forEach(function (line) {
        html +=   '<span>' + escHtml(line) + '</span>';
      });
      html +=     '</div>';
      html +=   '</div>';

      /* Reviews — right side */
      html +=   '<div class="showcase__reviews">';
      film.reviews.forEach(function (review) {
        html +=   '<div class="showcase__review">';
        html +=     '<span class="showcase__review-source">' + escHtml(review.source) + '</span>';
        html +=     '<span class="showcase__review-stars">'  + escHtml(review.stars)  + '</span>';
        html +=     '<span class="showcase__review-quote">'  + escHtml(review.quote)  + '</span>';
        html +=   '</div>';
      });
      html +=   '</div>';

      /* Info — bottom left */
      html +=   '<div class="showcase__info">';
      html +=     '<p class="showcase__label">' + escHtml(film.label) + '</p>';

      /* Film title (staggered lines) */
      html +=     '<h2 class="showcase__title">';
      film.title.forEach(function (line) {
        html +=   '<span class="showcase__title-line">' + escHtml(line) + '</span>';
      });
      html +=     '</h2>';

      /* Metadata table */
      html +=     '<div class="showcase__table">';
      html +=       '<div class="showcase__table-row">';
      html +=         '<span class="showcase__table-key">Director</span>';
      html +=         '<span class="showcase__table-val">' + escHtml(film.director) + '</span>';
      html +=       '</div>';
      html +=       '<div class="showcase__table-row">';
      html +=         '<span class="showcase__table-key">Year</span>';
      html +=         '<span class="showcase__table-val">' + escHtml(film.year) + '</span>';
      html +=       '</div>';
      html +=       '<div class="showcase__table-row">';
      html +=         '<span class="showcase__table-key">Category</span>';
      html +=         '<span class="showcase__table-val">' + escHtml(film.label) + '</span>';
      html +=       '</div>';
      html +=     '</div>'; /* .showcase__table */

      html +=   '</div>'; /* .showcase__info */

      /* CTA — bottom right (cinema ticket style) */
      html +=   '<a href="' + escAttr(film.href) + '" class="showcase__cta">';
      html +=     '<span class="showcase__cta-label">Explore</span>';
      html +=     '<span class="showcase__cta-stub" aria-hidden="true">&#8594;</span>';
      html +=   '</a>';

      html += '</div>'; /* .showcase__slide */
    });

    html +=   '</div>'; /* .showcase__slides */
    html += '</div>';   /* .showcase__frame  */

    container.innerHTML = html;
  }


  /* ═══════════════════════════════════════════════════════════════════
     SCROLL STAGE
     Appends one ghost .scroll-film-page div per film after the first.
     These invisible 100vh blocks are the scroll-snap targets for
     films 1..N. Film 0 snaps to the showcase itself (top of stage).
  ═══════════════════════════════════════════════════════════════════ */

  function buildScrollPages() {
    scrollStage = document.getElementById('scroll-stage');
    if (!scrollStage) return;

    var frag = document.createDocumentFragment();
    for (var i = 1; i < FILMS.length; i++) {
      var page = document.createElement('div');
      page.className = 'scroll-film-page';
      page.setAttribute('data-film-index', String(i));
      frag.appendChild(page);
    }
    scrollStage.appendChild(frag);
  }


  /* ═══════════════════════════════════════════════════════════════════
     CACHE
  ═══════════════════════════════════════════════════════════════════ */

  function cacheEls() {
    slideEls    = container.querySelectorAll('.showcase__slide');
    scrollStage = scrollStage || document.getElementById('scroll-stage');
  }


  /* ═══════════════════════════════════════════════════════════════════
     NAVIGATION
  ═══════════════════════════════════════════════════════════════════ */

  function activateSlide(index) {
    currentIndex = wrap(index);

    slideEls.forEach(function (el, i) {
      el.classList.toggle('is-active', i === currentIndex);
    });

    /* Notify the header (and any other listeners) which film is now active */
    document.dispatchEvent(new CustomEvent('showcase:filmchange', {
      detail: { index: currentIndex, film: FILMS[currentIndex] }
    }));
  }

  /**
   * Navigate to a film by index.
   * Scrolls the stage (smooth) so scroll position stays in sync.
   * Called by: header dropdown, keyboard, drag, scroll listener.
   */
  function goTo(index) {
    index = wrap(index);
    if (isTransitioning || index === currentIndex) return;

    isTransitioning = true;
    activateSlide(index);
    clearParallax();

    /* Sync the stage scroll position (no-op if already at target) */
    if (scrollStage) {
      scrollStage.scrollTo({
        top:      index * window.innerHeight,
        behavior: 'smooth'
      });
    }

    setTimeout(function () {
      isTransitioning = false;
    }, TRANSITION_LOCK_MS);
  }

  function next() { goTo(currentIndex + 1); }
  function prev() { goTo(currentIndex - 1); }

  function wrap(i) {
    return ((i % FILMS.length) + FILMS.length) % FILMS.length;
  }


  /* ═══════════════════════════════════════════════════════════════════
     EVENT BINDING
  ═══════════════════════════════════════════════════════════════════ */

  function bindEvents() {
    /*
     * Scroll stage — primary navigation driver.
     * Native scroll + snap moves between films; JS maps the
     * settled scroll position to a film index and calls goTo().
     */
    if (scrollStage) {
      scrollStage.addEventListener('scroll', onStageScroll, { passive: true });
    }

    /* Keyboard */
    document.addEventListener('keydown', onKeyDown);

    /* Pointer drag (horizontal) */
    bindDrag();

    /* Parallax on mouse move */
    container.addEventListener('mousemove', onMouseMove);

    /* Reset parallax when mouse leaves */
    container.addEventListener('mouseleave', clearParallax);
  }


  /* ── Stage scroll ─────────────────────────────────────────────── */
  /*
   * Maps the stage's scrollTop to a film index.
   * Each film occupies exactly window.innerHeight of scroll distance.
   * Called on every scroll event (passive); does nothing during a
   * JS-initiated scroll (isTransitioning guards against re-entry).
   */

  function onStageScroll() {
    if (isTransitioning || !scrollStage) return;

    var index = Math.round(scrollStage.scrollTop / window.innerHeight);
    index = wrap(index);

    if (index !== currentIndex) {
      isTransitioning = true;
      activateSlide(index);
      clearParallax();
      setTimeout(function () {
        isTransitioning = false;
      }, TRANSITION_LOCK_MS);
    }
  }


  /* ── Keyboard ─────────────────────────────────────────────────── */

  function onKeyDown(e) {
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        e.preventDefault();
        next();
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        e.preventDefault();
        prev();
        break;
    }
  }


  /* ── Pointer drag ─────────────────────────────────────────────── */

  var drag = { active: false, startX: 0, lastX: 0 };

  function bindDrag() {
    container.addEventListener('pointerdown', function (e) {
      if (e.button !== 0) return;
      /*
       * If the pointer lands on an interactive element (link, button)
       * skip drag setup entirely so the element handles its own click.
       * setPointerCapture would otherwise steal the click event away
       * from the target before it can navigate.
       */
      if (e.target.closest('a, button')) return;
      drag.active = true;
      drag.startX = e.clientX;
      drag.lastX  = e.clientX;
      container.classList.add('is-dragging');
      container.setPointerCapture(e.pointerId);
    });

    container.addEventListener('pointermove', function (e) {
      if (!drag.active) return;
      drag.lastX = e.clientX;
    });

    container.addEventListener('pointerup', function () {
      if (!drag.active) return;
      drag.active = false;
      container.classList.remove('is-dragging');

      var delta = drag.lastX - drag.startX;
      if (Math.abs(delta) >= DRAG_THRESHOLD_PX) {
        if (delta < 0) next();
        else           prev();
      }
    });

    container.addEventListener('pointercancel', function () {
      drag.active = false;
      container.classList.remove('is-dragging');
    });
  }


  /* ── Parallax ─────────────────────────────────────────────────── */
  /*
   * On mouse move, the active slide's background shifts slightly
   * opposite to the cursor, creating a subtle depth effect.
   * Uses rAF throttling to avoid excessive DOM writes.
   */

  var parallaxFrame = null;

  function onMouseMove(e) {
    if (parallaxFrame) return;
    parallaxFrame = requestAnimationFrame(function () {
      parallaxFrame = null;
      applyParallax(e.clientX, e.clientY);
    });
  }

  function applyParallax(mouseX, mouseY) {
    if (isTransitioning) return;

    var slide = slideEls[currentIndex];
    if (!slide) return;

    var bg = slide.querySelector('.showcase__bg');
    if (!bg) return;

    var cx = window.innerWidth  / 2;
    var cy = window.innerHeight / 2;

    /* Invert offsets so bg moves opposite to the cursor (parallax depth) */
    var tx = ((mouseX - cx) / cx) * -PARALLAX_X_PX;
    var ty = ((mouseY - cy) / cy) * -PARALLAX_Y_PX;

    /*
     * Preserve the scale set by CSS (.is-active .showcase__bg → scale 1.0).
     * Inline style overrides the CSS transition value, so we must include
     * scale(1.0) here to keep the final state correct.
     */
    bg.style.transform = 'scale(1.0) translate(' + tx + 'px, ' + ty + 'px)';
  }

  function clearParallax() {
    slideEls.forEach(function (slide) {
      var bg = slide.querySelector('.showcase__bg');
      if (bg) bg.style.transform = '';
    });
  }


  /* ═══════════════════════════════════════════════════════════════════
     UTILITIES
  ═══════════════════════════════════════════════════════════════════ */

  /* Minimal HTML escaping for user-supplied film data */
  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escAttr(str) {
    return String(str).replace(/"/g, '&quot;');
  }


  /* ═══════════════════════════════════════════════════════════════════
     BOOT
  ═══════════════════════════════════════════════════════════════════ */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
