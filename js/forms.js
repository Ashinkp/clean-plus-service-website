/**
 * CLEAN PLUS — Reviews Carousel, Formspree Review Form, and Contact WhatsApp Form
 */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '918590761649';

  // 1. Reviews Animated Carousel (reviews.html)
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const track = carousel.querySelector('.carousel__track');
    const slides = Array.from(carousel.querySelectorAll('.review-slide'));
    const dotsWrap = carousel.querySelector('.carousel__dots');
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let active = 0;
    let timer = null;

    const dots = slides.map((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'carousel__dot' + (idx === 0 ? ' is-active' : '');
      dot.setAttribute('aria-label', `Show sample review ${idx + 1}`);
      dot.addEventListener('click', () => goTo(idx));
      dotsWrap.appendChild(dot);
      return dot;
    });

    function goTo(index) {
      active = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${active * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === active));
      slides.forEach((s, i) => s.setAttribute('aria-hidden', i !== active ? 'true' : 'false'));
    }

    function startAuto() {
      if (prefersReduced) return;
      stopAuto();
      timer = setInterval(() => goTo(active + 1), 6500);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    prevBtn?.addEventListener('click', () => { goTo(active - 1); startAuto(); });
    nextBtn?.addEventListener('click', () => { goTo(active + 1); startAuto(); });
    carousel.addEventListener('mouseenter', stopAuto);
    carousel.addEventListener('mouseleave', startAuto);

    goTo(0);
    startAuto();
  }

  // 2. Review Submission Form (Formspree via data-endpoint)
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    const starBtns = Array.from(reviewForm.querySelectorAll('.star-picker__btn'));
    const ratingInput = document.getElementById('review-rating');
    const statusBox = document.getElementById('review-form-status');

    function setRating(val) {
      ratingInput.value = String(val);
      starBtns.forEach((btn, idx) => {
        const selected = idx < val;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
    }

    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        setRating(Number(btn.getAttribute('data-star')));
      });
    });

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      statusBox.className = 'form-status';
      statusBox.textContent = '';

      const nameEl = document.getElementById('reviewer-name');
      const textEl = document.getElementById('review-text');
      const nameErr = document.getElementById('reviewer-name-error');
      const ratingErr = document.getElementById('review-rating-error');
      const textErr = document.getElementById('review-text-error');

      nameErr.textContent = '';
      ratingErr.textContent = '';
      textErr.textContent = '';
      nameEl.removeAttribute('aria-invalid');
      textEl.removeAttribute('aria-invalid');

      let valid = true;
      if (!nameEl.value.trim()) {
        nameErr.textContent = 'Please enter your name.';
        nameEl.setAttribute('aria-invalid', 'true');
        valid = false;
      }
      if (!ratingInput.value || Number(ratingInput.value) < 1) {
        ratingErr.textContent = 'Please select a star rating from 1 to 5.';
        valid = false;
      }
      if (!textEl.value.trim() || textEl.value.trim().length < 10) {
        textErr.textContent = 'Please write at least 10 characters for your review.';
        textEl.setAttribute('aria-invalid', 'true');
        valid = false;
      }
      if (!valid) return;

      const endpoint = (reviewForm.getAttribute('data-endpoint') || '').trim();
      const isConfigured =
        endpoint.length > 0 &&
        !endpoint.includes('YOUR_FORMSPREE_ID') &&
        endpoint.startsWith('https://');

      if (!isConfigured) {
        statusBox.className = 'form-status form-status--info is-visible';
        statusBox.textContent =
          'Review submission endpoint is not connected yet, nothing was sent. Once the site owner configures the Formspree endpoint (data-endpoint), submitted reviews will be sent for moderation.';
        return;
      }

      const submitBtn = reviewForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: nameEl.value.trim(),
            rating: Number(ratingInput.value),
            review: textEl.value.trim(),
            source: 'CLEAN PLUS Website Review Form',
          }),
        });

        if (!res.ok) throw new Error('Submission failed');

        reviewForm.reset();
        setRating(0);
        statusBox.className = 'form-status form-status--success is-visible';
        statusBox.textContent =
          'Thank you! Your review has been received for moderation. Submitted reviews are reviewed before publication and are not displayed automatically.';
      } catch (err) {
        statusBox.className = 'form-status form-status--error is-visible';
        statusBox.textContent =
          'Could not submit right now. Please try again later or message CLEAN PLUS on WhatsApp.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit Review';
      }
    });
  }

  // 3. Contact Page WhatsApp Enquiry Form (contact.html)
  const contactForm = document.getElementById('contact-whatsapp-form');
  if (contactForm) {
    const statusBox = document.getElementById('contact-form-status');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameEl = document.getElementById('contact-name');
      const phoneEl = document.getElementById('contact-phone');
      const msgEl = document.getElementById('contact-message');

      const nameErr = document.getElementById('contact-name-error');
      const phoneErr = document.getElementById('contact-phone-error');
      const msgErr = document.getElementById('contact-message-error');

      [nameErr, phoneErr, msgErr].forEach((el) => (el.textContent = ''));
      [nameEl, phoneEl, msgEl].forEach((el) => el.removeAttribute('aria-invalid'));

      let ok = true;
      if (!nameEl.value.trim()) {
        nameErr.textContent = 'Please enter your name.';
        nameEl.setAttribute('aria-invalid', 'true');
        ok = false;
      }

      const cleanedDigits = phoneEl.value.replace(/[\s\-()]/g, '').replace(/^\+?91/, '').replace(/^0/, '');
      if (!/^[6-9]\d{9}$/.test(cleanedDigits)) {
        phoneErr.textContent = 'Please enter a valid 10-digit Indian mobile number.';
        phoneEl.setAttribute('aria-invalid', 'true');
        ok = false;
      }

      if (!msgEl.value.trim()) {
        msgErr.textContent = 'Please share a brief note about your cleaning requirement.';
        msgEl.setAttribute('aria-invalid', 'true');
        ok = false;
      }
      if (!ok) return;

      const text = [
        'CLEAN PLUS — WEBSITE ENQUIRY',
        `Name: ${nameEl.value.trim()}`,
        `Mobile: +91 ${cleanedDigits}`,
        `Enquiry: ${msgEl.value.trim()}`,
      ].join('\n');

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      statusBox.className = 'form-status form-status--success is-visible';
      statusBox.innerHTML = `Opening WhatsApp with your enquiry. If it does not open automatically, <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:700;">click here to send on WhatsApp</a>.`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }
})();
