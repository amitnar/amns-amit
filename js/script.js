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

  // 3. Highlight Active Navigation Item
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const navItems = document.querySelectorAll('.nav-links a');
  navItems.forEach(item => {
    const href = item.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      item.classList.add('active');
    } else if (href !== currentPath) {
      item.classList.remove('active');
    }
  });

  // 4. Interactive Services Filtering (on services.html)
  const tabBtns = document.querySelectorAll('.tab-btn');
  const serviceCards = document.querySelectorAll('.card[data-category]');

  if (tabBtns.length > 0 && serviceCards.length > 0) {
    tabBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        tabBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');

        const category = this.getAttribute('data-filter');

        serviceCards.forEach(card => {
          const cardCat = card.getAttribute('data-category');
          if (category === 'all' || cardCat === category) {
            card.style.display = 'flex';
            card.style.animation = 'fadeIn 0.4s ease forwards';
          } else {
            card.style.display = 'none';
          }
        });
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

  // 6. Real Email Delivery via FormSubmit.co
  const contactForm = document.querySelector('#contactForm');
  const formStatus = document.querySelector('#formStatus');

  if (contactForm) {
    contactForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      const submitBtn = contactForm.querySelector('button[type="submit"]');
      const originalBtnHtml = submitBtn.innerHTML;

      // Show sending state
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>⏳ Sending to amnsinfotech@gmail.com...</span>';
      if (formStatus) formStatus.style.display = 'none';

      const fullName = contactForm.querySelector('#fullName')?.value.trim() || '';
      const email = contactForm.querySelector('#email')?.value.trim() || '';
      const phone = contactForm.querySelector('#phone')?.value.trim() || '';
      const service = contactForm.querySelector('#service')?.value || '';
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
            formStatus.style.background = 'rgba(16, 185, 129, 0.15)';
            formStatus.style.border = '1px solid rgba(16, 185, 129, 0.35)';
            formStatus.style.color = '#34D399';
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
            formStatus.style.background = 'rgba(245, 158, 11, 0.15)';
            formStatus.style.border = '1px solid rgba(245, 158, 11, 0.35)';
            formStatus.style.color = '#FBBF24';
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
          formStatus.style.background = 'rgba(239, 68, 68, 0.15)';
          formStatus.style.border = '1px solid rgba(239, 68, 68, 0.35)';
          formStatus.style.color = '#F87171';
          formStatus.innerHTML = '⚠️ Note: Please ensure your form is activated, or reach us directly at <a href="mailto:amnsinfotech@gmail.com" style="color:#60A5FA; text-decoration:underline;">amnsinfotech@gmail.com</a> / <a href="tel:+919368093650" style="color:#60A5FA; text-decoration:underline;">+91 93680 93650</a>.';
        }
      }
    });
  }
});
