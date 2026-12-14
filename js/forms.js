/**
 * CLEAN PLUS — Reviews Carousel, Cloudflare Review Form, and Contact WhatsApp Form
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



  // 1b. Load only approved customer reviews from the Cloudflare Worker.
  const approvedReviewsList = document.getElementById('approved-reviews-list');
  if (approvedReviewsList) {
    const REVIEW_API = 'https://clean-plus-reviews-api.ashinkp33.workers.dev';

    function renderApprovedReviews(reviews) {
      approvedReviewsList.replaceChildren();

      if (!Array.isArray(reviews) || reviews.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'review-empty';
        empty.textContent = 'No approved customer reviews yet. Please check back soon.';
        approvedReviewsList.appendChild(empty);
        return;
      }

      const list = document.createElement('div');
      list.className = 'approved-reviews-grid';

      reviews.forEach((review) => {
        const card = document.createElement('article');
        card.className = 'form-card approved-review-card';

        const stars = document.createElement('div');
        stars.className = 'review-stars';
        const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
        stars.textContent = '★'.repeat(rating) + '☆'.repeat(5 - rating);
        stars.setAttribute('aria-label', rating + ' out of 5 stars');

        const quote = document.createElement('p');
        quote.className = 'review-quote';
        quote.textContent = review.review || '';

        const meta = document.createElement('p');
        meta.className = 'review-meta';
        const name = document.createElement('strong');
        name.textContent = review.name || 'CLEAN PLUS customer';
        meta.appendChild(name);

        card.append(stars, quote, meta);
        list.appendChild(card);
      });

      approvedReviewsList.appendChild(list);
    }

    async function loadApprovedReviews() {
      approvedReviewsList.setAttribute('aria-busy', 'true');
      try {
        const response = await fetch(REVIEW_API + '/reviews', {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
          cache: 'no-store'
        });
        const payload = await response.json();
        if (!response.ok || !payload || payload.success !== true) {
          throw new Error(payload && payload.message ? payload.message : 'Unable to load reviews.');
        }
        renderApprovedReviews(payload.reviews);
      } catch (error) {
        const message = document.createElement('p');
        message.className = 'review-load-error';
        message.textContent = 'Approved reviews could not be loaded right now. Please refresh the page later.';
        approvedReviewsList.replaceChildren(message);
        console.error('Unable to load approved CLEAN PLUS reviews:', error);
      } finally {
        approvedReviewsList.setAttribute('aria-busy', 'false');
      }
    }

    loadApprovedReviews();
  }

  // 2. Review Submission Form (Cloudflare Worker -> D1)
  const reviewForm = document.getElementById('review-form');
  if (reviewForm) {
    const REVIEW_API = 'https://clean-plus-reviews-api.ashinkp33.workers.dev';
    const starBtns = Array.from(reviewForm.querySelectorAll('.star-picker__btn'));
    const ratingInput = document.getElementById('review-rating');
    const statusBox = document.getElementById('review-form-status');
    const nameEl = document.getElementById('reviewer-name');
    const textEl = document.getElementById('review-text');
    const nameErr = document.getElementById('reviewer-name-error');
    const ratingErr = document.getElementById('review-rating-error');
    const textErr = document.getElementById('review-text-error');
    const submitBtn = reviewForm.querySelector('button[type="submit"]');
    let isSubmitting = false;

    function setRating(val) {
      ratingInput.value = String(val);
      starBtns.forEach((btn, idx) => {
        const selected = idx < val;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      if (val >= 1) ratingErr.textContent = '';
    }

    starBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (isSubmitting) return;
        setRating(Number(btn.getAttribute('data-star')));
      });
    });

    nameEl.addEventListener('input', () => {
      if (nameEl.value.trim().length >= 2) {
        nameErr.textContent = '';
        nameEl.removeAttribute('aria-invalid');
      }
    });

    textEl.addEventListener('input', () => {
      if (textEl.value.trim().length >= 10) {
        textErr.textContent = '';
        textEl.removeAttribute('aria-invalid');
      }
    });

    reviewForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      statusBox.className = 'form-status';
      statusBox.textContent = '';

      nameErr.textContent = '';
      ratingErr.textContent = '';
      textErr.textContent = '';
      nameEl.removeAttribute('aria-invalid');
      textEl.removeAttribute('aria-invalid');

      const nameVal = nameEl.value.trim();
      const ratingVal = Number(ratingInput.value);
      const textVal = textEl.value.trim();

      let firstInvalid = null;
      if (nameVal.length < 2) {
        nameErr.textContent = 'Please enter your name (at least 2 characters).';
        nameEl.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || nameEl;
      }
      if (!Number.isInteger(ratingVal) || ratingVal < 1 || ratingVal > 5) {
        ratingErr.textContent = 'Please select a star rating from 1 to 5.';
        firstInvalid = firstInvalid || starBtns[0];
      }
      if (textVal.length < 10) {
        textErr.textContent = 'Please write at least 10 characters for your review.';
        textEl.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || textEl;
      }
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.setAttribute('aria-busy', 'true');
      submitBtn.textContent = 'Sending Review...';

      try {
        const res = await fetch(REVIEW_API, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: nameVal,
            rating: ratingVal,
            review: textVal,
          }),
        });

        let payload = null;
        try {
          payload = await res.json();
        } catch {
          payload = null;
        }

        if (!res.ok || !payload || payload.success !== true) {
          throw new Error(
            payload && payload.message
              ? payload.message
              : 'The review could not be submitted. Please try again.'
          );
        }

        reviewForm.reset();
        setRating(0);
        statusBox.className = 'form-status form-status--success is-visible';
        statusBox.innerHTML =
          '<strong>&#10003; Thank you for your feedback!</strong> Your review has been received and is pending approval by the CLEAN PLUS team.';
      } catch (err) {
        statusBox.className = 'form-status form-status--error is-visible';
        statusBox.textContent =
          err && err.message && err.message !== 'Failed to fetch'
            ? `Unable to submit review: ${err.message}`
            : 'Unable to submit your review right now. Please check your internet connection and try again, or contact CLEAN PLUS via WhatsApp.';
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.removeAttribute('aria-busy');
        submitBtn.textContent = 'Submit Review';
      }
    });
  }

  // 3. Contact Page WhatsApp Enquiry Form (contact.html) — unchanged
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
