/* ==========================================================================
   Espaço Vínculo Psicologia - Vanilla JavaScript Interactions
   Zero dependencies | Zero scroll-event listeners | Progressive enhancement
   ========================================================================== */

(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     1. Scroll Sentinel Observer (Header Elevation & Back-to-Top)
     ------------------------------------------------------------------------ */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('.site-header');
  const backToTop = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const passed = !entry.isIntersecting;
          if (header) {
            header.classList.toggle('is-scrolled', passed);
          }
          if (backToTop) {
            backToTop.classList.toggle('is-visible', passed);
          }
        });
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth'
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  const mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  function setMenuState(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 1025px)');
    const handleViewportChange = (e) => {
      if (e.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* ------------------------------------------------------------------------
     3. Accessible WAI-ARIA Modality Tabs (Atendimento)
     ------------------------------------------------------------------------ */
  const tabLists = document.querySelectorAll('[role="tablist"]');

  tabLists.forEach((tabList) => {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;

    function activateTab(nextTab, moveFocus) {
      tabs.forEach((tab) => {
        const isSelected = tab === nextTab;
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;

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

    if (window.location.hash) {
      const targetPanelId = window.location.hash.slice(1);
      const matchingTab = tabs.find(
        (tab) => tab.getAttribute('aria-controls') === targetPanelId
      );
      if (matchingTab) {
        activateTab(matchingTab, false);
      }
    }
  });

  /* ------------------------------------------------------------------------
     4. Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  const accordions = document.querySelectorAll('[data-accordion]');

  accordions.forEach((accordion) => {
    const triggers = Array.from(accordion.querySelectorAll('[data-accordion-trigger]'));

    triggers.forEach((trigger) => {
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      const initiallyOpen = trigger.getAttribute('aria-expanded') === 'true';
      panel.setAttribute('data-open', String(initiallyOpen));

      trigger.addEventListener('click', () => {
        const currentlyOpen = trigger.getAttribute('aria-expanded') === 'true';

        // Keep accordion calm and focused by closing sibling items
        triggers.forEach((otherTrigger) => {
          const otherId = otherTrigger.getAttribute('aria-controls');
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherTrigger !== trigger && otherPanel) {
            otherTrigger.setAttribute('aria-expanded', 'false');
            otherPanel.setAttribute('data-open', 'false');
          }
        });

        trigger.setAttribute('aria-expanded', String(!currentlyOpen));
        panel.setAttribute('data-open', String(!currentlyOpen));
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Gentle Section Reveal Observer
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll('[data-reveal]');

  if (revealItems.length) {
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-revealed'));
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

      revealItems.forEach((el) => revealObserver.observe(el));
    }
  }
})();
