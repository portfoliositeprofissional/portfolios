(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('[data-header]');
  const sentinel = document.querySelector('.scroll-sentinel');
  const backToTop = document.querySelector('[data-back-to-top]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  const revealNodes = document.querySelectorAll('[data-reveal]');

  /* Header elevation & Back-to-top visibility via IntersectionObserver */
  if ('IntersectionObserver' in window && sentinel) {
    const scrollObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const passedTop = !entry.isIntersecting;
          if (header) {
            header.classList.toggle('is-scrolled', passedTop);
          }
          if (backToTop) {
            backToTop.classList.toggle('is-visible', passedTop);
          }
        });
      },
      { threshold: 0 }
    );
    scrollObserver.observe(sentinel);
  }

  /* Back-to-top action */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* Accessible Mobile Menu */
  if (menuToggle && mobileNav) {
    const setMenuOpen = (isOpen) => {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      mobileNav.hidden = !isOpen;
      document.body.classList.toggle('nav-open', isOpen);
    };

    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 960px)');
    const handleViewportChange = (event) => {
      if (event.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    } else if (typeof desktopMedia.addListener === 'function') {
      desktopMedia.addListener(handleViewportChange);
    }
  }

  /* Respectful FAQ Accordion */
  if (faqTriggers.length > 0) {
    faqTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        const targetId = trigger.getAttribute('aria-controls');
        const targetPanel = targetId ? document.getElementById(targetId) : null;
        const parentItem = trigger.closest('.faq-item');

        faqTriggers.forEach((otherTrigger) => {
          if (otherTrigger !== trigger) {
            otherTrigger.setAttribute('aria-expanded', 'false');
            const otherId = otherTrigger.getAttribute('aria-controls');
            const otherPanel = otherId ? document.getElementById(otherId) : null;
            const otherItem = otherTrigger.closest('.faq-item');
            if (otherPanel) {
              otherPanel.hidden = true;
            }
            if (otherItem) {
              otherItem.classList.remove('is-open');
            }
          }
        });

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        if (targetPanel) {
          targetPanel.hidden = isExpanded;
        }
        if (parentItem) {
          parentItem.classList.toggle('is-open', !isExpanded);
        }
      });
    });
  }

  /* Progressive Reveal */
  if ('IntersectionObserver' in window && revealNodes.length > 0 && !prefersReducedMotion) {
    document.documentElement.classList.add('js-ready');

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
        threshold: 0.08,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    revealNodes.forEach((node) => {
      revealObserver.observe(node);
    });
  }
})();
