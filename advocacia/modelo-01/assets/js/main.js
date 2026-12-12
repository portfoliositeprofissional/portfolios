(function () {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     Header Elevation & Back-to-Top via IntersectionObserver (Zero scroll events)
     -------------------------------------------------------------------------- */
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

  /* --------------------------------------------------------------------------
     Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  const mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  function setMenuState(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.hidden = !isOpen;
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

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        header &&
        !header.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 900px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        setMenuState(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* --------------------------------------------------------------------------
     Interactive Practice Areas Directory (WAI-ARIA Tabs)
     -------------------------------------------------------------------------- */
  const tabsRoot = document.querySelector('[data-tabs]');
  if (tabsRoot) {
    const tabs = Array.from(tabsRoot.querySelectorAll('[role="tab"]'));
    const panels = Array.from(tabsRoot.querySelectorAll('[role="tabpanel"]'));

    function activateTab(targetTab, shouldFocus) {
      const panelId = targetTab.getAttribute('aria-controls');

      tabs.forEach((tab) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== panelId;
      });

      if (shouldFocus) {
        targetTab.focus();
      }
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        activateTab(tab, false);

        if (window.innerWidth < 900) {
          const panelId = tab.getAttribute('aria-controls');
          const activePanel = panelId ? document.getElementById(panelId) : null;
          if (activePanel) {
            const rect = activePanel.getBoundingClientRect();
            if (rect.top > window.innerHeight * 0.72) {
              activePanel.scrollIntoView({
                behavior: prefersReducedMotion ? 'auto' : 'smooth',
                block: 'nearest'
              });
            }
          }
        }
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;

        switch (event.key) {
          case 'ArrowDown':
          case 'ArrowRight':
            nextIndex = (index + 1) % tabs.length;
            break;
          case 'ArrowUp':
          case 'ArrowLeft':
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
  }

  /* --------------------------------------------------------------------------
     FAQ Accordion
     -------------------------------------------------------------------------- */
  const faqRoot = document.querySelector('[data-faq]');
  if (faqRoot) {
    const triggers = Array.from(faqRoot.querySelectorAll('.faq-trigger'));

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach((otherTrigger) => {
          const otherPanelId = otherTrigger.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherPanel) {
            otherPanel.hidden = true;
          }
        });

        if (!isExpanded) {
          const panelId = trigger.getAttribute('aria-controls');
          const panel = panelId ? document.getElementById(panelId) : null;
          trigger.setAttribute('aria-expanded', 'true');
          if (panel) {
            panel.hidden = false;
          }
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     Progressive Reveal Observer
     -------------------------------------------------------------------------- */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));
  if (revealElements.length > 0) {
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
          rootMargin: '0px 0px -8% 0px',
          threshold: 0.08
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }
})();
