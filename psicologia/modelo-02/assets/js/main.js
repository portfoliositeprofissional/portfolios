(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation Toggle */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  const mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  const setMenuState = (isOpen) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !isOpen;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!expanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (!isExpanded) return;
      const header = document.querySelector('[data-header]');
      if (header && !header.contains(event.target)) {
        setMenuState(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 861px)');
    const handleViewportChange = (e) => {
      if (e.matches) setMenuState(false);
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* 2. Minimalist Hairline FAQ Accordion */
  const faqRoot = document.querySelector('[data-faq]');
  if (faqRoot) {
    const triggers = Array.from(faqRoot.querySelectorAll('.faq-trigger'));

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const currentItem = trigger.closest('.faq-item');
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach((otherTrigger) => {
          const otherItem = otherTrigger.closest('.faq-item');
          otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherItem) otherItem.classList.remove('is-open');
        });

        if (!isExpanded && currentItem) {
          trigger.setAttribute('aria-expanded', 'true');
          currentItem.classList.add('is-open');
        }
      });
    });
  }

  /* 3. Header Elevation & Back-to-Top via IntersectionObserver (Zero scroll events) */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('[data-header]');
  const backToTop = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPastTop = !entry.isIntersecting;
        if (header) header.classList.toggle('is-scrolled', scrolledPastTop);
        if (backToTop) backToTop.classList.toggle('is-visible', scrolledPastTop);
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  /* 4. Gentle Below-the-Fold Reveal via IntersectionObserver */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (revealItems.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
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
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.08
        }
      );

      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }
})();
