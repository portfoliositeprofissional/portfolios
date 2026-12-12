(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  /* ---------------------------------------------------------
     1. Header Elevation & Back-to-Top via IntersectionObserver
        (Zero window scroll listeners)
  --------------------------------------------------------- */
  const sentinel = document.querySelector('.scroll-sentinel');
  const header = document.querySelector('[data-header]');
  const backToTop = document.querySelector('[data-back-to-top]');

  if (sentinel && 'IntersectionObserver' in window) {
    const sentinelObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const scrolledPast = !entry.isIntersecting;
        if (header) {
          header.classList.toggle('is-scrolled', scrolledPast);
        }
        if (backToTop) {
          backToTop.hidden = !scrolledPast;
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  /* ---------------------------------------------------------
     2. Progressive Reveal Observer
  --------------------------------------------------------- */
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (revealNodes.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach((node) => node.classList.add('is-visible'));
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
        { rootMargin: '0px 0px -6% 0px', threshold: 0.08 }
      );
      revealNodes.forEach((node) => revealObserver.observe(node));
    }
  }

  /* ---------------------------------------------------------
     3. Mobile Navigation Drawer
  --------------------------------------------------------- */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');
  const desktopMedia = window.matchMedia('(min-width: 900px)');

  const setMenuState = (open) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileNav.hidden = !open;
    document.body.classList.toggle('is-locked', open);
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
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

    const handleDesktopChange = (event) => {
      if (event.matches && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
      }
    };

    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleDesktopChange);
    }
  }

  /* ---------------------------------------------------------
     4. Accessible FAQ Accordion
  --------------------------------------------------------- */
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      faqTriggers.forEach((otherTrigger) => {
        if (otherTrigger !== trigger) {
          otherTrigger.setAttribute('aria-expanded', 'false');
          const otherId = otherTrigger.getAttribute('aria-controls');
          const otherPanel = otherId ? document.getElementById(otherId) : null;
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  /* ---------------------------------------------------------
     5. Accessible Gallery Lightbox
  --------------------------------------------------------- */
  const lightbox = document.getElementById('gallery-lightbox');
  const lightboxImage = document.getElementById('lightbox-image');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));

  if (lightbox && lightboxImage && galleryTriggers.length > 0) {
    const items = galleryTriggers.map((trigger) => {
      const img = trigger.querySelector('img');
      return {
        src: trigger.dataset.lightboxSrc || (img ? img.getAttribute('src') : ''),
        title: trigger.dataset.lightboxTitle || '',
        caption: trigger.dataset.lightboxCaption || '',
        alt: trigger.dataset.lightboxAlt || (img ? img.getAttribute('alt') : 'Estudo arquitetônico'),
        width: img ? img.getAttribute('width') : '960',
        height: img ? img.getAttribute('height') : '720',
      };
    });

    let currentIndex = 0;
    let lastFocusedElement = null;

    const closeButtons = lightbox.querySelectorAll('[data-lightbox-close]');
    const prevButton = lightbox.querySelector('[data-lightbox-prev]');
    const nextButton = lightbox.querySelector('[data-lightbox-next]');
    const primaryCloseButton = lightbox.querySelector('.lightbox-close');

    const renderSlide = (index) => {
      const total = items.length;
      currentIndex = ((index % total) + total) % total;
      const item = items[currentIndex];

      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt;
      if (item.width) lightboxImage.setAttribute('width', item.width);
      if (item.height) lightboxImage.setAttribute('height', item.height);

      if (lightboxTitle) lightboxTitle.textContent = item.title;
      if (lightboxCaption) lightboxCaption.textContent = item.caption;
      if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${total}`;
    };

    const openLightbox = (index, triggerElement) => {
      lastFocusedElement = triggerElement || document.activeElement;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('is-locked');
      if (primaryCloseButton) {
        primaryCloseButton.focus();
      }
    };

    const closeLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('is-locked');
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    };

    galleryTriggers.forEach((trigger, index) => {
      trigger.addEventListener('click', () => openLightbox(index, trigger));
    });

    closeButtons.forEach((button) => {
      button.addEventListener('click', closeLightbox);
    });

    if (prevButton) {
      prevButton.addEventListener('click', () => renderSlide(currentIndex - 1));
    }

    if (nextButton) {
      nextButton.addEventListener('click', () => renderSlide(currentIndex + 1));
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
      } else if (event.key === 'Tab') {
        const focusable = Array.from(
          lightbox.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')
        );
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
