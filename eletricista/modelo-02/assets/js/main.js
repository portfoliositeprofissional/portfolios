(function () {
  'use strict';

  var reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var desktopMediaQuery = window.matchMedia('(min-width: 960px)');

  document.documentElement.classList.add('js-ready');

  /* 1. Header elevation and back-to-top via IntersectionObserver (no scroll listeners) */
  var sentinel = document.querySelector('.scroll-sentinel');
  var header = document.getElementById('site-header');
  var backToTop = document.getElementById('back-to-top');

  if (sentinel && 'IntersectionObserver' in window) {
    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolled = !entry.isIntersecting;
        if (header) {
          header.classList.toggle('is-elevated', scrolled);
        }
        if (backToTop) {
          backToTop.hidden = !scrolled;
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
      });
    });
  }

  /* 2. Progressive section reveal via IntersectionObserver */
  var revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length > 0) {
    if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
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
        { rootMargin: '0px 0px -48px 0px', threshold: 0.08 }
      );
      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    }
  }

  /* 3. Mobile navigation drawer */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNav = menuToggle ? document.getElementById(menuToggle.getAttribute('aria-controls')) : null;

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) {
      return;
    }
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    desktopMediaQuery.addEventListener('change', function (event) {
      if (event.matches) {
        setMenuOpen(false);
      }
    });
  }

  /* 4. Interactive Sector Tabs */
  var tabList = document.querySelector('[role="tablist"]');
  if (tabList) {
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll('[role="tab"]'));

    function activateTab(nextTab, moveFocus) {
      tabs.forEach(function (tab) {
        var isSelected = tab === nextTab;
        var panelId = tab.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');

        if (panel) {
          panel.hidden = !isSelected;
        }
      });

      if (moveFocus) {
        nextTab.focus();
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', function (event) {
        var targetIndex = null;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          targetIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          targetIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (event.key === 'Home') {
          targetIndex = 0;
        } else if (event.key === 'End') {
          targetIndex = tabs.length - 1;
        }

        if (targetIndex !== null) {
          event.preventDefault();
          activateTab(tabs[targetIndex], true);
        }
      });
    });
  }

  /* 5. FAQ Accordion */
  var faqTriggers = Array.prototype.slice.call(document.querySelectorAll('.faq-trigger'));
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      faqTriggers.forEach(function (other) {
        var otherPanelId = other.getAttribute('aria-controls');
        var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
        other.setAttribute('aria-expanded', 'false');
        if (otherPanel) {
          otherPanel.hidden = true;
        }
      });

      if (!isExpanded) {
        var panelId = trigger.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        trigger.setAttribute('aria-expanded', 'true');
        if (panel) {
          panel.hidden = false;
        }
      }
    });
  });

  /* 6. Bento Photographic Lightbox */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCloseBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  var lightboxTriggers = document.querySelectorAll('[data-lightbox-src]');
  var lastTrigger = null;

  function openLightbox(triggerEl) {
    if (!lightbox || !lightboxImg || !lightboxCaption) {
      return;
    }
    lastTrigger = triggerEl;
    lightboxImg.src = triggerEl.getAttribute('data-lightbox-src') || '';
    lightboxImg.alt = triggerEl.getAttribute('data-lightbox-alt') || '';
    lightboxCaption.textContent = triggerEl.getAttribute('data-lightbox-caption') || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) {
      return;
    }
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  lightboxTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      openLightbox(trigger);
    });
  });

  if (lightbox) {
    lightbox.querySelectorAll('[data-lightbox-close]').forEach(function (el) {
      el.addEventListener('click', closeLightbox);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        closeLightbox();
      } else if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    }
  });
})();
