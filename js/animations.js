/**
 * CLEAN PLUS — Lightweight Scroll Reveal & Parallax Motion
 * Falls back cleanly and respects prefers-reduced-motion.
 */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealTargets = document.querySelectorAll('[data-reveal], .reveal-line');

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealTargets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = entry.target.getAttribute('data-reveal-delay');
          if (delay) {
            entry.target.style.transitionDelay = `${delay}ms`;
          }
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
  );

  revealTargets.forEach((el) => observer.observe(el));

  // Subtle Hero Background Parallax
  const parallaxEl = document.querySelector('[data-parallax]');
  if (parallaxEl) {
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.18, 90);
          parallaxEl.style.transform = `scale(1.04) translateY(${offset}px)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }
})();
