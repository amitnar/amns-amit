/**
 * AMNS Infotech - Interactive UI & Navigation Scripts
 */

document.addEventListener('DOMContentLoaded', function () {
  // 1. Sticky Header Background Blur on Scroll
  const header = document.querySelector('header');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 30) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  // 2. Mobile Hamburger Navigation Toggle
  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function (e) {
      e.stopPropagation();
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('active');
    });

    // Close when clicking any nav link
    const links = navLinks.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      });
    });

    // Close when clicking outside
    document.addEventListener('click', function (e) {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
      }
    });
  }

  // 3. Highlight Active Navigation Item (supports both clean URLs and .html)
  const normalizePathname = (rawHref) => {
    try {
      const p = new URL(rawHref, window.location.href).pathname;
      return p.replace(/\/index(?:\.html)?$/i, '').replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
    } catch {
      return rawHref;
    }
  };
  const currentRoute = normalizePathname(window.location.pathname);
  const navItems = document.querySelectorAll('.nav-links a');
  navItems.forEach(item => {
    const linkRoute = normalizePathname(item.getAttribute('href') || '');
    item.classList.toggle('active', linkRoute === currentRoute);
  });

  // 4. Interactive Services Filtering (on services.html, supports ?category=...&service=...)
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.card[data-category]');
  const servicesSection = document.getElementById('services-section');

  function applyServiceFilter(rawCategory, rawService) {
    if (tabBtns.length === 0 || serviceCards.length === 0) return;

    const serviceSlug = (rawService || '').trim().toLowerCase();
    let category = (rawCategory || 'all').trim().toLowerCase();

    if (serviceSlug && category === 'all') {
      const matchedCard = Array.from(serviceCards).find(
        card => (card.getAttribute('data-service') || '').toLowerCase() === serviceSlug
      );
      if (matchedCard) {
        category = (matchedCard.getAttribute('data-category') || 'all').toLowerCase();
      }
    }

    const hasServiceMatch = Boolean(
      serviceSlug &&
      Array.from(serviceCards).some(
        card => (card.getAttribute('data-service') || '').toLowerCase() === serviceSlug
      )
    );

    const hasTabMatch = Array.from(tabBtns).some(
      btn => (btn.getAttribute('data-filter') || '').toLowerCase() === category
    );
    const activeTabFilter = hasTabMatch ? category : 'all';

    tabBtns.forEach(btn => {
      const btnFilter = (btn.getAttribute('data-filter') || '').toLowerCase();
      btn.classList.toggle('active', btnFilter === activeTabFilter);
    });

    serviceCards.forEach(card => {
      const cardCat = (card.getAttribute('data-category') || '').toLowerCase();
      const cardSvc = (card.getAttribute('data-service') || '').toLowerCase();
      const shouldShow = hasServiceMatch
        ? cardSvc === serviceSlug
        : (activeTabFilter === 'all' || cardCat === activeTabFilter);

      if (shouldShow) {
        card.style.display = 'flex';
        card.style.animation = 'fadeIn 0.4s ease forwards';
      } else {
        card.style.display = 'none';
      }
    });
  }

  if (tabBtns.length > 0 && serviceCards.length > 0) {
    const urlParams = new URLSearchParams(window.location.search);
    const initialCategory = urlParams.get('category');
    const initialService = urlParams.get('service');

    if (initialCategory || initialService) {
      applyServiceFilter(initialCategory || 'all', initialService);
      if (servicesSection) {
        setTimeout(() => {
          servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }

    tabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        const category = this.getAttribute('data-filter') || 'all';
        applyServiceFilter(category, null);
        const nextUrl = category === 'all'
          ? window.location.pathname
          : `${window.location.pathname}?category=${encodeURIComponent(category)}#services-section`;
        window.history.replaceState(null, '', nextUrl);
      });
    });

    // Instant client-side filtering when clicking Key Services links while already on services page
    document.querySelectorAll('a[href*="services"]').forEach(link => {
      link.addEventListener('click', function (e) {
        const href = this.getAttribute('href') || '';
        const parsed = new URL(href, window.location.href);
        const cat = parsed.searchParams.get('category');
        const svc = parsed.searchParams.get('service');
        if (!cat && !svc) return;

        e.preventDefault();
        applyServiceFilter(cat || 'all', svc);
        window.history.replaceState(null, '', `${parsed.pathname}${parsed.search}${parsed.hash}`);
        if (servicesSection) {
          servicesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // 5. Interactive FAQ Accordion (on contact.html)
  const faqQuestions = document.querySelectorAll('.faq-question');
  faqQuestions.forEach(question => {
    question.addEventListener('click', function () {
      const parent = this.closest('.faq-item');
      const isAlreadyActive = parent.classList.contains('active');

      // Close other accordion items
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('active');
      });

      if (!isAlreadyActive) {
        parent.classList.add('active');
      }
    });
  });

  // 6. Multi-Select Required Service Picker & FormSubmit.co Delivery
  const contactForm = document.querySelector('#contactForm');
  const formStatus = document.querySelector('#formStatus');
  const serviceMultiselect = document.querySelector('#serviceMultiselect');
  const serviceTrigger = document.querySelector('#serviceTrigger');
  const serviceDisplay = document.querySelector('#serviceDisplay');
  const serviceHiddenInput = document.querySelector('#service');
  const serviceCheckboxes = serviceMultiselect
    ? Array.from(serviceMultiselect.querySelectorAll('input[type="checkbox"]'))
    : [];

  function syncSelectedServices() {
    if (!serviceMultiselect || !serviceDisplay || !serviceHiddenInput) return [];
    const selected = serviceCheckboxes.filter(cb => cb.checked).map(cb => cb.value);
    serviceHiddenInput.value = selected.join(', ');
    serviceHiddenInput.setCustomValidity(
      selected.length === 0 ? 'Please select at least one required service.' : ''
    );

    serviceDisplay.innerHTML = '';
    if (selected.length === 0) {
      serviceDisplay.classList.add('placeholder');
      serviceDisplay.textContent = 'Select one or more capabilities';
    } else {
      serviceDisplay.classList.remove('placeholder');
      selected.forEach(val => {
        const chip = document.createElement('span');
        chip.className = 'service-chip';

        const labelSpan = document.createElement('span');
        labelSpan.textContent = val;

        const removeSpan = document.createElement('span');
        removeSpan.className = 'service-chip-remove';
        removeSpan.setAttribute('role', 'button');
        removeSpan.setAttribute('aria-label', 'Remove ' + val);
        removeSpan.textContent = '×';
        removeSpan.addEventListener('click', function (ev) {
          ev.stopPropagation();
          const targetCb = serviceCheckboxes.find(cb => cb.value === val);
          if (targetCb) targetCb.checked = false;
          syncSelectedServices();
        });

        chip.appendChild(labelSpan);
        chip.appendChild(removeSpan);
        serviceDisplay.appendChild(chip);
      });
    }
    return selected;
  }

  if (serviceMultiselect && serviceTrigger) {
    syncSelectedServices();

    serviceTrigger.addEventListener('click', function (e) {
      e.stopPropagation();
      const willOpen = !serviceMultiselect.classList.contains('open');
      serviceMultiselect.classList.toggle('open', willOpen);
      serviceTrigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    serviceCheckboxes.forEach(cb => {
      cb.addEventListener('change', syncSelectedServices);
    });

    serviceHiddenInput?.addEventListener('invalid', function () {
      serviceMultiselect.classList.add('open');
      serviceTrigger.setAttribute('aria-expanded', 'true');
    });

    document.addEventListener('click', function (e) {
      if (!serviceMultiselect.contains(e.target)) {
        serviceMultiselect.classList.remove('open');
        serviceTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && serviceMultiselect.classList.contains('open')) {
        serviceMultiselect.classList.remove('open');
        serviceTrigger.setAttribute('aria-expanded', 'false');
        serviceTrigger.focus();
      }
    });
  }

  if (contactForm) {
    contactForm.addEventListener('reset', function () {
      setTimeout(() => {
        syncSelectedServices();
        if (serviceMultiselect && serviceTrigger) {
          serviceMultiselect.classList.remove('open');
          serviceTrigger.setAttribute('aria-expanded', 'false');
        }
      }, 0);
    });

    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const selectedServices = serviceMultiselect ? syncSelectedServices() : [];
      if (serviceMultiselect && selectedServices.length === 0) {
        if (serviceHiddenInput && typeof serviceHiddenInput.reportValidity === 'function') {
          serviceHiddenInput.reportValidity();
        }
        serviceMultiselect.classList.add('open');
        serviceTrigger?.setAttribute('aria-expanded', 'true');
        return;
      }

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn.innerHTML;

      // Show sending state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>⏳ Sending to amnsinfotech@gmail.com...</span>';
      if (formStatus) formStatus.style.display = 'none';

      const fullName = contactForm.querySelector('#fullName')?.value.trim() || '';
      const email = contactForm.querySelector('#email')?.value.trim() || '';
      const phone = contactForm.querySelector('#phone')?.value.trim() || '';
      const service = serviceMultiselect
        ? syncSelectedServices().join(', ')
        : (contactForm.querySelector('#service')?.value || '');
      const message = contactForm.querySelector('#message')?.value.trim() || '';
      const isNda = contactForm.querySelector('#nda')?.checked ? 'Yes, Mutual NDA requested' : 'No';

      const payload = {
        name: fullName,
        email: email,
        phone: phone,
        service: service,
        message: message,
        nda_requested: isNda,
        _subject: '🚀 New Website Lead - AMNS Infotech (' + fullName + ')',
        _template: 'table',
        _captcha: 'false'
      };

      try {
        const response = await fetch('https://formsubmit.co/ajax/amnsinfotech@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok && (data.success === 'true' || data.success === true)) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>✓ Inquiry Delivered!</span>';
          submitBtn.style.background = '#10B981';

          if (formStatus) {
            formStatus.style.display = 'block';
            formStatus.style.background = 'rgba(16, 185, 129, 0.1)';
            formStatus.style.border = '1px solid rgba(16, 185, 129, 0.35)';
            formStatus.style.color = '#047857';
            formStatus.innerHTML = '<strong>✓ Thank you ' + fullName + '!</strong> Your inquiry has been dispatched directly to <strong>amnsinfotech@gmail.com</strong>. Our solutions team will review and reply within 4 business hours.';
          }

          contactForm.reset();

          setTimeout(() => {
            submitBtn.innerHTML = originalBtnHtml;
            submitBtn.style.background = '';
          }, 6000);
        } else if (data.message && data.message.includes('needs Activation')) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;

          if (formStatus) {
            formStatus.style.display = 'block';
            formStatus.style.background = 'rgba(245, 158, 11, 0.12)';
            formStatus.style.border = '1px solid rgba(245, 158, 11, 0.35)';
            formStatus.style.color = '#B45309';
            formStatus.innerHTML = '📩 <strong>One-Time Activation Required:</strong> FormSubmit has sent a confirmation email to <strong>amnsinfotech@gmail.com</strong>. Please check your inbox and click <em>"Activate Form"</em> once to start receiving leads directly.';
          }
        } else {
          throw new Error(data.message || 'Submission could not be completed.');
        }
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;

        if (formStatus) {
          formStatus.style.display = 'block';
          formStatus.style.background = 'rgba(239, 68, 68, 0.08)';
          formStatus.style.border = '1px solid rgba(239, 68, 68, 0.3)';
          formStatus.style.color = '#B91C1C';
          formStatus.innerHTML = '⚠️ Note: Please ensure your form is activated, or reach us directly at <a href="mailto:amnsinfotech@gmail.com" style="color:#0E4775; text-decoration:underline;">amnsinfotech@gmail.com</a> / <a href="tel:+919368093650" style="color:#0E4775; text-decoration:underline;">+91 93680 93650</a>.';
        }
      }
    });
  }
});
