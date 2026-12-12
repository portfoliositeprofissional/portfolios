/* Clínica Equilibrium Fisioterapia - Progressive Vanilla JS */

(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');

  if (menuToggle && mobileNav) {
    const closeMenu = (restoreFocus = false) => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Abrir menu de navegação');
      mobileNav.hidden = true;
      if (restoreFocus) {
        menuToggle.focus();
      }
    };

    const openMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Fechar menu de navegação');
      mobileNav.hidden = false;
    };

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => closeMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu(true);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !mobileNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        closeMenu(false);
      }
    };
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    }
  }

  /* 2. Header Elevation & Back-to-Top via IntersectionObserver (zero scroll listeners) */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('.site-header');
  const backToTopBtn = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isScrolled = !entry.isIntersecting;
          if (header) {
            header.classList.toggle('is-scrolled', isScrolled);
          }
          if (backToTopBtn) {
            backToTopBtn.classList.toggle('is-visible', isScrolled);
          }
        });
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* 3. Progressive Reveal via IntersectionObserver */
  const revealElements = document.querySelectorAll('.reveal');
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
          rootMargin: '0px 0px -40px 0px',
          threshold: 0.08,
        }
      );

      revealElements.forEach((el) => revealObserver.observe(el));
    }
  }

  /* 4. Accessible FAQ Accordion */
  const accordionGroups = document.querySelectorAll('[data-accordion]');
  accordionGroups.forEach((group) => {
    const triggers = group.querySelectorAll('.faq-trigger');
    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const currentItem = trigger.closest('.faq-item');
        if (!currentItem) return;
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';

        triggers.forEach((otherTrigger) => {
          const otherItem = otherTrigger.closest('.faq-item');
          otherTrigger.setAttribute('aria-expanded', 'false');
          if (otherItem) {
            otherItem.classList.remove('is-open');
          }
        });

        if (!isOpen) {
          trigger.setAttribute('aria-expanded', 'true');
          currentItem.classList.add('is-open');
        }
      });
    });
  });

  /* 5. Interactive Facility Lightbox (estrutura.html) */
  const lightbox = document.getElementById('facility-lightbox');
  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox-trigger]'));

  if (lightbox && galleryTriggers.length > 0) {
    const lightboxImg = lightbox.querySelector('#lightbox-image');
    const lightboxTitle = lightbox.querySelector('#lightbox-title');
    const lightboxCaption = lightbox.querySelector('#lightbox-caption');
    const lightboxCounter = lightbox.querySelector('#lightbox-counter');
    const closeBtn = lightbox.querySelector('[data-lightbox-close]');
    const prevBtn = lightbox.querySelector('[data-lightbox-prev]');
    const nextBtn = lightbox.querySelector('[data-lightbox-next]');

    const items = [];
    const seenIndexes = new Set();

    galleryTriggers.forEach((trigger) => {
      const idx = Number(trigger.getAttribute('data-index'));
      if (!seenIndexes.has(idx)) {
        seenIndexes.add(idx);
        items[idx] = {
          src: trigger.getAttribute('data-src') || '',
          alt: trigger.getAttribute('data-alt') || '',
          title: trigger.getAttribute('data-title') || '',
          caption: trigger.getAttribute('data-caption') || '',
        };
      }
    });

    let currentIndex = 0;
    let lastFocusedElement = null;

    const getFocusableElements = () =>
      Array.from(
        lightbox.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )
      );

    const renderSlide = (index) => {
      const total = items.length;
      if (total === 0) return;
      currentIndex = (index + total) % total;
      const item = items[currentIndex];
      if (!item) return;

      if (lightboxImg) {
        lightboxImg.src = item.src;
        lightboxImg.alt = item.alt;
      }
      if (lightboxTitle) {
        lightboxTitle.textContent = item.title;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = item.caption;
      }
      if (lightboxCounter) {
        lightboxCounter.textContent = `Ambiente ${currentIndex + 1} de ${total}`;
      }
    };

    const openLightbox = (index, triggerElement) => {
      lastFocusedElement = triggerElement || document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) {
        closeBtn.focus();
      }
    };

    const closeLightbox = () => {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    };

    galleryTriggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const index = Number(trigger.getAttribute('data-index')) || 0;
        openLightbox(index, trigger);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeLightbox);
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
    }

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderSlide(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderSlide(currentIndex + 1);
      } else if (event.key === 'Tab') {
        const focusable = getFocusableElements();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }
})();
