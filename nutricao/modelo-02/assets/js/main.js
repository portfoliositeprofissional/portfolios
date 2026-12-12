(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation Drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileNav.hidden = true;
    };

    const openMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
      mobileNav.hidden = false;
    };

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        closeMenu();
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* 2. Header Elevation & Back-to-Top via IntersectionObserver (zero scroll listeners) */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('[data-header]');
  const backToTop = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPastTop = !entry.isIntersecting;

        if (header) {
          header.classList.toggle('is-scrolled', scrolledPastTop);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolledPastTop);
        }
      },
      { threshold: 0 }
    );

    sentinelObserver.observe(sentinel);
  }

  /* 3. FAQ Accordion */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  if (faqTriggers.length > 0) {
    const setPanelState = (trigger, expand) => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      trigger.setAttribute('aria-expanded', String(expand));
      if (panel) {
        panel.hidden = !expand;
      }
    };

    faqTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => {
        const currentlyExpanded = trigger.getAttribute('aria-expanded') === 'true';

        faqTriggers.forEach((otherTrigger) => {
          if (otherTrigger !== trigger) {
            setPanelState(otherTrigger, false);
          }
        });

        setPanelState(trigger, !currentlyExpanded);
      });

      trigger.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          faqTriggers[(index + 1) % faqTriggers.length].focus();
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          faqTriggers[(index - 1 + faqTriggers.length) % faqTriggers.length].focus();
        } else if (event.key === 'Home') {
          event.preventDefault();
          faqTriggers[0].focus();
        } else if (event.key === 'End') {
          event.preventDefault();
          faqTriggers[faqTriggers.length - 1].focus();
        }
      });
    });
  }

  /* 4. Progressive Reveal via IntersectionObserver */
  const revealElements = Array.from(document.querySelectorAll('[data-reveal]'));

  if (revealElements.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    document.documentElement.classList.add('js-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  }
})();
