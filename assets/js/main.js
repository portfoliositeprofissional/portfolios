/* ==========================================================================
   Site Profissional - Central Catalog Interactions (Vanilla JS)
   Zero scroll listeners | IntersectionObserver | Niche + Type Filter Sync
   ========================================================================== */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header elevation + Back to top via IntersectionObserver
  var header = document.querySelector('.site-header');
  var backToTop = document.querySelector('[data-back-to-top]');
  var sentinel = document.querySelector('.scroll-sentinel');

  if (sentinel && 'IntersectionObserver' in window) {
    var topObs = new IntersectionObserver(
      function (entries) {
        var scrolled = !entries[0].isIntersecting;
        if (header) header.classList.toggle('is-scrolled', scrolled);
        if (backToTop) backToTop.classList.toggle('is-visible', scrolled);
      },
      { threshold: 0 }
    );
    topObs.observe(sentinel);
  }

  // Mobile Menu Drawer
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenuOpen(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Reveal observer
  var reveals = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-inview'); });
  } else {
    var revObs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.05 }
    );
    reveals.forEach(function (el) { revObs.observe(el); });
  }

  // Combined Niche + Type Filtering with URL parameter support
  var nicheButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-niche]'));
  var typeButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter-type]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.model-card'));
  var countEl = document.getElementById('catalog-count');
  var emptyEl = document.getElementById('catalog-empty');
  var resetBtns = document.querySelectorAll('[data-reset-filters]');

  var activeNiche = 'todos';
  var activeType = 'todos';

  // Read optional URL params (?nicho=advocacia&tipo=institucional)
  try {
    var params = new URLSearchParams(window.location.search);
    var pNiche = params.get('nicho');
    var pType = params.get('tipo');
    if (pNiche && nicheButtons.some(function (b) { return b.getAttribute('data-filter-niche') === pNiche; })) {
      activeNiche = pNiche;
    }
    if (pType && typeButtons.some(function (b) { return b.getAttribute('data-filter-type') === pType; })) {
      activeType = pType;
    }
  } catch (err) {
    // Ignore malformed query string
  }

  function applyFilters() {
    var visible = 0;
    cards.forEach(function (card) {
      var cNiche = card.getAttribute('data-niche');
      var cType = card.getAttribute('data-type');
      var matchNiche = activeNiche === 'todos' || cNiche === activeNiche;
      var matchType = activeType === 'todos' || cType === activeType;
      var show = matchNiche && matchType;
      card.hidden = !show;
      if (show) visible += 1;
    });

    nicheButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter-niche') === activeNiche));
    });
    typeButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter-type') === activeType));
    });

    if (countEl) {
      countEl.textContent = String(visible);
    }
    if (emptyEl) {
      emptyEl.hidden = visible > 0;
    }

    var isFiltered = activeNiche !== 'todos' || activeType !== 'todos';
    resetBtns.forEach(function (btn) {
      if (btn.classList.contains('reset-link')) {
        btn.hidden = !isFiltered;
      }
    });
  }

  nicheButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeNiche = btn.getAttribute('data-filter-niche') || 'todos';
      applyFilters();
    });
  });

  typeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeType = btn.getAttribute('data-filter-type') || 'todos';
      applyFilters();
    });
  });

  resetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activeNiche = 'todos';
      activeType = 'todos';
      applyFilters();
    });
  });

  applyFilters();
})();
