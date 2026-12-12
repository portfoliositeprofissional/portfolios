/* ==========================================================================
   Bento & Vieira Arquitetura - Interactive Behaviors
   Pure Vanilla JS | Zero scroll listeners (IntersectionObserver only)
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-ready');
  }

  /* ------------------------------------------------------------------------
     1. Scroll Sentinel Observer (Header Elevation + Back to Top Visibility)
     ------------------------------------------------------------------------ */
  function initScrollObserver() {
    var sentinel = document.querySelector('.scroll-sentinel');
    var header = document.querySelector('.site-header');
    var backToTop = document.querySelector('[data-back-to-top]');

    if (!sentinel || !('IntersectionObserver' in window)) {
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolled = !entry.isIntersecting;

        if (header) {
          header.classList.toggle('is-elevated', scrolled);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolled);
        }
      },
      { threshold: 0 }
    );

    observer.observe(sentinel);

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Progressive Reveal Observer
     ------------------------------------------------------------------------ */
  function initRevealObserver() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) {
      return;
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -40px 0px', threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    if (!toggle) {
      return;
    }

    var navId = toggle.getAttribute('aria-controls');
    var mobileNav = navId ? document.getElementById(navId) : null;
    if (!mobileNav) {
      return;
    }

    function setOpen(isOpen, restoreFocus) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      mobileNav.setAttribute('data-open', String(isOpen));
      mobileNav.hidden = !isOpen;

      if (!isOpen && restoreFocus) {
        toggle.focus();
      }
    }

    setOpen(false, false);

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded, false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, true);
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') {
        return;
      }
      if (!mobileNav.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false, false);
      }
    });

    if (window.matchMedia) {
      var desktopMq = window.matchMedia('(min-width: 981px)');
      var handleViewportChange = function (e) {
        if (e.matches && toggle.getAttribute('aria-expanded') === 'true') {
          setOpen(false, false);
        }
      };
      if (desktopMq.addEventListener) {
        desktopMq.addEventListener('change', handleViewportChange);
      }
    }
  }

  /* ------------------------------------------------------------------------
     4. Featured Architectural Study Tabs (index.html)
     ------------------------------------------------------------------------ */
  function initStudyTabs() {
    var tablist = document.querySelector('[data-study-tabs]');
    if (!tablist) {
      return;
    }

    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    if (!tabs.length) {
      return;
    }

    function activateTab(selectedTab, shouldFocus) {
      tabs.forEach(function (tab) {
        var isSelected = tab === selectedTab;
        var panelId = tab.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');

        if (panel) {
          panel.hidden = !isSelected;
        }
      });

      if (shouldFocus) {
        selectedTab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (event) {
        var nextIndex = null;
        if (event.key === 'ArrowRight') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft') {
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
  }

  /* ------------------------------------------------------------------------
     5. Accessible FAQ Accordion (index.html)
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll('[data-faq-trigger]');
    if (!triggers.length) {
      return;
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var expanded = trigger.getAttribute('aria-expanded') === 'true';
        var panelId = trigger.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        trigger.setAttribute('aria-expanded', String(!expanded));
        if (panel) {
          panel.hidden = expanded;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Filterable Conceptual Gallery + Accessible Lightbox (projetos.html)
     ------------------------------------------------------------------------ */
  function initProjectGallery() {
    var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
    var cards = Array.prototype.slice.call(document.querySelectorAll('[data-project-card]'));
    var countEl = document.querySelector('[data-gallery-count]');

    if (!cards.length) {
      return;
    }

    function getVisibleCards() {
      return cards.filter(function (card) {
        return !card.hidden;
      });
    }

    function updateCount() {
      if (!countEl) {
        return;
      }
      var visible = getVisibleCards().length;
      countEl.textContent =
        visible === 1
          ? 'Exibindo 1 estudo conceitual'
          : 'Exibindo ' + visible + ' estudos conceituais';
    }

    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var category = btn.getAttribute('data-filter') || 'todos';

        filterButtons.forEach(function (item) {
          item.setAttribute('aria-pressed', String(item === btn));
        });

        cards.forEach(function (card) {
          var cardCat = card.getAttribute('data-category') || '';
          var matches = category === 'todos' || cardCat === category;
          card.hidden = !matches;
        });

        updateCount();
      });
    });

    updateCount();

    // Lightbox modal logic
    var lightbox = document.querySelector('[data-lightbox]');
    if (!lightbox) {
      return;
    }

    var lbImg = lightbox.querySelector('[data-lightbox-img]');
    var lbTitle = lightbox.querySelector('[data-lightbox-title]');
    var lbMeta = lightbox.querySelector('[data-lightbox-meta]');
    var lbDesc = lightbox.querySelector('[data-lightbox-desc]');
    var lbCounter = lightbox.querySelector('[data-lightbox-counter]');
    var btnClose = lightbox.querySelector('[data-lightbox-close]');
    var btnPrev = lightbox.querySelector('[data-lightbox-prev]');
    var btnNext = lightbox.querySelector('[data-lightbox-next]');

    var activeIndex = 0;
    var lastFocused = null;

    function renderLightbox(index) {
      var visible = getVisibleCards();
      if (!visible.length) {
        return;
      }

      activeIndex = (index + visible.length) % visible.length;
      var card = visible[activeIndex];

      var src = card.getAttribute('data-image') || './assets/images/hero.webp';
      var alt = card.getAttribute('data-alt') || 'Estudo arquitetônico conceitual';
      var title = card.getAttribute('data-title') || '';
      var meta = card.getAttribute('data-meta') || '';
      var desc = card.getAttribute('data-desc') || '';
      var width = card.getAttribute('data-width') || '960';
      var height = card.getAttribute('data-height') || '640';

      if (lbImg) {
        lbImg.setAttribute('src', src);
        lbImg.setAttribute('alt', alt);
        lbImg.setAttribute('width', width);
        lbImg.setAttribute('height', height);
      }
      if (lbTitle) {
        lbTitle.textContent = title;
      }
      if (lbMeta) {
        lbMeta.textContent = meta;
      }
      if (lbDesc) {
        lbDesc.textContent = desc;
      }
      if (lbCounter) {
        lbCounter.textContent = 'Prancha ' + (activeIndex + 1) + ' de ' + visible.length;
      }

      var hasMultiple = visible.length > 1;
      if (btnPrev) {
        btnPrev.disabled = !hasMultiple;
      }
      if (btnNext) {
        btnNext.disabled = !hasMultiple;
      }
    }

    function openLightbox(card, triggerEl) {
      var visible = getVisibleCards();
      var idx = visible.indexOf(card);
      if (idx === -1) {
        return;
      }

      lastFocused = triggerEl || document.activeElement;
      renderLightbox(idx);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';

      if (btnClose) {
        btnClose.focus();
      }
    }

    function closeLightbox() {
      if (lightbox.hidden) {
        return;
      }
      lightbox.hidden = true;
      document.body.style.overflow = '';

      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    cards.forEach(function (card) {
      var openTriggers = card.querySelectorAll('[data-lightbox-open]');
      openTriggers.forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          openLightbox(card, trigger);
        });
      });
    });

    if (btnClose) {
      btnClose.addEventListener('click', closeLightbox);
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        renderLightbox(activeIndex - 1);
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', function () {
        renderLightbox(activeIndex + 1);
      });
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightbox(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightbox(activeIndex + 1);
      } else if (event.key === 'Tab') {
        var focusables = Array.prototype.slice.call(
          lightbox.querySelectorAll('button:not([disabled]), a[href]')
        );
        if (!focusables.length) {
          return;
        }
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initScrollObserver();
    initRevealObserver();
    initMobileMenu();
    initStudyTabs();
    initFaqAccordion();
    initProjectGallery();
  });
})();
