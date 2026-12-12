(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-ready');

  var reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktopNavQuery = window.matchMedia('(min-width: 1041px)');

  /* Header elevation & Back-to-top via IntersectionObserver (no scroll listeners) */
  var header = document.querySelector('.site-header');
  var sentinel = document.querySelector('.scroll-sentinel');
  var backToTopBtn = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolled = !entry.isIntersecting;
        if (header) {
          header.classList.toggle('is-scrolled', scrolled);
        }
        if (backToTopBtn) {
          backToTopBtn.classList.toggle('is-visible', scrolled);
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
      });
    });
  }

  /* Mobile Navigation Menu */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = document.getElementById('mobile-nav');

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileNav) {
      return;
    }
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.classList.toggle('is-open', isOpen);
    mobileNav.hidden = !isOpen;
    document.body.style.overflow = isOpen ? 'hidden' : '';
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

    var handleViewportChange = function (e) {
      if (e.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
      }
    };

    if (typeof desktopNavQuery.addEventListener === 'function') {
      desktopNavQuery.addEventListener('change', handleViewportChange);
    } else if (typeof desktopNavQuery.addListener === 'function') {
      desktopNavQuery.addListener(handleViewportChange);
    }
  }

  /* Progressive Reveal Observer */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length > 0) {
    if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) {
        el.classList.add('is-revealed');
      });
    } else {
      var revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.05 }
      );

      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* Accessible FAQ Accordion */
  var accordionTriggers = document.querySelectorAll('[data-accordion-trigger]');
  accordionTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  /* Informative Notes Topic Filter (informacoes.html) */
  var filterButtons = document.querySelectorAll('[data-filter]');
  var noteCards = document.querySelectorAll('[data-note-card]');
  var filterStatus = document.querySelector('[data-filter-status]');

  if (filterButtons.length > 0 && noteCards.length > 0) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var selected = btn.getAttribute('data-filter');
        var visibleCount = 0;

        filterButtons.forEach(function (item) {
          var active = item === btn;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', String(active));
        });

        noteCards.forEach(function (card) {
          var category = card.getAttribute('data-category');
          var match = selected === 'todos' || category === selected;
          card.hidden = !match;
          if (match) {
            visibleCount += 1;
          }
        });

        if (filterStatus) {
          filterStatus.textContent =
            visibleCount === 1
              ? 'Exibindo 1 nota informativa'
              : 'Exibindo ' + visibleCount + ' notas informativas';
        }
      });
    });
  }
})();
