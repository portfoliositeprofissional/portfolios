(() => {
  'use strict';

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js-ready');

  /* 1. Sticky Header Elevation & Back-to-Top via IntersectionObserver */
  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.scroll-sentinel');
  const backToTopBtn = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        const isAtTop = entries[0].isIntersecting;
        if (header) {
          header.classList.toggle('is-scrolled', !isAtTop);
        }
        if (backToTopBtn) {
          backToTopBtn.classList.toggle('is-visible', !isAtTop);
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* 2. Progressive Reveal Animations via IntersectionObserver */
  const revealItems = document.querySelectorAll('.reveal');

  if (revealItems.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-revealed'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -32px 0px'
        }
      );

      revealItems.forEach((item) => revealObserver.observe(item));
    }
  }

  /* 3. Mobile Navigation Drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = (restoreFocus = false) => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileNav.hidden = true;
      document.body.classList.remove('menu-open');
      if (restoreFocus) {
        menuToggle.focus();
      }
    };

    const openMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
      mobileNav.hidden = false;
      document.body.classList.add('menu-open');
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
      link.addEventListener('click', () => closeMenu());
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 861px)');
    const handleBreakpointChange = (event) => {
      if (event.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleBreakpointChange);
    }
  }

  /* 4. Horizontal Scroll-Snap Modalities Strip with Prev/Next Controls */
  const stripTrack = document.querySelector('[data-strip-track]');
  const prevBtn = document.querySelector('[data-strip-prev]');
  const nextBtn = document.querySelector('[data-strip-next]');
  const stripCards = stripTrack ? stripTrack.querySelectorAll('[data-strip-card]') : [];

  if (stripTrack && prevBtn && nextBtn && stripCards.length > 0) {
    const getStepWidth = () => {
      const cardRect = stripCards[0].getBoundingClientRect();
      const styles = window.getComputedStyle(stripTrack);
      const gap = parseFloat(styles.columnGap || styles.gap || '20') || 20;
      return cardRect.width + gap;
    };

    prevBtn.addEventListener('click', () => {
      stripTrack.scrollBy({
        left: -getStepWidth(),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });

    nextBtn.addEventListener('click', () => {
      stripTrack.scrollBy({
        left: getStepWidth(),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });

    if ('IntersectionObserver' in window) {
      const firstCard = stripCards[0];
      const lastCard = stripCards[stripCards.length - 1];

      const edgeObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.target === firstCard) {
              prevBtn.disabled = entry.intersectionRatio >= 0.95;
            }
            if (entry.target === lastCard) {
              nextBtn.disabled = entry.intersectionRatio >= 0.95;
            }
          });
        },
        {
          root: stripTrack,
          threshold: [0.95]
        }
      );

      edgeObserver.observe(firstCard);
      edgeObserver.observe(lastCard);
    }
  }

  /* 5. Accessible FAQ Accordion */
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      const parentItem = trigger.closest('.faq-item');

      if (!panel) return;

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.hidden = isExpanded;

      if (parentItem) {
        parentItem.classList.toggle('is-open', !isExpanded);
      }
    });
  });
})();
