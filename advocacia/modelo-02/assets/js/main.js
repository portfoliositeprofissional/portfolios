'use strict';

(function () {
  var root = document.documentElement;
  root.classList.add('js-ready');

  /* 1. Mobile Navigation Drawer */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  var mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.hidden = !isOpen;
    document.body.classList.toggle('menu-open', isOpen);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!expanded);
    });

    var mobileLinks = mobileNav.querySelectorAll('a[href]');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    var desktopMq = window.matchMedia('(min-width: 901px)');
    function handleBreakpointChange(e) {
      if (e.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
      }
    }
    if (typeof desktopMq.addEventListener === 'function') {
      desktopMq.addEventListener('change', handleBreakpointChange);
    }
  }

  /* 2. Reusable Editorial Accordion (Practice Index + FAQ) */
  function initAccordionGroup(triggerSelector) {
    var triggers = Array.prototype.slice.call(document.querySelectorAll(triggerSelector));
    if (!triggers.length) return;

    function syncPanel(trigger, isExpanded) {
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(isExpanded));
      if (panel) {
        panel.setAttribute('data-expanded', String(isExpanded));
        if ('inert' in panel) {
          panel.inert = !isExpanded;
        }
      }
    }

    triggers.forEach(function (trigger) {
      var initialExpanded = trigger.getAttribute('aria-expanded') === 'true';
      syncPanel(trigger, initialExpanded);

      trigger.addEventListener('click', function () {
        var currentlyExpanded = trigger.getAttribute('aria-expanded') === 'true';
        triggers.forEach(function (other) {
          if (other !== trigger) {
            syncPanel(other, false);
          }
        });
        syncPanel(trigger, !currentlyExpanded);
      });
    });
  }

  initAccordionGroup('.practice-trigger');
  initAccordionGroup('.faq-trigger');

  /* 3. Header Elevation & Back-to-Top via IntersectionObserver (Zero Scroll Listeners) */
  var header = document.querySelector('.site-header');
  var sentinel = document.querySelector('.scroll-sentinel');
  var backToTop = document.querySelector('.back-to-top');

  if ('IntersectionObserver' in window && sentinel) {
    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolled = !entry.isIntersecting;
        if (header) {
          header.classList.toggle('is-scrolled', scrolled);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolled);
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* 4. Progressive Editorial Reveal */
  var revealElements = document.querySelectorAll('[data-reveal]');
  var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!revealElements.length) return;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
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
      {
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }
})();
