/**
 * SITE HEADER — Open the Door
 *
 * Manages the brand mark and film ticket selector in the fixed header.
 *
 * Depends on showcase.js exposing window.showcaseAPI (films array + goTo).
 * Listens for 'showcase:filmchange' custom events to sync the ticket.
 */

(function () {
  'use strict';


  /* ── DOM references ──────────────────────────────────────────── */
  var selector;       /* <button> that opens the dropdown            */
  var thumbEl;        /* thumbnail square in the ticket              */
  var titleEl;        /* film title text in the ticket               */
  var labelEl;        /* category cell in the meta row               */
  var yearEl;         /* year cell in the meta row                   */
  var durationEl;     /* duration cell in the meta row               */
  var dropdown;       /* the dropdown panel                          */

  var isOpen = false;


  /* ── Init ───────────────────────────────────────────────────── */

  function init() {
    /*
     * showcase.js runs first (script order in index.html) and sets
     * window.showcaseAPI synchronously inside its DOMContentLoaded
     * handler. By the time this handler runs, the API is ready.
     */
    if (!window.showcaseAPI) {
      /* Safety fallback: retry once after a tick */
      setTimeout(init, 80);
      return;
    }

    cacheEls();
    buildDropdown();
    bindEvents();

    /* Set initial ticket state from first film */
    updateTicket(0, window.showcaseAPI.films[0]);
  }


  /* ── Cache DOM references ────────────────────────────────────── */

  function cacheEls() {
    selector   = document.getElementById('ticket-selector');
    thumbEl    = document.getElementById('ticket-thumb');
    titleEl    = document.getElementById('ticket-title');
    labelEl    = document.getElementById('ticket-label');
    yearEl     = document.getElementById('ticket-year');
    durationEl = document.getElementById('ticket-duration');
    dropdown   = document.getElementById('ticket-dropdown');
  }


  /* ── Dropdown builder ────────────────────────────────────────── */

  function buildDropdown() {
    var films = window.showcaseAPI.films;
    var html  = '';

    films.forEach(function (film, i) {
      var bgStyle = film.image
        ? 'background-image:url("' + escAttr(film.image) + '");'
        : 'background:' + film.gradient + ';';

      html += '<button class="site-header__dropdown-item" data-goto="' + i + '">';
      html +=   '<div class="site-header__dropdown-thumb" style="' + bgStyle + '"></div>';
      html +=   '<div class="site-header__dropdown-info">';
      html +=     '<span class="site-header__dropdown-title">' + escHtml(film.title.join(' ')) + '</span>';
      html +=     '<span class="site-header__dropdown-meta">'  + escHtml(film.label) + ' &middot; ' + escHtml(film.year) + ' &middot; ' + escHtml(film.duration) + '</span>';
      html +=   '</div>';
      html +=   '<span class="site-header__dropdown-dot" aria-hidden="true"></span>';
      html += '</button>';
    });

    dropdown.innerHTML = html;

    /* Bind click handlers on dropdown items */
    dropdown.querySelectorAll('.site-header__dropdown-item').forEach(function (item) {
      item.addEventListener('click', function () {
        var idx = parseInt(item.getAttribute('data-goto'), 10);
        window.showcaseAPI.goTo(idx);
        close();
      });
    });
  }


  /* ── Update ticket display ───────────────────────────────────── */

  function updateTicket(index, film) {
    /* Thumbnail */
    if (film.image) {
      thumbEl.style.background         = '#2e2a20';
      thumbEl.style.backgroundImage    = 'url("' + escAttr(film.image) + '")';
      thumbEl.style.backgroundSize     = 'cover';
      thumbEl.style.backgroundPosition = 'center';
    } else {
      thumbEl.style.background      = film.gradient;
      thumbEl.style.backgroundImage = '';
    }

    /* Text */
    titleEl.textContent    = film.title.join(' ');
    labelEl.textContent    = film.label;
    yearEl.textContent     = film.year;
    durationEl.textContent = film.duration;

    /* Sync active state in dropdown */
    if (dropdown) {
      dropdown.querySelectorAll('.site-header__dropdown-item').forEach(function (item, i) {
        item.classList.toggle('is-active', i === index);
      });
    }
  }


  /* ── Dropdown open / close ───────────────────────────────────── */

  function open() {
    isOpen = true;
    dropdown.classList.add('is-open');
    dropdown.setAttribute('aria-hidden', 'false');
    selector.setAttribute('aria-expanded', 'true');
  }

  function close() {
    isOpen = false;
    dropdown.classList.remove('is-open');
    dropdown.setAttribute('aria-hidden', 'true');
    selector.setAttribute('aria-expanded', 'false');
  }

  function toggle() {
    if (isOpen) close(); else open();
  }


  /* ── Event binding ───────────────────────────────────────────── */

  function bindEvents() {
    /* Ticket selector toggles the dropdown */
    selector.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle();
    });

    /* Click outside the ticket closes the dropdown */
    document.addEventListener('click', close);

    /* Clicks inside the dropdown don't bubble up to the document */
    dropdown.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    /* Escape key closes */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) close();
    });

    /* Sync ticket when showcase navigates to a different film */
    document.addEventListener('showcase:filmchange', function (e) {
      updateTicket(e.detail.index, e.detail.film);
    });
  }


  /* ── Utilities ───────────────────────────────────────────────── */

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


  /* ── Boot ───────────────────────────────────────────────────── */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
