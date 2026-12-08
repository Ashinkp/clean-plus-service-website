/**
 * CLEAN PLUS — Gallery Category Filtering & Accessible Lightbox
 */
(function () {
  'use strict';

  const filterButtons = document.querySelectorAll('[data-gallery-filter]');
  const cards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('gallery-lightbox');
  if (!cards.length || !lightbox) return;

  const lbImg = lightbox.querySelector('.lightbox__img');
  const lbCaption = lightbox.querySelector('.lightbox__caption');
  const lbClose = lightbox.querySelector('.lightbox__close');
  const lbPrev = lightbox.querySelector('.lightbox__nav--prev');
  const lbNext = lightbox.querySelector('.lightbox__nav--next');

  let visibleCards = [...cards];
  let currentIndex = 0;
  let lastTrigger = null;

  // Category Filtering
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-gallery-filter');
      filterButtons.forEach((b) => {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });

      cards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-category') === cat;
        card.classList.toggle('is-hidden', !match);
      });

      visibleCards = cards.filter((c) => !c.classList.contains('is-hidden'));
    });
  });

  function renderLightbox(index) {
    if (!visibleCards.length) return;
    currentIndex = (index + visibleCards.length) % visibleCards.length;
    const card = visibleCards[currentIndex];
    const img = card.querySelector('img');
    const title = card.getAttribute('data-title') || img.alt;
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = `${title} (${currentIndex + 1} / ${visibleCards.length})`;
  }

  function openLightbox(card) {
    visibleCards = cards.filter((c) => !c.classList.contains('is-hidden'));
    const idx = visibleCards.indexOf(card);
    lastTrigger = document.activeElement;
    renderLightbox(idx >= 0 ? idx : 0);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  cards.forEach((card) => {
    const trigger = card.querySelector('.gallery-card__trigger');
    if (trigger) {
      trigger.addEventListener('click', () => openLightbox(card));
    }
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => renderLightbox(currentIndex - 1));
  lbNext.addEventListener('click', () => renderLightbox(currentIndex + 1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowLeft') renderLightbox(currentIndex - 1);
    else if (e.key === 'ArrowRight') renderLightbox(currentIndex + 1);
  });
})();
