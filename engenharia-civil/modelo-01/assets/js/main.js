(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Header Elevation & Back-to-Top via IntersectionObserver (no scroll listener)
     ------------------------------------------------------------------------ */
  var sentinel = document.querySelector('.scroll-sentinel');
  var siteHeader = document.querySelector('.site-header');
  var backToTop = document.querySelector('.back-to-top');

  if ('IntersectionObserver' in window && sentinel) {
    var scrollObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolledPast = !entry.isIntersecting;
        if (siteHeader) {
          siteHeader.classList.toggle('is-scrolled', scrolledPast);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolledPast);
        }
      },
      { threshold: 0 }
    );
    scrollObserver.observe(sentinel);
  }

  /* ------------------------------------------------------------------------
     2. Progressive Reveal Observer
     ------------------------------------------------------------------------ */
  var revealNodes = document.querySelectorAll('[data-reveal]');
  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealNodes.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach(function (node) {
        node.classList.add('is-revealed');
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

      revealNodes.forEach(function (node) {
        revealObserver.observe(node);
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. Accessible Mobile Navigation
     ------------------------------------------------------------------------ */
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

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    var desktopMq = window.matchMedia('(min-width: 960px)');
    var handleDesktopMatch = function (e) {
      if (e.matches) {
        setMenuState(false);
      }
    };
    if (typeof desktopMq.addEventListener === 'function') {
      desktopMq.addEventListener('change', handleDesktopMatch);
    }
  }

  /* ------------------------------------------------------------------------
     4. Accessible FAQ Accordion (.faq-trigger)
     ------------------------------------------------------------------------ */
  var faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var targetPanel = panelId ? document.getElementById(panelId) : null;

      faqTriggers.forEach(function (otherTrigger) {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
          var otherId = otherTrigger.getAttribute('aria-controls');
          var otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) {
            otherPanel.setAttribute('data-open', 'false');
          }
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (targetPanel) {
        targetPanel.setAttribute('data-open', String(!isExpanded));
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Conceptual Structural & Site Gallery Lightbox
     ------------------------------------------------------------------------ */
  var galleryTriggers = Array.prototype.slice.call(
    document.querySelectorAll('[data-lightbox-trigger]')
  );
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxImage = document.getElementById('lightbox-image');
  var lightboxTitle = document.getElementById('lightbox-title');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var btnPrev = document.querySelector('[data-lightbox-prev]');
  var btnNext = document.querySelector('[data-lightbox-next]');
  var btnClose = document.querySelector('[data-lightbox-close]');

  var activeIndex = 0;
  var lastFocusedElement = null;

  var galleryItems = galleryTriggers.map(function (trigger) {
    var img = trigger.querySelector('img');
    return {
      src: trigger.getAttribute('data-full-src') || (img ? img.getAttribute('src') : ''),
      alt:
        trigger.getAttribute('data-alt') ||
        (img ? img.getAttribute('alt') : 'Referência técnica de obra em engenharia civil'),
      title: trigger.getAttribute('data-title') || 'Referência técnica',
      caption: trigger.getAttribute('data-caption') || ''
    };
  });

  function renderLightboxItem(index) {
    if (!galleryItems.length || !lightboxImage) return;
    activeIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[activeIndex];

    lightboxImage.setAttribute('src', item.src);
    lightboxImage.setAttribute('alt', item.alt);
    if (lightboxTitle) {
      lightboxTitle.textContent = item.title;
    }
    if (lightboxCaption) {
      lightboxCaption.textContent = item.caption;
    }
    if (lightboxCounter) {
      lightboxCounter.textContent =
        'Referência ' + (activeIndex + 1) + ' de ' + galleryItems.length;
    }
  }

  function openLightbox(index, triggerEl) {
    if (!lightbox || !galleryItems.length) return;
    lastFocusedElement = triggerEl || document.activeElement;
    renderLightboxItem(index);
    lightbox.hidden = false;
    document.body.classList.add('modal-open');
    if (btnClose) {
      btnClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  if (lightbox && galleryTriggers.length > 0) {
    galleryTriggers.forEach(function (trigger, index) {
      trigger.addEventListener('click', function () {
        openLightbox(index, trigger);
      });
    });

    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        renderLightboxItem(activeIndex - 1);
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', function () {
        renderLightboxItem(activeIndex + 1);
      });
    }

    if (btnClose) {
      btnClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  /* Global Keyboard Handlers (Escape + Lightbox Arrow Navigation + Focus Trap) */
  document.addEventListener('keydown', function (event) {
    if (lightbox && !lightbox.hidden) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightboxItem(activeIndex - 1);
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightboxItem(activeIndex + 1);
        return;
      }
      if (event.key === 'Tab') {
        var focusable = lightbox.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length > 0) {
          var first = focusable[0];
          var last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }

    if (event.key === 'Escape' && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMenuState(false);
      menuToggle.focus();
    }
  });
})();
