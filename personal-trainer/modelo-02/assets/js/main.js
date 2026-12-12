/* ==========================================================================
   Studio Lacerda Personal - Vanilla JS Interactions (Zero Scroll Listeners)
   ========================================================================== */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Header Elevation & Back-to-Top via IntersectionObserver
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.scroll-sentinel');
  const backToTop = document.querySelector('[data-back-to-top]');
  const heroSection = document.querySelector('#inicio');

  if ('IntersectionObserver' in window) {
    if (header && sentinel) {
      const headerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            header.classList.toggle('is-scrolled', !entry.isIntersecting);
          });
        },
        { rootMargin: '0px', threshold: 0 }
      );
      headerObserver.observe(sentinel);
    }

    if (backToTop && heroSection) {
      const topObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            backToTop.classList.toggle('is-visible', !entry.isIntersecting);
          });
        },
        { rootMargin: '0px', threshold: 0.1 }
      );
      topObserver.observe(heroSection);
    }
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.querySelector('#mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileNav.hidden = true;
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
      mobileNav.hidden = false;
      document.body.style.overflow = 'hidden';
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

    const desktopMedia = window.matchMedia('(min-width: 961px)');
    const handleMediaChange = (event) => {
      if (event.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleMediaChange);
    }
  }

  /* ------------------------------------------------------------------------
     3. Interactive Format Switcher (WAI-ARIA Tabs)
     ------------------------------------------------------------------------ */
  const tabList = document.querySelector('[role="tablist"]');

  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

    const activateTab = (targetTab, moveFocus) => {
      tabs.forEach((tab) => {
        const isSelected = tab === targetTab;
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');

        if (panel) {
          panel.hidden = !isSelected;
        }
      });

      if (moveFocus) {
        targetTab.focus();
      }
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(tab, false);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;

        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          nextIndex = (index + 1) % tabs.length;
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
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
     4. FAQ Accordion (.faq-trigger)
     ------------------------------------------------------------------------ */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';

      faqTriggers.forEach((otherTrigger) => {
        const otherPanelId = otherTrigger.getAttribute('aria-controls');
        const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
        otherTrigger.setAttribute('aria-expanded', 'false');
        if (otherPanel) {
          otherPanel.classList.remove('is-open');
          otherPanel.setAttribute('aria-hidden', 'true');
        }
      });

      if (!isOpen) {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        trigger.setAttribute('aria-expanded', 'true');
        if (panel) {
          panel.classList.add('is-open');
          panel.setAttribute('aria-hidden', 'false');
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
     5. Progressive Entrance Reveals (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealNodes = document.querySelectorAll('[data-reveal]');

  if (revealNodes.length > 0) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-revealed'));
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
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      revealNodes.forEach((node) => revealObserver.observe(node));
    }
  }
})();
