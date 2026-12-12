(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHeaderAndBackToTop() {
    var header = document.querySelector('.site-header');
    var sentinel = document.querySelector('.scroll-sentinel');
    var backToTop = document.querySelector('[data-back-to-top]');

    if (sentinel && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          var scrolled = !entries[0].isIntersecting;
          if (header) {
            header.classList.toggle('is-scrolled', scrolled);
          }
          if (backToTop) {
            backToTop.classList.toggle('is-visible', scrolled);
          }
        },
        { threshold: 0 }
      );
      observer.observe(sentinel);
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

  function initMobileMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    if (!toggle) return;

    var panelId = toggle.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      panel.classList.toggle('is-open', open);
    }

    toggle.addEventListener('click', function () {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    panel.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!panel.contains(event.target) && !toggle.contains(event.target)) {
        setOpen(false);
      }
    });

    if (window.matchMedia) {
      var desktopQuery = window.matchMedia('(min-width: 961px)');
      var handleMediaChange = function (e) {
        if (e.matches) {
          setOpen(false);
        }
      };
      if (desktopQuery.addEventListener) {
        desktopQuery.addEventListener('change', handleMediaChange);
      }
    }
  }

  function initAccordion() {
    var triggers = document.querySelectorAll('[data-accordion-trigger]');
    if (!triggers.length) return;

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        var controlsId = trigger.getAttribute('aria-controls');
        var panel = controlsId ? document.getElementById(controlsId) : null;

        triggers.forEach(function (other) {
          if (other !== trigger) {
            other.setAttribute('aria-expanded', 'false');
            var otherId = other.getAttribute('aria-controls');
            var otherPanel = otherId ? document.getElementById(otherId) : null;
            if (otherPanel) {
              otherPanel.hidden = true;
            }
          }
        });

        trigger.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
        if (panel) {
          panel.hidden = isExpanded;
        }
      });
    });
  }

  function initProjectsFilterAndLightbox() {
    var filterButtons = document.querySelectorAll('[data-filter]');
    var projectCards = Array.prototype.slice.call(document.querySelectorAll('[data-project-card]'));
    var countEl = document.querySelector('[data-filter-count]');

    if (filterButtons.length && projectCards.length) {
      var updateCount = function () {
        if (!countEl) return;
        var visibleCount = projectCards.filter(function (card) {
          return !card.hidden;
        }).length;
        countEl.textContent =
          visibleCount === 1
            ? 'Exibindo 1 aplicação conceitual'
            : 'Exibindo ' + visibleCount + ' aplicações conceituais';
      };

      filterButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var selected = btn.getAttribute('data-filter');

          filterButtons.forEach(function (other) {
            other.setAttribute('aria-pressed', other === btn ? 'true' : 'false');
          });

          projectCards.forEach(function (card) {
            var categories = (card.getAttribute('data-categories') || '').split(/\s+/);
            var matches = selected === 'todos' || categories.indexOf(selected) !== -1;
            card.hidden = !matches;
          });

          updateCount();
        });
      });

      updateCount();
    }

    var lightbox = document.querySelector('[data-lightbox]');
    if (!lightbox || !projectCards.length) return;

    var lbImage = lightbox.querySelector('[data-lightbox-image]');
    var lbTitle = lightbox.querySelector('[data-lightbox-title]');
    var lbCategory = lightbox.querySelector('[data-lightbox-category]');
    var lbDescription = lightbox.querySelector('[data-lightbox-description]');
    var lbClose = lightbox.querySelector('[data-lightbox-close]');
    var lbPrev = lightbox.querySelector('[data-lightbox-prev]');
    var lbNext = lightbox.querySelector('[data-lightbox-next]');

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
      var img = card.querySelector('img');
      var title = card.getAttribute('data-project-title') || '';
      var category = card.getAttribute('data-project-category') || '';
      var description = card.getAttribute('data-project-description') || '';

      if (lbImage && img) {
        lbImage.src = img.getAttribute('src') || '';
        lbImage.alt = img.getAttribute('alt') || 'Aplicação elétrica conceitual NorteVolt';
        var w = img.getAttribute('width');
        var h = img.getAttribute('height');
        if (w) lbImage.setAttribute('width', w);
        if (h) lbImage.setAttribute('height', h);
      }
      if (lbTitle) lbTitle.textContent = title;
      if (lbCategory) lbCategory.textContent = category;
      if (lbDescription) lbDescription.textContent = description;

      var hasMultiple = activeCards.length > 1;
      if (lbPrev) lbPrev.disabled = !hasMultiple;
      if (lbNext) lbNext.disabled = !hasMultiple;
    }

    function openLightbox(card, triggerEl) {
      activeCards = getVisibleCards();
      currentIndex = activeCards.indexOf(card);
      if (currentIndex < 0) currentIndex = 0;

      lastFocused = triggerEl || document.activeElement;
      renderLightboxItem(activeCards[currentIndex]);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    function stepLightbox(direction) {
      if (activeCards.length < 2) return;
      currentIndex = (currentIndex + direction + activeCards.length) % activeCards.length;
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

    if (lbClose) {
      lbClose.addEventListener('click', closeLightbox);
    }

    if (lbPrev) {
      lbPrev.addEventListener('click', function () {
        stepLightbox(-1);
      });
    }

    if (lbNext) {
      lbNext.addEventListener('click', function () {
        stepLightbox(1);
      });
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        stepLightbox(-1);
      } else if (event.key === 'ArrowRight') {
        stepLightbox(1);
      }
    });
  }

  function initReveal() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    document.documentElement.classList.add('js-ready');

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    revealEls.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initCurrentYear() {
    var yearEl = document.querySelector('[data-current-year]');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initHeaderAndBackToTop();
    initMobileMenu();
    initAccordion();
    initProjectsFilterAndLightbox();
    initReveal();
    initCurrentYear();
  });
})();
