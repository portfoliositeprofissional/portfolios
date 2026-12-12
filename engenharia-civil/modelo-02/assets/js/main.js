(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Header elevation & Back-to-top via IntersectionObserver (zero scroll listeners) */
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

  /* 2. Progressive reveal animations */
  const revealNodes = document.querySelectorAll('.reveal');
  if (!reducedMotion && 'IntersectionObserver' in window && revealNodes.length > 0) {
    root.classList.add('js-ready');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* 3. Mobile navigation drawer */
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  const setMenuOpen = (open) => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !open;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    const desktopMedia = window.matchMedia('(min-width: 920px)');
    const handleDesktopChange = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };
    if (typeof desktopMedia.addEventListener === 'function') {
      desktopMedia.addEventListener('change', handleDesktopChange);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* 4. FAQ Accordion */
  const faqTriggers = Array.from(document.querySelectorAll('.faq-trigger'));

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      faqTriggers.forEach((otherTrigger) => {
        const panelId = otherTrigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        otherTrigger.setAttribute('aria-expanded', 'false');
        if (panel) {
          panel.hidden = true;
        }
      });

      if (!isExpanded) {
        const targetId = trigger.getAttribute('aria-controls');
        const targetPanel = targetId ? document.getElementById(targetId) : null;
        trigger.setAttribute('aria-expanded', 'true');
        if (targetPanel) {
          targetPanel.hidden = false;
        }
      }
    });
  });

  /* 5. Structural Bento Lightbox Modal */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-trigger]'));
  const lightboxCloseEls = document.querySelectorAll('[data-lightbox-close]');
  const lightboxPrev = document.querySelector('[data-lightbox-prev]');
  const lightboxNext = document.querySelector('[data-lightbox-next]');

  if (lightbox && lightboxImg && lightboxCaption && lightboxCounter && lightboxTriggers.length > 0) {
    const galleryItems = lightboxTriggers.map((btn) => {
      const img = btn.querySelector('img');
      const titleEl = btn.querySelector('.bento-caption-title');
      return {
        src: img ? img.getAttribute('src') : './assets/images/gallery.webp',
        alt: img && img.alt ? img.alt : 'Registro de obra da Monolito Engenharia e Construções',
        caption: titleEl ? titleEl.textContent.trim() : (img ? img.alt : 'Registro de obra')
      };
    });

    let activeIndex = 0;
    let lastTrigger = null;

    const renderSlide = (index) => {
      activeIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[activeIndex];
      lightboxImg.setAttribute('src', item.src);
      lightboxImg.setAttribute('alt', item.alt);
      lightboxCaption.textContent = item.caption;
      lightboxCounter.textContent = `${activeIndex + 1} / ${galleryItems.length}`;
    };

    const openLightbox = (index, triggerEl) => {
      lastTrigger = triggerEl || null;
      renderSlide(index);
      lightbox.hidden = false;
      document.body.classList.add('no-scroll');
      const closeBtn = lightbox.querySelector('.lightbox-close');
      if (closeBtn) {
        closeBtn.focus();
      }
    };

    const closeLightbox = () => {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove('no-scroll');
      if (lastTrigger) {
        lastTrigger.focus();
      }
    };

    lightboxTriggers.forEach((btn, idx) => {
      btn.addEventListener('click', () => openLightbox(idx, btn));
    });

    lightboxCloseEls.forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', () => renderSlide(activeIndex - 1));
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', () => renderSlide(activeIndex + 1));
    }

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderSlide(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderSlide(activeIndex + 1);
      }
    });
  }
})();
