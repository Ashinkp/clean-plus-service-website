/**
 * CLEAN PLUS — Core UI & Navigation Script
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header Scroll State
  const header = document.querySelector('.site-header');
  if (header && header.classList.contains('site-header--transparent')) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  // 2. Mobile Hamburger Drawer
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    const closeMenu = () => {
      navToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    const openMenu = () => {
      navToggle.setAttribute('aria-expanded', 'true');
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) closeMenu();
      else openMenu();
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  // 3. Before / After Interactive Slider
  document.querySelectorAll('[data-ba-slider]').forEach((slider) => {
    const range = slider.querySelector('.ba-slider__range');
    if (!range) return;
    const updatePos = (val) => {
      const clamped = Math.max(5, Math.min(95, Number(val)));
      slider.style.setProperty('--ba-pos', `${clamped}%`);
    };
    updatePos(range.value);
    range.addEventListener('input', (e) => updatePos(e.target.value));
  });

  // 4. Subtle Desktop Cursor Halo & Magnetic CTAs
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (isFinePointer && !prefersReducedMotion) {
    const halo = document.createElement('div');
    halo.className = 'cursor-halo';
    halo.setAttribute('aria-hidden', 'true');
    document.body.appendChild(halo);

    let rafId = null;
    let mx = -100;
    let my = -100;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      halo.style.opacity = '1';
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          halo.style.left = `${mx}px`;
          halo.style.top = `${my}px`;
          rafId = null;
        });
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      halo.style.opacity = '0';
    });

    document.querySelectorAll('a, button, .ba-slider__range').forEach((el) => {
      el.addEventListener('mouseenter', () => halo.classList.add('is-active'));
      el.addEventListener('mouseleave', () => halo.classList.remove('is-active'));
    });

    // Gentle magnetic hover on primary CTA buttons
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }
})();
