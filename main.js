/* ============================================================
   Visio Sites Oy – main.js
   ============================================================ */

'use strict';

/* ── Utility ──────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── DOM refs ─────────────────────────────────────────────── */
const navbar      = $('#navbar');
const hamburger   = $('#hamburger');
const mobileMenu  = $('#mobileMenu');
const backToTop   = $('#backToTop');
const contactForm = $('#contactForm');
const formSuccess = $('#formSuccess');

/* ── Navbar: scroll behaviour ─────────────────────────────── */
(function initNavbar() {
  if (!navbar) return;

  const SCROLL_THRESHOLD = 60;

  function update() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', update, { passive: true });
  update(); // run on load
})();

/* ── Mobile menu toggle ───────────────────────────────────── */
(function initMobileMenu() {
  if (!hamburger || !mobileMenu) return;

  function open() {
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.setAttribute('aria-label', 'Sulje navigaatiovalikko');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.setAttribute('aria-label', 'Avaa navigaatiovalikko');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.contains('open');
    isOpen ? close() : open();
  });

  // Close when a link is clicked
  $$('.mobile-link, .mobile-cta', mobileMenu).forEach(link => {
    link.addEventListener('click', close);
  });

  // Close on Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('open')) close();
  });

  // Close on outside click
  document.addEventListener('click', e => {
    if (
      mobileMenu.classList.contains('open') &&
      !mobileMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) close();
  });
})();

/* ── Smooth scroll with nav offset ───────────────────────── */
(function initSmoothScroll() {
  const NAV_OFFSET = 80; // px

  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    const id = anchor.getAttribute('href');
    if (!id || id === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - NAV_OFFSET;
    window.scrollTo({ top, behavior: 'smooth' });

    // Update focus for accessibility
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
})();

/* ── Scroll-reveal (IntersectionObserver) ─────────────────── */
(function initScrollReveal() {
  const elements = $$('.fade-up');
  if (!elements.length) return;

  // Respect reduced-motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    elements.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  elements.forEach(el => observer.observe(el));
})();

/* ── Back to top button ───────────────────────────────────── */
(function initBackToTop() {
  if (!backToTop) return;

  function update() {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  window.addEventListener('scroll', update, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  update();
})();

/* ── Active nav link highlight ────────────────────────────── */
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('.nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${id}`
          );
        });
      });
    },
    { rootMargin: '-30% 0px -60% 0px' }
  );

  sections.forEach(sec => observer.observe(sec));
})();

/* ── Contact form submission ──────────────────────────────── */
(function initContactForm() {
  if (!contactForm) return;

  const submitBtn = contactForm.querySelector('.btn-submit');
  const btnText   = submitBtn ? submitBtn.querySelector('.btn-text') : null;

  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Basic client-side validation
    const requiredFields = $$('[required]', contactForm);
    let valid = true;
    requiredFields.forEach(field => {
      field.classList.remove('error');
      if (!field.value.trim()) {
        field.classList.add('error');
        valid = false;
      }
    });
    if (!valid) {
      requiredFields.find(f => !f.value.trim())?.focus();
      return;
    }

    // Show loading state
    if (submitBtn) {
      submitBtn.classList.add('loading');
      submitBtn.disabled = true;
    }

    try {
      const formData = new FormData(contactForm);
      const response = await fetch(contactForm.action || '/', {
        method: 'POST',
        headers: { 'Accept': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      });

      if (response.ok) {
        contactForm.reset();
        if (formSuccess) {
          formSuccess.removeAttribute('hidden');
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } else {
        throw new Error('Network response was not ok');
      }
    } catch {
      // Graceful fallback: show native submit (Netlify handles it)
      contactForm.submit();
    } finally {
      if (submitBtn) {
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
      }
    }
  });

  // Real-time validation feedback
  $$('[required]', contactForm).forEach(field => {
    field.addEventListener('input', () => {
      if (field.value.trim()) field.classList.remove('error');
    });
  });
})();

/* ── Micro-interaction: service card icon ─────────────────── */
(function initCardMicroInteractions() {
  $$('.service-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
      const icon = card.querySelector('.service-icon-wrap');
      if (icon) {
        icon.style.transition = 'background 0.25s ease, color 0.25s ease, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
      }
    });
  });
})();

/* ── Pricing card: highlight on hover ────────────────────── */
(function initPricingHover() {
  $$('.pricing-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      $$('.pricing-card').forEach(c => {
        if (c !== this) c.style.opacity = '0.75';
      });
    });
    card.addEventListener('mouseleave', function() {
      $$('.pricing-card').forEach(c => {
        c.style.opacity = '';
      });
    });
  });
})();

/* ── Lazy-load images with fade ───────────────────────────── */
(function initLazyImages() {
  const images = $$('img[loading="lazy"]');
  if (!images.length) return;

  images.forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.5s ease';
    if (img.complete) {
      img.style.opacity = '1';
    } else {
      img.addEventListener('load', () => {
        img.style.opacity = '1';
      });
      img.addEventListener('error', () => {
        img.style.opacity = '0.4';
        img.setAttribute('alt', img.alt + ' (kuva ei saatavilla)');
      });
    }
  });
})();

/* ── Add CSS for form error state ─────────────────────────── */
(function addErrorStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .form-group input.error,
    .form-group textarea.error,
    .form-group select.error {
      border-color: #e05c5c;
      background: #fff8f8;
      box-shadow: 0 0 0 3px rgba(224, 92, 92, 0.1);
    }
    .nav-link.active {
      color: var(--clr-primary) !important;
    }
  `;
  document.head.appendChild(style);
})();
