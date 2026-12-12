(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  /* 1. Mobile Navigation Drawer
     ---------------------------------------------------------------------- */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = menuToggle ? document.getElementById(menuToggle.getAttribute('aria-controls')) : null;

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.classList.toggle('is-open', isOpen);
    mobileNav.setAttribute('aria-hidden', String(!isOpen));
    document.body.classList.toggle('nav-open', isOpen);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!expanded);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    var desktopQuery = window.matchMedia('(min-width: 981px)');
    var handleDesktopChange = function (e) {
      if (e.matches) {
        setMenuState(false);
      }
    };
    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', handleDesktopChange);
    }
  }

  /* 2. Header Elevation & Back-to-Top via IntersectionObserver (Zero scroll events)
     ---------------------------------------------------------------------- */
  var header = document.querySelector('.site-header');
  var headerSentinel = document.querySelector('[data-header-sentinel]');
  var topBtn = document.getElementById('back-to-top');
  var topSentinel = document.querySelector('[data-top-sentinel]');

  if ('IntersectionObserver' in window) {
    if (header && headerSentinel) {
      var headerObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            header.classList.toggle('is-scrolled', !entry.isIntersecting);
          });
        },
        { threshold: 0 }
      );
      headerObserver.observe(headerSentinel);
    }

    if (topBtn && topSentinel) {
      var topObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            topBtn.classList.toggle('is-visible', !entry.isIntersecting);
          });
        },
        { threshold: 0 }
      );
      topObserver.observe(topSentinel);
    }
  }

  if (topBtn) {
    topBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* 3. Progressive Section Reveal via IntersectionObserver
     ---------------------------------------------------------------------- */
  var revealItems = document.querySelectorAll('.reveal');
  if (revealItems.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* 4. Accessible FAQ Accordion
     ---------------------------------------------------------------------- */
  var accordionTriggers = document.querySelectorAll('[data-accordion-trigger]');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;
    });
  });

  /* 5. Category Filters on programas.html
     ---------------------------------------------------------------------- */
  var filterButtons = document.querySelectorAll('[data-filter]');
  var programCards = document.querySelectorAll('[data-program-category]');
  var filterStatus = document.querySelector('[data-filter-status]');

  if (filterButtons.length > 0 && programCards.length > 0) {
    var applyFilter = function (category) {
      var visibleCount = 0;

      programCards.forEach(function (card) {
        var categories = (card.getAttribute('data-program-category') || '').split(/\s+/);
        var match = category === 'todos' || categories.indexOf(category) !== -1;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });

      filterButtons.forEach(function (btn) {
        var active = btn.getAttribute('data-filter') === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (filterStatus) {
        var label = visibleCount === 1 ? '1 programa exibido' : visibleCount + ' programas exibidos';
        filterStatus.textContent = label;
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter') || 'todos');
      });
    });
  }
})();
