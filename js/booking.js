/**
 * CLEAN PLUS — Free WhatsApp Booking System (booking.html)
 * Features:
 * - Pre-select service via ?service= query parameter
 * - Indian 10-digit mobile validation (accepts spaces, +91, leading 0)
 * - Custom animated calendar date picker (past dates disabled & unselectable)
 * - All 14 Kerala districts
 * - 3-step Review -> WhatsApp Redirect -> Fallback Confirmation flow
 */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '918590761649';
  const form = document.getElementById('booking-form');
  if (!form) return;

  // Elements
  const stepItems = Array.from(document.querySelectorAll('.booking-step'));
  const panels = {
    form: document.getElementById('booking-step-1'),
    review: document.getElementById('booking-step-2'),
    final: document.getElementById('booking-step-3'),
  };

  const fullNameEl = document.getElementById('booking-name');
  const phoneEl = document.getElementById('booking-phone');
  const serviceEl = document.getElementById('booking-service');
  const dateHiddenEl = document.getElementById('booking-date');
  const dateTrigger = document.getElementById('date-picker-trigger');
  const dateDisplayText = document.getElementById('date-display-text');
  const calendarPopover = document.getElementById('calendar-popover');
  const calendarMonthTitle = document.getElementById('calendar-month-title');
  const calendarDaysGrid = document.getElementById('calendar-days');
  const prevMonthBtn = document.getElementById('calendar-prev-month');
  const nextMonthBtn = document.getElementById('calendar-next-month');

  const districtEl = document.getElementById('booking-district');
  const cityEl = document.getElementById('booking-city');
  const addressEl = document.getElementById('booking-address');
  const mapsEl = document.getElementById('booking-maps');
  const notesEl = document.getElementById('booking-notes');

  const messagePreviewEl = document.getElementById('booking-message-preview');
  const editBtn = document.getElementById('booking-edit-btn');
  const confirmWaBtn = document.getElementById('booking-confirm-wa-btn');
  const reopenWaLink = document.getElementById('booking-reopen-wa');
  const startNewBtn = document.getElementById('booking-new-btn');

  let latestWaUrl = '';

  // 1. Pre-select service via ?service=
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get('service');
  if (requestedService) {
    const normalized = requestedService.trim().toLowerCase();
    Array.from(serviceEl.options).forEach((opt) => {
      if (
        opt.value.toLowerCase() === normalized ||
        opt.getAttribute('data-slug') === normalized
      ) {
        serviceEl.value = opt.value;
      }
    });
  }

  // 2. Custom Animated Date Picker
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();
  let selectedDateObj = null;

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const WEEKDAYS = [
    'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
  ];

  function formatReadableDate(date) {
    const dayName = WEEKDAYS[date.getDay()];
    const dayNum = date.getDate();
    const monthName = MONTHS[date.getMonth()];
    const year = date.getFullYear();
    return `${dayName}, ${dayNum} ${monthName} ${year}`;
  }

  function isSameDay(a, b) {
    return (
      a &&
      b &&
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function renderCalendar() {
    calendarMonthTitle.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
    calendarDaysGrid.innerHTML = '';

    // Prevent navigating to months completely in the past
    const isCurrentMonth =
      viewYear === today.getFullYear() && viewMonth === today.getMonth();
    prevMonthBtn.disabled = isCurrentMonth;

    const firstDayIndex = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
      const spacer = document.createElement('span');
      spacer.setAttribute('aria-hidden', 'true');
      calendarDaysGrid.appendChild(spacer);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(viewYear, viewMonth, d);
      cellDate.setHours(0, 0, 0, 0);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar-day';
      btn.textContent = String(d);
      btn.setAttribute('aria-label', formatReadableDate(cellDate));

      const isPast = cellDate < today;
      if (isPast) {
        btn.disabled = true;
        btn.setAttribute('aria-disabled', 'true');
      } else {
        if (isSameDay(cellDate, today)) btn.classList.add('is-today');
        if (isSameDay(cellDate, selectedDateObj)) {
          btn.classList.add('is-selected');
          btn.setAttribute('aria-selected', 'true');
        }
        btn.addEventListener('click', () => {
          selectedDateObj = cellDate;
          const formatted = formatReadableDate(cellDate);
          dateHiddenEl.value = formatted;
          dateDisplayText.textContent = formatted;
          dateDisplayText.classList.remove('date-trigger__placeholder');
          clearError(dateTrigger, 'booking-date-error');
          closeCalendar();
        });
      }

      calendarDaysGrid.appendChild(btn);
    }
  }

  function openCalendar() {
    renderCalendar();
    calendarPopover.classList.add('is-open');
    calendarPopover.setAttribute('aria-hidden', 'false');
    dateTrigger.setAttribute('aria-expanded', 'true');
  }

  function closeCalendar() {
    calendarPopover.classList.remove('is-open');
    calendarPopover.setAttribute('aria-hidden', 'true');
    dateTrigger.setAttribute('aria-expanded', 'false');
  }

  dateTrigger.addEventListener('click', () => {
    const isOpen = calendarPopover.classList.contains('is-open');
    if (isOpen) closeCalendar();
    else openCalendar();
  });

  prevMonthBtn.addEventListener('click', () => {
    if (prevMonthBtn.disabled) return;
    if (viewMonth === 0) {
      viewMonth = 11;
      viewYear -= 1;
    } else {
      viewMonth -= 1;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    if (viewMonth === 11) {
      viewMonth = 0;
      viewYear += 1;
    } else {
      viewMonth += 1;
    }
    renderCalendar();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.date-picker-wrap') && calendarPopover.classList.contains('is-open')) {
      closeCalendar();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && calendarPopover.classList.contains('is-open')) {
      closeCalendar();
      dateTrigger.focus();
    }
  });

  // 3. Validation Helpers
  function setError(controlEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
    controlEl.setAttribute('aria-invalid', 'true');
  }

  function clearError(controlEl, errorId) {
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = '';
    controlEl.removeAttribute('aria-invalid');
  }

  function normalizeIndianMobile(raw) {
    let digits = raw.replace(/[\s\-().]/g, '');
    if (digits.startsWith('+91')) digits = digits.slice(3);
    else if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2);
    if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1);
    return /^[6-9]\d{9}$/.test(digits) ? digits : null;
  }

  function isValidHttpUrl(str) {
    try {
      const parsed = new URL(str);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }

  function switchStep(stepNumber) {
    panels.form.classList.toggle('is-active', stepNumber === 1);
    panels.review.classList.toggle('is-active', stepNumber === 2);
    panels.final.classList.toggle('is-active', stepNumber === 3);

    stepItems.forEach((item, idx) => {
      const s = idx + 1;
      item.classList.toggle('is-active', s === stepNumber);
      item.classList.toggle('is-done', s < stepNumber);
    });

    const activeSection = document.querySelector('.booking-panel.is-active');
    if (activeSection) {
      activeSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // 4. Form Submit -> Validate & Build Exact Message
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    clearError(fullNameEl, 'booking-name-error');
    clearError(phoneEl, 'booking-phone-error');
    clearError(serviceEl, 'booking-service-error');
    clearError(dateTrigger, 'booking-date-error');
    clearError(districtEl, 'booking-district-error');
    clearError(cityEl, 'booking-city-error');
    clearError(addressEl, 'booking-address-error');
    clearError(mapsEl, 'booking-maps-error');

    let firstInvalid = null;
    const markInvalid = (el, errId, msg) => {
      setError(el, errId, msg);
      if (!firstInvalid) firstInvalid = el;
    };

    const nameVal = fullNameEl.value.trim();
    if (!nameVal) {
      markInvalid(fullNameEl, 'booking-name-error', 'Please enter your full name.');
    }

    const mobileDigits = normalizeIndianMobile(phoneEl.value.trim());
    if (!mobileDigits) {
      markInvalid(
        phoneEl,
        'booking-phone-error',
        'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.'
      );
    }

    const serviceVal = serviceEl.value.trim();
    if (!serviceVal) {
      markInvalid(serviceEl, 'booking-service-error', 'Please choose a cleaning service.');
    }

    const dateVal = dateHiddenEl.value.trim();
    if (!dateVal || !selectedDateObj || selectedDateObj < today) {
      markInvalid(dateTrigger, 'booking-date-error', 'Please pick a preferred date (today or upcoming).');
    }

    const districtVal = districtEl.value.trim();
    if (!districtVal) {
      markInvalid(districtEl, 'booking-district-error', 'Please select your district in Kerala.');
    }

    const cityVal = cityEl.value.trim();
    if (!cityVal) {
      markInvalid(cityEl, 'booking-city-error', 'Please enter your city, town, or panchayat.');
    }

    const addressVal = addressEl.value.trim();
    if (!addressVal) {
      markInvalid(addressEl, 'booking-address-error', 'Please enter your full house or office address.');
    }

    const mapsVal = mapsEl.value.trim();
    if (mapsVal && (!/^https?:\/\//i.test(mapsVal) || !isValidHttpUrl(mapsVal))) {
      markInvalid(
        mapsEl,
        'booking-maps-error',
        'Google Maps link must start with http:// or https:// (or leave blank).'
      );
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const notesVal = notesEl.value.trim();

    const message = [
      'NEW CLEANING SERVICE BOOKING',
      `Customer Name: ${nameVal}`,
      `Customer Phone: +91 ${mobileDigits}`,
      `Selected Service: ${serviceVal}`,
      `Preferred Date: ${dateVal}`,
      `District: ${districtVal}`,
      `City / Town / Panchayat: ${cityVal}`,
      `Full Address: ${addressVal}`,
      `Google Maps Location: ${mapsVal || 'Not provided'}`,
      `Additional Requirements: ${notesVal || 'None'}`,
      'Please check service availability in this area and contact the customer to confirm the booking.',
    ].join('\n');

    messagePreviewEl.textContent = message;
    latestWaUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    reopenWaLink.href = latestWaUrl;

    switchStep(2);
  });

  // 5. Confirmation & Final Step Handlers
  editBtn.addEventListener('click', () => switchStep(1));

  confirmWaBtn.addEventListener('click', () => {
    if (!latestWaUrl) return;
    window.open(latestWaUrl, '_blank', 'noopener,noreferrer');
    switchStep(3);
  });

  startNewBtn.addEventListener('click', () => {
    form.reset();
    selectedDateObj = null;
    dateHiddenEl.value = '';
    dateDisplayText.textContent = 'Select a preferred date';
    dateDisplayText.classList.add('date-trigger__placeholder');
    switchStep(1);
  });

  // Expose helper for automated testing if needed, without changing UI
  renderCalendar();
})();
