/**
 * FILM DETAIL PAGE — Open the Door
 *
 * Full-screen trailer player.
 * ─────────────────────────────────────────────────────────────────────
 * State machine:
 *   preview  →  autoplay muted, custom cursor shows (PLAY)
 *   active   →  playing with sound, cursor shows (PAUSE)
 *   paused   →  paused,            cursor shows (PLAY)
 * ─────────────────────────────────────────────────────────────────────
 * URL:  film.html?id=<film-id>
 * ─────────────────────────────────────────────────────────────────────
 * TO ADD A FILM: copy any entry in the FILMS array below and fill
 * the `video` field with the path to your MP4/WebM file.
 * ─────────────────────────────────────────────────────────────────────
 */

(function () {
  'use strict';


  /* ═══════════════════════════════════════════════════════════════════
     FILM DATA
     Mirror the IDs from showcase.js.  Add `video` and `synopsis`.
     Leave `video: ''` for films that have no file yet — a gradient
     fallback will be shown instead.
  ═══════════════════════════════════════════════════════════════════ */

  var FILMS = [
    {
      id:       'louis-culture',
      title:    'Louis Culture',
      subtitle: '7AM',
      label:    'Music Film',
      director: 'Open the Door',
      year:     '2024',
      duration: '7m',
      /* ↓ Set this to your actual video file path */
      video:    '',        /* e.g. 'videos/louis-culture-7am.mp4' */
      poster:   '',        /* e.g. 'images/louis-culture-poster.jpg' */
      synopsis: 'A cinematic portrait of Louis Culture, captured at dawn across East London.',
    },
    {
      id:       'whisper-of-embers',
      title:    'Whisper of Embers',
      subtitle: '',
      label:    'Feature Film',
      director: 'Sofia Andersson',
      year:     '2023',
      duration: '1h 52m',
      video:    '',
      poster:   '',
      synopsis: 'A haunting journey through loss and memory. Official Selection, Cannes 2023.',
    },
    {
      id:       'still-waters',
      title:    'Still Waters',
      subtitle: '',
      label:    'Short Film',
      director: 'Lena Morel',
      year:     '2022',
      duration: '28m',
      video:    '',
      poster:   '',
      synopsis: 'Quietly devastating. A meditation on solitude and the passage of time.',
    },
  ];


  /* ═══════════════════════════════════════════════════════════════════
     STATE
  ═══════════════════════════════════════════════════════════════════ */

  var film     = null;       /* Active film object                    */
  var state    = 'preview';  /* 'preview' | 'active' | 'paused'       */
  var isMuted  = false;      /* Sound state once in active/paused mode */
  var infoOpen = false;      /* Whether the info panel is showing      */


  /* ═══════════════════════════════════════════════════════════════════
     DOM REFERENCES
  ═══════════════════════════════════════════════════════════════════ */

  var videoEl, stageEl;
  var cursorEl, cursorLabelEl;
  var backEl;
  var titleMainEl, titleMetaEl;
  var ctrlInfo, ctrlMute, ctrlFullscreen;
  var bottomControlsEl;
  var progressTrackEl, progressFillEl;
  var infoPanelEl, backdropEl, infoCloseEl, infoBodyEl;


  /* ═══════════════════════════════════════════════════════════════════
     CUSTOM CURSOR
     Smooth follow via lerp inside a rAF loop.
     The cursor is positioned at (0,0) in CSS;
     JS drives transform: translate(x, y).
  ═══════════════════════════════════════════════════════════════════ */

  var curX = 0;
  var curY = 0;
  var tarX = 0;
  var tarY = 0;
  var LERP = 0.10; /* Lower = smoother/slower follow */

  function initCursor() {
    /* Place cursor at center on load so it doesn't sweep from (0,0) */
    tarX = curX = window.innerWidth  / 2;
    tarY = curY = window.innerHeight / 2;
    setCursorPos(curX, curY);

    document.addEventListener('mousemove', function (e) {
      tarX = e.clientX;
      tarY = e.clientY;
    });

    document.addEventListener('mouseleave', function () {
      cursorEl.classList.add('is-hidden');
    });

    document.addEventListener('mouseenter', function () {
      cursorEl.classList.remove('is-hidden');
    });

    tickCursor();
  }

  function tickCursor() {
    curX += (tarX - curX) * LERP;
    curY += (tarY - curY) * LERP;
    setCursorPos(curX, curY);
    requestAnimationFrame(tickCursor);
  }

  function setCursorPos(x, y) {
    cursorEl.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
  }

  function setCursorLabel(text) {
    cursorLabelEl.textContent = text;
  }


  /* ═══════════════════════════════════════════════════════════════════
     FILM RESOLVE
     Reads ?id= from the URL, falls back to the first film.
  ═══════════════════════════════════════════════════════════════════ */

  function resolveFilm() {
    var params = new URLSearchParams(window.location.search);
    var id     = params.get('id') || '';
    film = null;

    for (var i = 0; i < FILMS.length; i++) {
      if (FILMS[i].id === id) { film = FILMS[i]; break; }
    }

    if (!film) film = FILMS[0];
  }


  /* ═══════════════════════════════════════════════════════════════════
     POPULATE UI
  ═══════════════════════════════════════════════════════════════════ */

  function populateUI() {
    /* Browser tab */
    document.title = film.title + ' — Open the Door';

    /* Title block */
    titleMainEl.textContent = film.title;
    titleMetaEl.textContent = [
      film.subtitle,
      film.label,
      film.year,
      film.duration,
    ].filter(Boolean).join(' · ');

    /* Video */
    if (film.video) {
      if (film.poster) videoEl.poster = film.poster;
      videoEl.src = film.video;
    } else {
      /*
       * No video file yet — show a very dark gradient on the stage
       * so the page still looks intentional.
       */
      stageEl.style.background =
        'linear-gradient(160deg, #050505 0%, #111 30%, #0a0a0a 65%, #020202 100%)';
    }

    /* Info panel content */
    buildInfoPanel();
    cacheInfoClose();

    /* Entrance — stagger title lines in on next paint */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        titleMainEl.classList.add('is-visible');
        titleMetaEl.classList.add('is-visible');
      });
    });
  }

  function buildInfoPanel() {
    /*
     * TO UPDATE CONTACT INFO: edit the CONTACT object below.
     */
    var CONTACT = {
      email:     'hello@openthedoor.com',
      instagram: '@openthedoor',
    };

    var details = [
      { key: 'Year',     val: film.year     },
      { key: 'Duration', val: film.duration },
      { key: 'Director', val: film.director },
      { key: 'Category', val: film.label    },
    ];

    var year = new Date().getFullYear();
    var html = '';

    /* ── Header row ────────────────────────────────────────── */
    html += '<div class="info-header">';
    html +=   '<div class="info-brand">';
    html +=     '<span class="info-brand-name">Open the Door</span>';
    html +=     '<span class="info-brand-sub">Film Production</span>';
    html +=   '</div>';
    html +=   '<button id="info-close" aria-label="Close panel">Close</button>';
    html += '</div>';

    /* ── Two-column body ───────────────────────────────────── */
    html += '<div class="info-cols">';

    /* Left: large film title + bio */
    html +=   '<div class="info-col-left">';
    if (film.subtitle) {
      html +=   '<span class="info-film-subtitle">' + escHtml(film.subtitle) + '</span>';
    }
    html +=   '<h2 class="info-film-title">' + escHtml(film.title) + '</h2>';
    if (film.synopsis) {
      html +=   '<p class="info-bio">' + escHtml(film.synopsis) + '</p>';
    }
    html +=   '</div>';

    /* Right: Contact + Film Details */
    html +=   '<div class="info-col-right">';

    /* Contact */
    html +=     '<div class="info-section">';
    html +=       '<span class="info-section-label">Contact</span>';
    html +=       '<div class="info-section-links">';
    html +=         '<a class="info-section-link" href="mailto:' + escAttr(CONTACT.email) + '">' + escHtml(CONTACT.email) + '</a>';
    html +=         '<span class="info-section-link">' + escHtml(CONTACT.instagram) + '</span>';
    html +=       '</div>';
    html +=     '</div>';

    /* Film Details */
    html +=     '<div class="info-section">';
    html +=       '<span class="info-section-label">Film Details</span>';
    html +=       '<div class="info-details">';
    details.forEach(function (row) {
      html +=       '<div class="info-detail-row">';
      html +=         '<span class="info-detail-key">' + escHtml(row.key) + '</span>';
      html +=         '<span class="info-detail-val">' + escHtml(row.val) + '</span>';
      html +=       '</div>';
    });
    html +=       '</div>';
    html +=     '</div>';

    html +=   '</div>'; /* .info-col-right */
    html += '</div>';   /* .info-cols */

    /* ── Footer ────────────────────────────────────────────── */
    html += '<p class="info-footer">&copy; ' + year + ' Open the Door. All rights reserved.</p>';

    infoBodyEl.innerHTML = html;
  }

  function escAttr(str) {
    return String(str).replace(/"/g, '&quot;');
  }


  /* ═══════════════════════════════════════════════════════════════════
     VIDEO STATE MACHINE
  ═══════════════════════════════════════════════════════════════════ */

  /**
   * Preview → Active.
   * Unmutes the video and attempts to play it with sound.
   * If the browser blocks audio, we degrade gracefully (stay muted).
   */
  function enterActive() {
    state   = 'active';
    isMuted = false;

    videoEl.muted = false;

    var playPromise = videoEl.play();
    if (playPromise !== undefined) {
      playPromise.catch(function () {
        /* Autoplay with sound blocked — keep muted and note it */
        videoEl.muted = true;
        isMuted = true;
        syncMuteButton();
      });
    }

    showControls();
    setCursorLabel('(PAUSE)');
    syncMuteButton();
  }

  /** Active → Paused */
  function enterPaused() {
    state = 'paused';
    videoEl.pause();
    setCursorLabel('(PLAY)');
  }

  /** Paused → Active (resume) */
  function enterResume() {
    state = 'active';
    videoEl.play();
    setCursorLabel('(PAUSE)');
  }

  /** Called on click of the video stage */
  function onStageClick() {
    /* Don't accidentally toggle when the info panel is layered on top */
    if (infoOpen) return;

    if (state === 'preview') {
      enterActive();
    } else if (state === 'active') {
      enterPaused();
    } else {
      /* state === 'paused' */
      enterResume();
    }
  }

  function showControls() {
    bottomControlsEl.classList.add('is-visible');
    progressTrackEl.classList.add('is-visible');
  }


  /* ═══════════════════════════════════════════════════════════════════
     CONTROLS
  ═══════════════════════════════════════════════════════════════════ */

  function syncMuteButton() {
    ctrlMute.textContent = isMuted ? 'Unmute' : 'Mute';
  }

  function toggleMute() {
    isMuted       = !isMuted;
    videoEl.muted = isMuted;
    syncMuteButton();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      var req = videoEl.requestFullscreen || videoEl.webkitRequestFullscreen;
      if (req) req.call(videoEl);
    } else {
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
    }
  }

  function openInfo() {
    infoOpen = true;
    infoPanelEl.classList.add('is-open');
    infoPanelEl.setAttribute('aria-hidden', 'false');
    backdropEl.classList.add('is-visible');
  }

  function closeInfo() {
    infoOpen = false;
    infoPanelEl.classList.remove('is-open');
    infoPanelEl.setAttribute('aria-hidden', 'true');
    backdropEl.classList.remove('is-visible');
    /* Restore label to match current play state */
    setCursorLabel(state === 'active' ? '(PAUSE)' : '(PLAY)');
  }


  /* ═══════════════════════════════════════════════════════════════════
     PROGRESS BAR
  ═══════════════════════════════════════════════════════════════════ */

  function onTimeUpdate() {
    if (!videoEl.duration) return;
    var pct = (videoEl.currentTime / videoEl.duration) * 100;
    progressFillEl.style.width = pct + '%';
  }


  /* ═══════════════════════════════════════════════════════════════════
     CURSOR CONTEXT — elements that override the default label
  ═══════════════════════════════════════════════════════════════════ */

  /**
   * On certain elements (back link, info panel, controls) the cursor
   * label should be empty so it doesn't distract from the element's
   * own purpose.  We attach enter/leave listeners to those elements.
   */
  function bindCursorContexts() {
    var quietEls = [backEl, ctrlInfo, ctrlMute, ctrlFullscreen, infoCloseEl, infoPanelEl, backdropEl];

    quietEls.forEach(function (el) {
      if (!el) return;
      el.addEventListener('mouseenter', function () { setCursorLabel(''); });
      el.addEventListener('mouseleave', function () {
        if (infoOpen) return; /* cursor stays blank while panel is open */
        setCursorLabel(state === 'active' ? '(PAUSE)' : '(PLAY)');
      });
    });
  }


  /* ═══════════════════════════════════════════════════════════════════
     EVENT BINDING
  ═══════════════════════════════════════════════════════════════════ */

  function bindEvents() {
    /*
     * Stage click — play / pause toggle.
     * Guard: only fire when the click target is the video or the stage
     * itself (not a UI button that happens to be layered above it).
     * This prevents the stage handler from eating clicks meant for
     * INFO / MUTE / FULLSCREEN / BACK which are fixed siblings in the DOM.
     */
    stageEl.addEventListener('click', function (e) {
      var isUIHit = e.target.closest(
        '#film-back, #ctrl-info, #film-bottom-controls, ' +
        '#film-info-panel, #film-backdrop, #info-close'
      );
      if (isUIHit) return;
      onStageClick();
    });

    /* Controls */
    ctrlInfo.addEventListener('click', function (e) {
      e.stopPropagation();
      openInfo();
    });

    ctrlMute.addEventListener('click', function (e) {
      e.stopPropagation();
      if (state !== 'preview') toggleMute();
    });

    ctrlFullscreen.addEventListener('click', function (e) {
      e.stopPropagation();
      toggleFullscreen();
    });

    /* Info panel close */
    infoCloseEl.addEventListener('click', function (e) {
      e.stopPropagation();
      closeInfo();
    });

    backdropEl.addEventListener('click', closeInfo);

    /* Progress */
    videoEl.addEventListener('timeupdate', onTimeUpdate);

    /* Keyboard shortcuts */
    document.addEventListener('keydown', function (e) {
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          onStageClick();
          break;
        case 'm':
          if (state !== 'preview') { e.preventDefault(); toggleMute(); }
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'i':
          e.preventDefault();
          if (infoOpen) closeInfo(); else openInfo();
          break;
        case 'Escape':
          if (infoOpen) closeInfo();
          break;
      }
    });
  }


  /* ═══════════════════════════════════════════════════════════════════
     DOM CACHE
  ═══════════════════════════════════════════════════════════════════ */

  function cacheEls() {
    videoEl          = document.getElementById('film-video');
    stageEl          = document.getElementById('film-stage');
    cursorEl         = document.getElementById('film-cursor');
    cursorLabelEl    = document.getElementById('film-cursor-label');
    backEl           = document.getElementById('film-back');
    titleMainEl      = document.getElementById('film-title-main');
    titleMetaEl      = document.getElementById('film-title-meta');
    ctrlInfo         = document.getElementById('ctrl-info');
    ctrlMute         = document.getElementById('ctrl-mute');
    ctrlFullscreen   = document.getElementById('ctrl-fullscreen');
    bottomControlsEl = document.getElementById('film-bottom-controls');
    progressTrackEl  = document.getElementById('film-progress-track');
    progressFillEl   = document.getElementById('film-progress-fill');
    infoPanelEl      = document.getElementById('film-info-panel');
    backdropEl       = document.getElementById('film-backdrop');
    infoBodyEl       = document.getElementById('info-body');
    /* infoCloseEl is rendered by buildInfoPanel() — cached in populateUI() */
  }

  function cacheInfoClose() {
    infoCloseEl = document.getElementById('info-close');
  }


  /* ═══════════════════════════════════════════════════════════════════
     UTILITIES
  ═══════════════════════════════════════════════════════════════════ */

  function escHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }


  /* ═══════════════════════════════════════════════════════════════════
     INIT
  ═══════════════════════════════════════════════════════════════════ */

  function init() {
    cacheEls();
    resolveFilm();
    initCursor();
    populateUI();
    bindEvents();
    bindCursorContexts();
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
