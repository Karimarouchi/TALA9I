/* ================================================
   Taalaki — Main JavaScript
   UI/UX: Scroll-nav, Reveal, Parallax, Counter
   ================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ────────────────────────────────────────────
     SCROLL PROGRESS INDICATOR
  ──────────────────────────────────────────── */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  const updateScrollProgress = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;
  };

  /* ────────────────────────────────────────────
     NAVBAR — transparent at top, frosted on scroll
  ──────────────────────────────────────────── */
  const nav = document.getElementById('main-nav');
  const updateNav = () => {
    if (!nav) return;
    nav.classList.toggle('nav-scrolled', window.scrollY > 24);
    updateScrollProgress();
  };
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // set correct state on mount
  updateScrollProgress();

  // Highlight current page in top/mobile navigation.
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('a.nav-link[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return;
    if (href === currentPath) {
      link.classList.add('active-page');
    }
  });

  /* ────────────────────────────────────────────
     SCROLL REVEAL — IntersectionObserver
  ──────────────────────────────────────────── */
  const revealEls = document.querySelectorAll(
    '.reveal, .reveal-left, .reveal-right, .reveal-scale'
  );
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.10, rootMargin: '0px 0px -56px 0px' }
  );
  revealEls.forEach((el) => revealObserver.observe(el));

  // Auto-apply reveal classes on inner pages for a smoother premium feel.
  const isHome = currentPath === 'index.html' || currentPath === '';
  if (!isHome) {
    const sectionBlocks = document.querySelectorAll('main section');
    sectionBlocks.forEach((section) => {
      const targets = Array.from(section.children).filter((child) => {
        return !child.classList.contains('reveal')
          && !child.classList.contains('reveal-left')
          && !child.classList.contains('reveal-right')
          && !child.classList.contains('reveal-scale');
      });
      targets.forEach((node, idx) => {
        node.classList.add('reveal');
        if (idx % 3 === 1) node.classList.add('delay-150');
        if (idx % 3 === 2) node.classList.add('delay-300');
        revealObserver.observe(node);
      });
    });
  }

  /* ────────────────────────────────────────────
     PARALLAX — hero background image
  ──────────────────────────────────────────── */
  const parallaxEl = document.querySelector('.parallax-hero');
  if (parallaxEl) {
    window.addEventListener(
      'scroll',
      () => {
        const offset = window.scrollY * 0.25;
        parallaxEl.style.transform = `translateY(${offset}px) scale(1.08)`;
      },
      { passive: true }
    );
  }

  /* ────────────────────────────────────────────
     ANIMATED COUNTERS
  ──────────────────────────────────────────── */
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const duration = 1600;
        const startTime = performance.now();

        const step = (now) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
          el.textContent = Math.round(eased * target) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.6 }
  );
  counters.forEach((el) => counterObserver.observe(el));

  /* ────────────────────────────────────────────
     SMOOTH ACTIVE NAV LINK — highlight on scroll
  ──────────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('nav a[href^="#"]');
  if (sections.length && navLinks.length) {
    const activeLinkObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              const active = link.getAttribute('href') === `#${id}`;
              link.classList.toggle('!text-tertiary', active);
              link.classList.toggle('!border-b-2', active);
              link.classList.toggle('!border-tertiary-fixed-dim', active);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach((s) => activeLinkObserver.observe(s));
  }

  /* ────────────────────────────────────────────
     TESTIMONIAL SLIDER
  ──────────────────────────────────────────── */
  const track = document.querySelector('.stories-track');
  const prevBtn = document.getElementById('stories-prev');
  const nextBtn = document.getElementById('stories-next');
  if (track && prevBtn && nextBtn) {
    const getCardWidth = () => {
      const card = track.querySelector('.story-card');
      return card ? card.getBoundingClientRect().width + 32 : 432;
    };
    prevBtn.addEventListener('click', () =>
      track.scrollBy({ left: -getCardWidth(), behavior: 'smooth' })
    );
    nextBtn.addEventListener('click', () =>
      track.scrollBy({ left: getCardWidth(), behavior: 'smooth' })
    );
  }

  /* ────────────────────────────────────────────
     MOBILE MENU TOGGLE
  ──────────────────────────────────────────── */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuCloseBtn = document.getElementById('mobile-menu-close');
  const menuOverlay = document.getElementById('mobile-menu-overlay');
  const closeMenu = () => document.body.classList.remove('menu-open');
  if (menuBtn && mobileMenu && menuOverlay) {
    menuBtn.addEventListener('click', () => {
      document.body.classList.add('menu-open');
    });
    menuOverlay.addEventListener('click', closeMenu);
    if (menuCloseBtn) {
      menuCloseBtn.addEventListener('click', closeMenu);
    }
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ────────────────────────────────────────────
     NEWSLETTER FORMS — submit feedback
  ──────────────────────────────────────────── */
  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const btn = form.querySelector('button[type="submit"]');
      if (!input || !btn) return;
      const original = btn.innerHTML;
      btn.innerHTML = '✓ Subscribed';
      btn.disabled = true;
      input.value = '';
      setTimeout(() => {
        btn.innerHTML = original;
        btn.disabled = false;
      }, 3000);
    });
  });

  // Add subtle lift interactions to core media and content cards.
  document.querySelectorAll('.rounded-2xl, .rounded-3xl, .story-card, .glass-card').forEach((el) => {
    el.classList.add('hover-lift');
  });

});
