/* ============================================================
   THE MANDI CLOUD — script.js
   Interactive Behaviours
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ================================================================
     LOADER
  ================================================================ */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('hidden'), 800);
  });

  /* ================================================================
     HERO SLIDER
  ================================================================ */
  const slides      = document.querySelectorAll('.hero-slide');
  const sdots       = document.querySelectorAll('.sdot');
  const counterEl   = document.querySelector('.slide-current');
  let   current     = 0;
  let   sliderTimer = null;

  function goSlide(n) {
    slides[current].classList.remove('active');
    sdots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    sdots[current].classList.add('active');
    if (counterEl) counterEl.textContent = String(current + 1).padStart(2, '0');
  }

  function startSlider() {
    sliderTimer = setInterval(() => goSlide(current + 1), 5500);
  }

  sdots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      clearInterval(sliderTimer);
      goSlide(i);
      startSlider();
    });
  });

  if (slides.length) startSlider();

  /* ================================================================
     NAVBAR — scroll effect + active link
  ================================================================ */
  const navbar = document.querySelector('.navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    // scrolled class
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // active section highlight
    let pos = window.scrollY + 160;
    sections.forEach(sec => {
      const link = document.querySelector(`.nav-link[href="#${sec.id}"]`);
      if (!link) return;
      const inView = pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight;
      link.classList.toggle('active', inView);
    });
  }, { passive: true });

  /* ================================================================
     HAMBURGER / MOBILE MENU
  ================================================================ */
  const hamburger  = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  document.querySelectorAll('.mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  /* ================================================================
     MENU TABS
  ================================================================ */
  document.querySelectorAll('.menu-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.menu-tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.menu-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  /* ================================================================
     FAQ ACCORDION
  ================================================================ */
  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const isOpen = q.classList.contains('open');
      // close all
      document.querySelectorAll('.faq-question.open').forEach(oq => {
        oq.classList.remove('open');
        oq.nextElementSibling.classList.remove('open');
      });
      // open clicked if it was closed
      if (!isOpen) {
        q.classList.add('open');
        q.nextElementSibling.classList.add('open');
      }
    });
  });

  /* ================================================================
     RESERVATION MODAL
  ================================================================ */
  const modalBackdrop = document.getElementById('reservationModal');
  const closeModal    = document.querySelector('.modal-close');

  function openModal()  { modalBackdrop.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeModalFn() { modalBackdrop.classList.remove('open'); document.body.style.overflow = ''; }

  document.querySelectorAll('[data-open-modal]').forEach(el => el.addEventListener('click', openModal));
  closeModal?.addEventListener('click', closeModalFn);
  modalBackdrop?.addEventListener('click', e => { if (e.target === modalBackdrop) closeModalFn(); });

  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModalFn(); });

  // Form submit
  document.querySelector('.btn-submit')?.addEventListener('click', e => {
    e.preventDefault();
    const name  = document.getElementById('guestName')?.value.trim();
    const phone = document.getElementById('guestPhone')?.value.trim();
    if (!name || !phone) {
      alert('Please enter your name and phone number to confirm the reservation.');
      return;
    }
    closeModalFn();
    showToast(`Thank you, ${name}! We will call ${phone} to confirm your reservation.`);
  });

  /* ================================================================
     TOAST NOTIFICATION
  ================================================================ */
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.style.cssText = `
      position:fixed; bottom:32px; left:50%; transform:translateX(-50%) translateY(80px);
      background:#FFFFFF; border:1px solid rgba(176,141,59,0.45); color:#161616;
      padding:16px 28px; font-size:13px; font-weight:600; z-index:3000; letter-spacing:.03em;
      box-shadow:0 12px 40px rgba(0,0,0,0.14); border-radius:999px; max-width:440px;
      text-align:center; opacity:0; transition: all 0.5s ease;
    `;
    toast.textContent = '✅  ' + msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => {
      toast.style.transform = 'translateX(-50%) translateY(0)';
      toast.style.opacity   = '1';
    });
    setTimeout(() => {
      toast.style.transform = 'translateX(-50%) translateY(80px)';
      toast.style.opacity   = '0';
      setTimeout(() => toast.remove(), 500);
    }, 4500);
  }

  /* ================================================================
     SCROLL REVEAL
  ================================================================ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
    revealObserver.observe(el);
  });

  /* ================================================================
     COUNTER ANIMATION
  ================================================================ */
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const step = 16;
    const steps = duration / step;
    const inc = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += inc;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = (Number.isInteger(target) ? Math.round(current) : current.toFixed(1)) + suffix;
    }, step);
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

  /* ================================================================
     SMOOTH NAV SCROLL
  ================================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 120;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    });
  });

  /* ================================================================
     GALLERY LIGHTBOX (simple)
  ================================================================ */
  document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('click', () => {
      const src = item.querySelector('img')?.src;
      const caption = item.querySelector('.gallery-caption')?.textContent;
      if (!src) return;

      const lb = document.createElement('div');
      lb.style.cssText = `
        position:fixed; inset:0; background:rgba(0,0,0,0.95); z-index:4000;
        display:flex; flex-direction:column; align-items:center; justify-content:center; gap:16px;
        cursor:zoom-out; animation: fadeIn .3s ease;
      `;
      lb.innerHTML = `
        <img src="${src}" style="max-width:90vw;max-height:82vh;object-fit:contain;border:1px solid rgba(201,168,76,0.2);" />
        <span style="font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:rgba(201,168,76,0.8);">${caption || ''}</span>
      `;
      lb.addEventListener('click', () => lb.remove());
      document.body.appendChild(lb);
    });
  });

});
