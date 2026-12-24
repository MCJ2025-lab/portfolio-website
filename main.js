/* ==========================================================================
   MIGUEL JOSE — EDITORIAL MINIMALIST INTERACTIONS
   1. Smooth Left-to-Right Fast-to-Slow Reveal (on load + every scroll down)
   2. Mobile Navigation Drawer
   3. Dynamic Age Calculator
   4. Creations Category Filter + YouTube Lightbox Modal
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. LEFT-TO-RIGHT REVEAL ENGINE (On Load + Every Time You Scroll Down)
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('.reveal-ltr, .reveal-line'));

  if (revealNodes.length > 0) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealNodes.forEach((el) => el.classList.add('is-visible'));
    } else {
      let batchCounter = 0;
      let batchResetTimer = null;

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const el = entry.target;

            if (entry.isIntersecting) {
              // Respect explicit data-delay if provided; otherwise auto-stagger elements entering together
              const explicitDelay = el.getAttribute('data-delay');
              if (explicitDelay !== null) {
                el.style.setProperty('--delay', explicitDelay + 'ms');
              } else {
                const staggerMs = Math.min(batchCounter * 85, 510);
                el.style.setProperty('--delay', staggerMs + 'ms');
                batchCounter += 1;
                clearTimeout(batchResetTimer);
                batchResetTimer = setTimeout(() => {
                  batchCounter = 0;
                }, 140);
              }
              el.classList.add('is-visible');
            } else {
              // If the element is now completely BELOW the viewport (user scrolled back up),
              // reset it so scrolling down again plays the smooth left-to-right slide-in!
              if (entry.boundingClientRect.top > window.innerHeight * 0.98) {
                el.classList.remove('is-visible');
              }
            }
          });
        },
        {
          threshold: 0.08,
          rootMargin: '0px 0px -24px 0px',
        }
      );

      // Start observing on next animation frame so above-the-fold items visibly slide in on load
      requestAnimationFrame(() => {
        revealNodes.forEach((el) => observer.observe(el));
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. MOBILE NAVIGATION DRAWER
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  const navBackdrop = document.querySelector('.nav-backdrop');

  if (navToggle && navLinks) {
    const closeNav = () => {
      navLinks.classList.remove('open');
      navToggle.classList.remove('active');
      if (navBackdrop) navBackdrop.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('active', isOpen);
      if (navBackdrop) navBackdrop.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    if (navBackdrop) navBackdrop.addEventListener('click', closeNav);
    navLinks.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeNav));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ------------------------------------------------------------------------
     3. DYNAMIC AGE (Born April 15, 1999)
     ------------------------------------------------------------------------ */
  const ageEl = document.getElementById('age');
  if (ageEl) {
    const birthDate = new Date(1999, 3, 15);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const hasHadBirthday =
      today.getMonth() > birthDate.getMonth() ||
      (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
    if (!hasHadBirthday) age -= 1;
    ageEl.textContent = String(age);
  }

  /* ------------------------------------------------------------------------
     4. CREATIONS FILTER TABS + YOUTUBE LIGHTBOX
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const videoCards = document.querySelectorAll('.video-card');

  if (filterBtns.length > 0 && videoCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-filter');

        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        let visibleIdx = 0;
        videoCards.forEach((card) => {
          const cardCat = card.getAttribute('data-category');
          const matches = category === 'all' || cardCat === category;

          if (matches) {
            card.classList.remove('hidden-card');
            card.classList.remove('is-visible');
            card.style.setProperty('--delay', Math.min(visibleIdx * 65, 390) + 'ms');
            visibleIdx += 1;
            requestAnimationFrame(() => {
              requestAnimationFrame(() => card.classList.add('is-visible'));
            });
          } else {
            card.classList.add('hidden-card');
          }
        });
      });
    });
  }

  const lightbox = document.getElementById('video-lightbox');
  const lightboxDialog = document.getElementById('lightbox-dialog');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxFrameWrap = document.getElementById('lightbox-frame-wrap');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox && lightboxFrameWrap) {
    const openLightbox = (videoId, title, isVertical) => {
      if (lightboxTitle) lightboxTitle.textContent = title || 'Video Preview';
      if (lightboxDialog) {
        lightboxDialog.classList.toggle('vertical', Boolean(isVertical));
      }
      lightboxFrameWrap.innerHTML = `<iframe
        src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0"
        title="${title ? title.replace(/"/g, '&quot;') : 'Video'}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowfullscreen></iframe>`;
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.classList.remove('open');
      lightboxFrameWrap.innerHTML = '';
      document.body.style.overflow = '';
    };

    document.querySelectorAll('.video-thumb-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const videoId = btn.getAttribute('data-video-id');
        const title = btn.getAttribute('data-video-title');
        const isVertical = btn.getAttribute('data-vertical') === 'true';
        if (videoId) openLightbox(videoId, title, isVertical);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }
})();
