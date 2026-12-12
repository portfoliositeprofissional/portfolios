(() => {
  'use strict';

  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('.scroll-sentinel');
  const backToTop = document.querySelector('[data-back-to-top]');

  /* Header elevation & Back-to-top via IntersectionObserver (zero scroll listener) */
  if ('IntersectionObserver' in window && sentinel) {
    const scrollObserver = new IntersectionObserver(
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
    scrollObserver.observe(sentinel);
  }

  /* Mobile Navigation Toggle */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isExpanded);
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    const desktopMedia = window.matchMedia('(min-width: 960px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleViewportChange);
    }
  }

  /* FAQ Accordion */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const targetPanel = panelId ? document.getElementById(panelId) : null;

      faqTriggers.forEach((otherTrigger) => {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
          const otherPanelId = otherTrigger.getAttribute('aria-controls');
          const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
          if (otherPanel) {
            otherPanel.hidden = true;
          }
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (targetPanel) {
        targetPanel.hidden = isExpanded;
      }
    });
  });

  /* Accessible Vanilla JS Gallery Lightbox */
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox-index]'));

  if (lightbox && lightboxImg && lightboxCaption && galleryTriggers.length > 0) {
    const items = galleryTriggers.map((btn) => {
      const img = btn.querySelector('img');
      return {
        src: btn.getAttribute('data-lightbox-src') || (img ? img.getAttribute('src') : ''),
        alt: btn.getAttribute('data-lightbox-alt') || (img ? img.getAttribute('alt') : ''),
        caption: btn.getAttribute('data-lightbox-caption') || '',
        width: img ? img.getAttribute('width') : '960',
        height: img ? img.getAttribute('height') : '640',
        trigger: btn
      };
    });

    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('[data-lightbox-prev]');
    const nextBtn = lightbox.querySelector('[data-lightbox-next]');
    const closeTargets = lightbox.querySelectorAll('[data-lightbox-close]');
    const focusableButtons = [closeBtn, prevBtn, nextBtn].filter(Boolean);

    let currentIndex = 0;
    let lastFocusedElement = null;

    function renderSlide(index) {
      currentIndex = (index + items.length) % items.length;
      const item = items[currentIndex];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      if (item.width) lightboxImg.setAttribute('width', item.width);
      if (item.height) lightboxImg.setAttribute('height', item.height);
      lightboxCaption.textContent = item.caption;
      if (lightboxCounter) {
        lightboxCounter.textContent = `${currentIndex + 1} / ${items.length}`;
      }
    }

    function openLightbox(index, triggerEl) {
      lastFocusedElement = triggerEl || document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('no-scroll');
      if (closeBtn) {
        closeBtn.focus();
      }
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('no-scroll');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    }

    galleryTriggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => openLightbox(idx, btn));
    });

    closeTargets.forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));
    }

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
      } else if (event.key === 'Tab' && focusableButtons.length > 0) {
        const first = focusableButtons[0];
        const last = focusableButtons[focusableButtons.length - 1];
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

  /* Scroll Reveal via IntersectionObserver */
  const revealNodes = Array.from(document.querySelectorAll('.reveal'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealNodes.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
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
        { rootMargin: '0px 0px -60px 0px', threshold: 0.08 }
      );

      revealNodes.forEach((node) => revealObserver.observe(node));
    }
  }
})();
