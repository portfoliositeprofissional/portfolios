/* ==========================================================================
   Vértice Engenharia Civil - Main Interactive Controller (Vanilla JS)
   Zero scroll event listeners | IntersectionObserver | Progressive Enhancement
   ========================================================================== */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Header Elevation & Back-to-Top via IntersectionObserver
     ------------------------------------------------------------------------ */
  function initScrollSentinels() {
    var header = document.querySelector('.site-header');
    var scrollSentinel = document.querySelector('.scroll-sentinel');
    var topSentinel = document.querySelector('.top-sentinel');
    var backToTop = document.querySelector('[data-back-to-top]');

    if ('IntersectionObserver' in window) {
      if (header && scrollSentinel) {
        var headerObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            header.classList.toggle('is-scrolled', !entry.isIntersecting);
          });
        }, { threshold: 0 });
        headerObserver.observe(scrollSentinel);
      }

      if (backToTop && topSentinel) {
        var topObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            backToTop.classList.toggle('is-visible', !entry.isIntersecting);
          });
        }, { threshold: 0 });
        topObserver.observe(topSentinel);
      }
    }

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
     2. Reveal on Viewport Entry via IntersectionObserver
     ------------------------------------------------------------------------ */
  function initRevealObserver() {
    var elements = document.querySelectorAll('[data-reveal]');
    if (!elements.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      elements.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -48px 0px',
      threshold: 0.08
    });

    elements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     3. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    if (!toggle) return;

    var targetId = toggle.getAttribute('aria-controls');
    var drawer = targetId ? document.getElementById(targetId) : null;
    if (!drawer) return;

    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      drawer.hidden = !isOpen;
      document.body.classList.toggle('nav-open', isOpen);
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!expanded);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    var desktopMq = window.matchMedia('(min-width: 1025px)');
    function handleBreakpoint(e) {
      if (e.matches && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    }
    if (desktopMq.addEventListener) {
      desktopMq.addEventListener('change', handleBreakpoint);
    } else if (desktopMq.addListener) {
      desktopMq.addListener(handleBreakpoint);
    }
  }

  /* ------------------------------------------------------------------------
     4. Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll('[data-faq-trigger]');
    if (!triggers.length) return;

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var panelId = trigger.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        var item = trigger.closest('.faq-item');
        if (!panel) return;

        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach(function (otherTrigger) {
          if (otherTrigger !== trigger) {
            var otherId = otherTrigger.getAttribute('aria-controls');
            var otherPanel = otherId ? document.getElementById(otherId) : null;
            var otherItem = otherTrigger.closest('.faq-item');
            otherTrigger.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.hidden = true;
            if (otherItem) otherItem.setAttribute('data-open', 'false');
          }
        });

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        panel.hidden = isExpanded;
        if (item) item.setAttribute('data-open', String(!isExpanded));
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Filterable Conceptual Projects & Accessible Lightbox Modal
     ------------------------------------------------------------------------ */
  function initProjectsAndLightbox() {
    var filterButtons = document.querySelectorAll('[data-filter]');
    var projectCards = Array.prototype.slice.call(document.querySelectorAll('[data-project-card]'));
    var statusEl = document.querySelector('[data-filter-status]');

    if (filterButtons.length && projectCards.length) {
      filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var selected = btn.getAttribute('data-filter');

          filterButtons.forEach(function (b) {
            b.setAttribute('aria-pressed', String(b === btn));
          });

          var visibleCount = 0;
          projectCards.forEach(function (card) {
            var category = card.getAttribute('data-category');
            var shouldShow = selected === 'todos' || category === selected;
            card.hidden = !shouldShow;
            if (shouldShow) visibleCount += 1;
          });

          if (statusEl) {
            var label = visibleCount === 1 ? 'estudo conceitual' : 'estudos conceituais';
            statusEl.textContent = 'Exibindo ' + visibleCount + ' ' + label;
          }
        });
      });
    }

    var lightbox = document.getElementById('project-lightbox');
    if (!lightbox || !projectCards.length) return;

    var lbImg = document.getElementById('lightbox-img');
    var lbCategory = document.getElementById('lightbox-category');
    var lbTitle = document.getElementById('lightbox-title');
    var lbDesc = document.getElementById('lightbox-desc');
    var lbClose = lightbox.querySelector('[data-lightbox-close]');
    var lbPrev = lightbox.querySelector('[data-lightbox-prev]');
    var lbNext = lightbox.querySelector('[data-lightbox-next]');
    var lbBackdrop = lightbox.querySelector('[data-lightbox-backdrop]');

    var activeCards = [];
    var currentIndex = 0;
    var lastFocused = null;

    function getVisibleCards() {
      return projectCards.filter(function (card) {
        return !card.hidden;
      });
    }

    function renderLightboxItem(card) {
      if (!card) return;
      var src = card.getAttribute('data-full-src') || '';
      var alt = card.getAttribute('data-full-alt') || 'Estudo conceitual de engenharia civil';
      var width = card.getAttribute('data-full-width') || '960';
      var height = card.getAttribute('data-full-height') || '720';
      var category = card.getAttribute('data-category-label') || 'Estudo conceitual';
      var title = card.getAttribute('data-title') || '';
      var desc = card.getAttribute('data-description') || '';

      if (lbImg) {
        lbImg.src = src;
        lbImg.alt = alt;
        lbImg.width = parseInt(width, 10);
        lbImg.height = parseInt(height, 10);
      }
      if (lbCategory) lbCategory.textContent = category;
      if (lbTitle) lbTitle.textContent = title;
      if (lbDesc) lbDesc.textContent = desc;
    }

    function openLightbox(card, triggerEl) {
      activeCards = getVisibleCards();
      currentIndex = activeCards.indexOf(card);
      if (currentIndex < 0) currentIndex = 0;
      lastFocused = triggerEl || document.activeElement;

      renderLightboxItem(activeCards[currentIndex]);
      lightbox.hidden = false;
      document.body.classList.add('modal-open');

      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    function stepLightbox(delta) {
      if (!activeCards.length) return;
      currentIndex = (currentIndex + delta + activeCards.length) % activeCards.length;
      renderLightboxItem(activeCards[currentIndex]);
    }

    projectCards.forEach(function (card) {
      var triggers = card.querySelectorAll('[data-lightbox-open]');
      triggers.forEach(function (trigger) {
        trigger.addEventListener('click', function () {
          openLightbox(card, trigger);
        });
      });
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbBackdrop) lbBackdrop.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    if (lbNext) lbNext.addEventListener('click', function () { stepLightbox(1); });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepLightbox(1);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialize All Modules
     ------------------------------------------------------------------------ */
  initScrollSentinels();
  initRevealObserver();
  initMobileMenu();
  initFaqAccordion();
  initProjectsAndLightbox();
})();
