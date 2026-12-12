/**
 * Clinica Raizes Nutricao - Core Interactions
 * Pure Vanilla JavaScript, progressive enhancement, zero scroll event listeners
 */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Header Elevation & Back-to-Top via IntersectionObserver (.scroll-sentinel)
     ------------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var sentinel = document.querySelector('.scroll-sentinel');
  var backToTopBtn = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          var scrolledPast = !entry.isIntersecting;
          if (header) {
            header.classList.toggle('is-elevated', scrolledPast);
          }
          if (backToTopBtn) {
            backToTopBtn.classList.toggle('is-visible', scrolledPast);
          }
        });
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  var mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.classList.toggle('is-open', isOpen);
    mobileNav.hidden = !isOpen;
    document.body.classList.toggle('nav-open', isOpen);
  }

  if (menuToggle && mobileNav) {
    setMenuState(false);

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

    var desktopMedia = window.matchMedia('(min-width: 1025px)');
    var handleMediaChange = function (e) {
      if (e.matches) {
        setMenuState(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleMediaChange);
    } else if (typeof desktopMedia.addListener === 'function') {
      desktopMedia.addListener(handleMediaChange);
    }
  }

  /* ------------------------------------------------------------------------
     Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  var faqTriggers = document.querySelectorAll('[data-faq-trigger]');
  faqTriggers.forEach(function (trigger) {
    var answerId = trigger.getAttribute('aria-controls');
    var answer = answerId ? document.getElementById(answerId) : null;
    if (!answer) return;

    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      answer.hidden = isExpanded;
    });
  });

  /* ------------------------------------------------------------------------
     Accessible ARIA Category Tabs (especialidades.html)
     ------------------------------------------------------------------------ */
  var tabLists = document.querySelectorAll('[role="tablist"]');
  tabLists.forEach(function (tabList) {
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function activateTab(targetTab, shouldFocus) {
      tabs.forEach(function (tab) {
        var isSelected = tab === targetTab;
        var panelId = tab.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');

        if (panel) {
          panel.hidden = !isSelected;
        }
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          activateTab(tabs[nextIndex], true);
        }
      });
    });

    // Support direct linking via URL hash (e.g. especialidades.html#comportamental)
    function syncFromHash() {
      var hash = window.location.hash ? window.location.hash.slice(1) : '';
      if (!hash) return;
      var matchingTab = tabs.find(function (tab) {
        return tab.getAttribute('data-tab-key') === hash || tab.getAttribute('aria-controls') === hash;
      });
      if (matchingTab) {
        activateTab(matchingTab, false);
      }
    }

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
  });

  /* ------------------------------------------------------------------------
     Subtle Reveal Animations via IntersectionObserver
     ------------------------------------------------------------------------ */
  var revealElements = document.querySelectorAll('[data-reveal]');
  if (revealElements.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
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
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      revealElements.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }
})();
