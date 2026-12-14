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

  // Form submit (Reservation -> WhatsApp + Toast)
  document.querySelector('#reservationModal .btn-submit')?.addEventListener('click', e => {
    e.preventDefault();
    const name    = document.getElementById('guestName')?.value.trim();
    const phone   = document.getElementById('guestPhone')?.value.trim();
    const date    = document.getElementById('guestDate')?.value || 'Not specified';
    const time    = document.getElementById('guestTime')?.value || 'Not specified';
    const count   = document.getElementById('guestCount')?.value || '4';
    const seating = document.getElementById('guestSeating')?.value || 'No Preference';
    const notes   = document.getElementById('guestNotes')?.value.trim();

    if (!name || !phone) {
      alert('Please enter your name and phone number to confirm the reservation.');
      return;
    }

    const msg = [
      `*Table Reservation Enquiry - The Mandi Cloud*`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Date: ${date}`,
      `Time: ${time}`,
      `Guests: ${count}`,
      `Seating: ${seating}`,
      notes ? `Notes: ${notes}` : ''
    ].filter(Boolean).join('\n');

    window.open(`https://wa.me/919989220503?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    closeModalFn();
    showToast(`Thank you, ${name}! Your reservation enquiry has been sent to The Mandi Cloud.`);
  });

  /* ================================================================
     CART & ORDER ENQUIRY MODAL
  ================================================================ */
  const cartModal       = document.getElementById('cartModal');
  const openCartBtn     = document.getElementById('openCartBtn');
  const closeCartBtn    = document.getElementById('closeCartModal');
  const continueMenuBtn = document.getElementById('continueMenuBtn');
  const cartItemsList   = document.getElementById('cartItemsList');
  const cartTotalEl     = document.getElementById('cartTotal');
  const cartCountEl     = document.getElementById('cartCount');
  const floatingCartBar = document.getElementById('floatingCartBar');
  const floatCartCount  = document.getElementById('floatCartCount');
  const floatCartTotal  = document.getElementById('floatCartTotal');
  const cartQuickSelect = document.getElementById('cartQuickSelect');
  const cartQuickAddBtn = document.getElementById('cartQuickAddBtn');

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem('mandiCloudCart') || '[]');
  } catch { cart = []; }

  function saveCart() {
    try { localStorage.setItem('mandiCloudCart', JSON.stringify(cart)); } catch {}
  }

  function openCartModal()  { cartModal?.classList.add('open'); document.body.style.overflow = 'hidden'; }
  function closeCartModal() { cartModal?.classList.remove('open'); document.body.style.overflow = ''; }

  function addToCart(name, price) {
    if (!name) return;
    const existing = cart.find(i => i.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function renderCart() {
    if (!cartItemsList || !cartTotalEl || !cartCountEl) return;
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalAmt = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartCountEl.textContent = totalQty;
    cartTotalEl.textContent = `₹${totalAmt}`;

    if (floatingCartBar && floatCartCount && floatCartTotal) {
      floatCartCount.textContent = totalQty;
      floatCartTotal.textContent = `₹${totalAmt}`;
      floatingCartBar.style.display = totalQty > 0 ? 'flex' : 'none';
    }

    if (cart.length === 0) {
      cartItemsList.innerHTML = '<div class="cart-empty">Your cart is empty. Click "+ Add to Cart" on any dish in the menu to add it!</div>';
      return;
    }

    cartItemsList.innerHTML = cart.map((item, idx) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price} × ${item.qty} = ₹${item.price * item.qty}</div>
        </div>
        <div class="cart-qty-controls">
          <button type="button" class="cart-qty-btn" data-action="dec" data-idx="${idx}" aria-label="Decrease">−</button>
          <span class="cart-qty-num">${item.qty}</span>
          <button type="button" class="cart-qty-btn" data-action="inc" data-idx="${idx}" aria-label="Increase">+</button>
          <button type="button" class="cart-remove-btn" data-action="rem" data-idx="${idx}" aria-label="Remove">✕</button>
        </div>
      </div>
    `).join('');
  }

  // Event delegation so Add to Cart works reliably across all menu tabs
  document.addEventListener('click', e => {
    const addBtn = e.target.closest('.mc-add');
    if (!addBtn) return;
    e.preventDefault();
    const name  = addBtn.dataset.name;
    const price = parseInt(addBtn.dataset.price, 10) || 0;
    addToCart(name, price);
    openCartModal();
  });

  cartQuickAddBtn?.addEventListener('click', () => {
    const val = cartQuickSelect?.value;
    if (!val) return;
    const [name, priceStr] = val.split('|');
    addToCart(name, parseInt(priceStr, 10) || 0);
    cartQuickSelect.value = '';
  });

  cartItemsList?.addEventListener('click', e => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const idx = parseInt(target.dataset.idx, 10);
    const action = target.dataset.action;
    if (action === 'inc') cart[idx].qty += 1;
    if (action === 'dec') {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    if (action === 'rem') cart.splice(idx, 1);
    saveCart();
    renderCart();
  });

  openCartBtn?.addEventListener('click', () => { renderCart(); openCartModal(); });
  floatingCartBar?.addEventListener('click', () => { renderCart(); openCartModal(); });
  closeCartBtn?.addEventListener('click', closeCartModal);
  continueMenuBtn?.addEventListener('click', closeCartModal);
  cartModal?.addEventListener('click', e => { if (e.target === cartModal) closeCartModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCartModal(); });

  document.getElementById('sendOrderBtn')?.addEventListener('click', e => {
    e.preventDefault();
    if (cart.length === 0) {
      alert('Please add at least one dish to your cart first.');
      return;
    }
    const name  = document.getElementById('cartName')?.value.trim();
    const phone = document.getElementById('cartPhone')?.value.trim();
    const type  = document.getElementById('cartType')?.value || 'Dine-In';
    const notes = document.getElementById('cartNotes')?.value.trim();

    if (!name || !phone) {
      alert('Please enter your name and phone number to send your order enquiry.');
      return;
    }

    const totalAmt = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const itemsText = cart.map(i => `• ${i.name} × ${i.qty} (₹${i.price * i.qty})`).join('\n');
    const msg = [
      `*New Order Enquiry - The Mandi Cloud*`,
      ``,
      `*Dishes:*`,
      itemsText,
      `*Estimated Total:* ₹${totalAmt}`,
      ``,
      `*Customer Details:*`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      `Order Type: ${type}`,
      notes ? `Notes / Address: ${notes}` : ''
    ].filter(s => s !== undefined && s !== '').join('\n');

    window.open(`https://wa.me/919989220503?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
    cart = [];
    saveCart();
    renderCart();
    closeCartModal();
    showToast(`Order enquiry sent to The Mandi Cloud! We'll confirm on ${phone} shortly.`);
  });

  renderCart();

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
