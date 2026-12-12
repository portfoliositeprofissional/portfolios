/* ==========================================================================
   Atelier Forma & Luz Interiores
   Vanilla JavaScript Interactions (Zero Scroll Listeners)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Progressive Enhancement & Section Reveal
     ======================================================================== */
  function initReveals() {
    var revealNodes = document.querySelectorAll('[data-reveal]');
    if (!revealNodes.length) {
      return;
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach(function (node) {
        node.classList.add('is-visible');
      });
      return;
    }

    document.documentElement.classList.add('js-ready');

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.08
      }
    );

    revealNodes.forEach(function (node) {
      revealObserver.observe(node);
    });
  }

  /* 2. Header Elevation & Back-to-Top via IntersectionObserver Sentinel
     ======================================================================== */
  function initScrollSentinel() {
    var sentinel = document.querySelector('.scroll-sentinel');
    var header = document.querySelector('[data-header]');
    var backToTop = document.querySelector('[data-back-to-top]');

    if (!sentinel || !('IntersectionObserver' in window)) {
      return;
    }

    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolledPastTop = !entry.isIntersecting;

        if (header) {
          header.classList.toggle('is-scrolled', scrolledPastTop);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolledPastTop);
        }
      },
      {
        threshold: 0
      }
    );

    sentinelObserver.observe(sentinel);
  }

  /* 3. Accessible Mobile Menu
     ======================================================================== */
  function initMobileMenu() {
    var toggleBtn = document.querySelector('[data-menu-toggle]');
    if (!toggleBtn) {
      return;
    }

    var targetId = toggleBtn.getAttribute('aria-controls');
    var navPanel = targetId ? document.getElementById(targetId) : null;
    if (!navPanel) {
      return;
    }

    function setMenuState(isOpen) {
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      navPanel.hidden = !isOpen;
    }

    toggleBtn.addEventListener('click', function () {
      var currentlyOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setMenuState(!currentlyOpen);
    });

    navPanel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    var desktopQuery = window.matchMedia('(min-width: 901px)');
    function handleViewportChange(event) {
      if (event.matches) {
        setMenuState(false);
      }
    }

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    }
  }

  /* 4. Accessible Bento Gallery Lightbox
     ======================================================================== */
  function initLightbox() {
    var lightbox = document.getElementById('galeria-lightbox');
    var triggers = Array.prototype.slice.call(
      document.querySelectorAll('[data-lightbox-trigger]')
    );

    if (!lightbox || !triggers.length) {
      return;
    }

    var imgEl = lightbox.querySelector('[data-lightbox-image]');
    var titleEl = document.getElementById('lightbox-title');
    var captionEl = lightbox.querySelector('[data-lightbox-caption]');
    var counterEl = lightbox.querySelector('[data-lightbox-counter]');
    var prevBtn = lightbox.querySelector('[data-lightbox-prev]');
    var nextBtn = lightbox.querySelector('[data-lightbox-next]');
    var closeEls = lightbox.querySelectorAll('[data-lightbox-close]');
    var closeBtn = lightbox.querySelector('.lightbox-close');

    var currentIndex = 0;
    var lastFocusedEl = null;

    function renderSlide(index) {
      var total = triggers.length;
      currentIndex = ((index % total) + total) % total;
      var activeTrigger = triggers[currentIndex];

      var src = activeTrigger.getAttribute('data-lightbox-src') || '';
      var alt =
        activeTrigger.getAttribute('data-lightbox-alt') ||
        'Visualização ampliada do ambiente selecionado';
      var title = activeTrigger.getAttribute('data-lightbox-title') || 'Ambiente';
      var caption = activeTrigger.getAttribute('data-lightbox-caption') || '';

      if (imgEl && src) {
        imgEl.setAttribute('src', src);
        imgEl.setAttribute('alt', alt);
      }
      if (titleEl) {
        titleEl.textContent = title;
      }
      if (captionEl) {
        captionEl.textContent = caption;
      }
      if (counterEl) {
        counterEl.textContent = String(currentIndex + 1) + ' / ' + String(total);
      }
    }

    function openLightbox(index, opener) {
      lastFocusedEl = opener || document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closeLightbox() {
      if (lightbox.hidden) {
        return;
      }
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }

    triggers.forEach(function (trigger, index) {
      trigger.addEventListener('click', function () {
        openLightbox(index, trigger);
      });
    });

    closeEls.forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        renderSlide(currentIndex - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        renderSlide(currentIndex + 1);
      });
    }

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      }
    });
  }

  /* 5. Interactive Materiality & Lighting ARIA Tabs
     ======================================================================== */
  function initTabs() {
    var tabContainers = document.querySelectorAll('[data-tabs]');
    if (!tabContainers.length) {
      return;
    }

    tabContainers.forEach(function (container) {
      var tabs = Array.prototype.slice.call(container.querySelectorAll('[role="tab"]'));
      var panels = Array.prototype.slice.call(container.querySelectorAll('[role="tabpanel"]'));

      if (!tabs.length || !panels.length) {
        return;
      }

      function activateTab(tab, moveFocus) {
        var targetId = tab.getAttribute('aria-controls');

        tabs.forEach(function (item) {
          var isSelected = item === tab;
          item.setAttribute('aria-selected', String(isSelected));
          item.setAttribute('tabindex', isSelected ? '0' : '-1');
        });

        panels.forEach(function (panel) {
          panel.hidden = panel.id !== targetId;
        });

        if (moveFocus) {
          tab.focus();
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
    });
  }

  /* 6. Accessible FAQ Accordion
     ======================================================================== */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll('.faq-trigger');
    if (!triggers.length) {
      return;
    }

    triggers.forEach(function (trigger) {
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
  }

  /* Initialize All Modules
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    initReveals();
    initScrollSentinel();
    initMobileMenu();
    initLightbox();
    initTabs();
    initFaqAccordion();
  });
})();
