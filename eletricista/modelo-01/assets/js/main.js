(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsIO = 'IntersectionObserver' in window;

  if (supportsIO && !prefersReducedMotion) {
    document.documentElement.classList.add('js-ready');
  }

  /* 1. Sticky Header Elevation & Back-to-Top via IntersectionObserver (zero scroll listeners) */
  var sentinel = document.querySelector('.scroll-sentinel');
  var header = document.querySelector('[data-header]');
  var backToTop = document.querySelector('[data-back-to-top]');

  if (supportsIO && sentinel) {
    var sentinelObserver = new IntersectionObserver(
      function (entries) {
        var entry = entries[0];
        var scrolled = !entry.isIntersecting;
        if (header) {
          header.classList.toggle('is-elevated', scrolled);
        }
        if (backToTop) {
          backToTop.classList.toggle('is-visible', scrolled);
        }
      },
      { threshold: 0 }
    );
    sentinelObserver.observe(sentinel);
  }

  /* 2. Accessible Mobile Menu */
  var menuToggle = document.querySelector('[data-menu-toggle]');
  var mobileNavId = menuToggle ? menuToggle.getAttribute('aria-controls') : null;
  var mobileNav = mobileNavId ? document.getElementById(mobileNavId) : null;

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) {
      return;
    }
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !isOpen;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setMenuOpen(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });

    if (window.matchMedia) {
      var desktopQuery = window.matchMedia('(min-width: 960px)');
      var handleViewportChange = function (e) {
        if (e.matches) {
          setMenuOpen(false);
        }
      };
      if (typeof desktopQuery.addEventListener === 'function') {
        desktopQuery.addEventListener('change', handleViewportChange);
      } else if (typeof desktopQuery.addListener === 'function') {
        desktopQuery.addListener(handleViewportChange);
      }
    }
  }

  /* 3. Interactive Quick Budget Selector */
  var budgetRoot = document.querySelector('[data-budget-selector]');
  if (budgetRoot) {
    var topicButtons = Array.prototype.slice.call(budgetRoot.querySelectorAll('[data-budget-topic]'));
    var previewEl = budgetRoot.querySelector('[data-budget-preview]');
    var ctaLink = budgetRoot.querySelector('[data-budget-cta]');
    var defaultLabel = previewEl ? previewEl.textContent : 'Atendimento elétrico residencial geral';
    var baseHref = ctaLink ? (ctaLink.getAttribute('data-base-href') || ctaLink.getAttribute('href')) : '';
    var selectedTopic = '';

    function updateBudgetState(nextTopic) {
      selectedTopic = selectedTopic === nextTopic ? '' : nextTopic;

      topicButtons.forEach(function (btn) {
        var topic = btn.getAttribute('data-budget-topic') || '';
        btn.setAttribute('aria-pressed', String(topic === selectedTopic));
      });

      if (previewEl) {
        previewEl.textContent = selectedTopic || defaultLabel;
      }

      if (ctaLink && baseHref) {
        if (selectedTopic) {
          var suffix = encodeURIComponent(' Assunto selecionado: ' + selectedTopic + '.');
          ctaLink.setAttribute('href', baseHref + suffix);
        } else {
          ctaLink.setAttribute('href', baseHref);
        }
      }
    }

    topicButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var topic = btn.getAttribute('data-budget-topic') || '';
        updateBudgetState(topic);
      });
    });
  }

  /* 4. FAQ Accordion */
  var faqTriggers = Array.prototype.slice.call(document.querySelectorAll('.faq-trigger'));
  if (faqTriggers.length > 0) {
    faqTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
        var panelId = trigger.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;

        faqTriggers.forEach(function (other) {
          if (other !== trigger) {
            other.setAttribute('aria-expanded', 'false');
            var otherPanelId = other.getAttribute('aria-controls');
            var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
            if (otherPanel) {
              otherPanel.hidden = true;
            }
          }
        });

        trigger.setAttribute('aria-expanded', String(!isExpanded));
        if (panel) {
          panel.hidden = isExpanded;
        }
      });
    });
  }

  /* 5. Progressive Reveal Animations */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (revealItems.length > 0 && supportsIO && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.08
      }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-revealed');
    });
  }
})();
