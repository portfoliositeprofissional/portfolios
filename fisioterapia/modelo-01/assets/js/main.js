(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Header elevation & back-to-top via IntersectionObserver (no scroll listener) */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('[data-header]');
  const backToTop = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        const isPastTop = !entries[0].isIntersecting;
        if (header) {
          header.classList.toggle('is-scrolled', isPastTop);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', isPastTop);
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  /* 2. Mobile menu navigation */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = menuToggle
    ? document.getElementById(menuToggle.getAttribute('aria-controls') || '')
    : null;

  if (menuToggle && mobileNav) {
    const setMenuOpen = (isOpen, restoreFocus = false) => {
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute(
        'aria-label',
        isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
      );
      mobileNav.hidden = !isOpen;
      if (!isOpen && restoreFocus) {
        menuToggle.focus();
      }
    };

    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false, true);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 900px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* 3. Interactive Specialty Tabs (WAI-ARIA keyboard + click) */
  const tabContainers = document.querySelectorAll('[data-tabs]');
  tabContainers.forEach((container) => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = tabs
      .map((tab) => document.getElementById(tab.getAttribute('aria-controls') || ''))
      .filter(Boolean);

    if (!tabs.length || tabs.length !== panels.length) {
      return;
    }

    const activateTab = (targetTab, shouldFocus = false) => {
      tabs.forEach((tab, index) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');
        panels[index].hidden = !isSelected;
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab, false));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;

        switch (event.key) {
          case 'ArrowRight':
          case 'ArrowDown':
            nextIndex = (index + 1) % tabs.length;
            break;
          case 'ArrowLeft':
          case 'ArrowUp':
            nextIndex = (index - 1 + tabs.length) % tabs.length;
            break;
          case 'Home':
            nextIndex = 0;
            break;
          case 'End':
            nextIndex = tabs.length - 1;
            break;
          default:
            return;
        }

        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      });
    });
  });

  /* 4. FAQ Accordion */
  const faqGroups = document.querySelectorAll('[data-faq]');
  faqGroups.forEach((group) => {
    const triggers = Array.from(group.querySelectorAll('.faq-trigger'));

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach((otherTrigger) => {
          const item = otherTrigger.closest('.faq-item');
          const willOpen = otherTrigger === trigger && !isExpanded;
          otherTrigger.setAttribute('aria-expanded', String(willOpen));
          if (item) {
            item.classList.toggle('is-open', willOpen);
          }
        });
      });
    });
  });

  /* 5. Progressive Reveal via IntersectionObserver */
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach((el) => el.classList.add('is-visible'));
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
          threshold: 0.12,
          rootMargin: '0px 0px -32px 0px'
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }
})();
