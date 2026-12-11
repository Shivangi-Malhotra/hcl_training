/* ============ Rangoli Rack – Art & Craft Store ============ */
(() => {
  'use strict';

  /* ---------- Product data ---------- */
  const PRODUCTS = [
    { id: 1,  name: 'Watercolour Pan Set (24 colours)', cat: 'painting', price: 749,  old: 999,  rating: 4.8, reviews: 312, emoji: '🎨', bg: '#ffe1ea', tag: 'sale',
      desc: 'Rich, pigment-packed half pans in a portable tin. Blends beautifully and re-wets like a dream.', points: ['24 vibrant shades', 'Includes water brush', 'Student & hobby friendly'] },
    { id: 2,  name: 'Acrylic Paint Tubes – Set of 12', cat: 'painting', price: 549,  old: null, rating: 4.6, reviews: 198, emoji: '🖌️', bg: '#fff1c9', tag: '',
      desc: 'Creamy, fast-drying acrylics that stick to canvas, wood, paper and clay.', points: ['12 x 22ml tubes', 'Non-toxic & water-based', 'Great opacity'] },
    { id: 3,  name: 'Stretched Canvas Trio (8x10)', cat: 'painting', price: 399,  old: 499,  rating: 4.5, reviews: 140, emoji: '🖼️', bg: '#e6defe', tag: 'sale',
      desc: 'Primed cotton canvases on sturdy pine frames, ready for your masterpiece.', points: ['Pack of 3', 'Acid-free primed', 'Ready to hang'] },
    { id: 4,  name: 'Merino Chunky Yarn Bundle', cat: 'yarn', price: 899,  old: null, rating: 4.9, reviews: 256, emoji: '🧶', bg: '#ffe5d3', tag: 'new',
      desc: 'Buttery-soft chunky yarn in a warm winter palette. Perfect for blankets and beanies.', points: ['6 skeins x 50g', 'Super soft merino blend', 'Machine washable'] },
    { id: 5,  name: 'Macramé Starter Kit', cat: 'kits', price: 649,  old: 799,  rating: 4.7, reviews: 421, emoji: '🪢', bg: '#d9f5ef', tag: 'sale',
      desc: 'Make a boho wall hanging with step-by-step guide and all the cord and rings you need.', points: ['Cotton cord 3mm x 50m', 'Wooden dowel & rings', 'Illustrated guide'] },
    { id: 6,  name: 'Air-Dry Clay – 1kg Pack', cat: 'clay', price: 349,  old: null, rating: 4.6, reviews: 187, emoji: '🏺', bg: '#ffe1d1', tag: '',
      desc: 'Smooth, crack-free clay that hardens naturally without an oven. Paintable and sealable.', points: ['No baking needed', 'Terracotta colour', 'Includes 3 tools'] },
    { id: 7,  name: 'Resin Art Starter Kit', cat: 'clay', price: 1299, old: 1599, rating: 4.7, reviews: 164, emoji: '💎', bg: '#d9ecff', tag: 'sale',
      desc: 'Crystal-clear epoxy resin with moulds, pigments and glitter to craft coasters and keychains.', points: ['Odourless formula', '10 silicone moulds', 'Mica powder & glitter'] },
    { id: 8,  name: 'Origami Paper Pack (500 sheets)', cat: 'paper', price: 299,  old: null, rating: 4.8, reviews: 233, emoji: '🦢', bg: '#e6f7d9', tag: '',
      desc: 'Double-sided coloured sheets in 15cm squares with a beginner folding booklet.', points: ['500 sheets, 30 colours', 'Smooth fold-friendly paper', 'Includes 20 patterns'] },
    { id: 9,  name: 'Paper Quilling Kit', cat: 'paper', price: 449,  old: null, rating: 4.5, reviews: 92,  emoji: '🌸', bg: '#ffe1f0', tag: 'new',
      desc: 'Roll, shape and glue colourful paper strips into delicate flowers and cards.', points: ['1000+ strips', 'Slotted quilling tool', 'Project booklet'] },
    { id: 10, name: 'Embroidery Hoop Kit – Wildflowers', cat: 'kits', price: 529,  old: null, rating: 4.8, reviews: 175, emoji: '🌼', bg: '#fff6c9', tag: '',
      desc: 'Stitch a charming wildflower meadow with pre-printed fabric and premium threads.', points: ['Bamboo hoop 7"', '12 skeins DMC-style floss', 'Beginner friendly'] },
    { id: 11, name: 'Calligraphy Brush Pen Set', cat: 'paper', price: 499,  old: 649,  rating: 4.7, reviews: 208, emoji: '🖋️', bg: '#e3e8ff', tag: 'sale',
      desc: 'Dual-tip brush pens for lettering, journaling and doodling with smooth ink flow.', points: ['20 colours', 'Flexible nylon tips', 'Practice sheet included'] },
    { id: 12, name: 'Mini Terrarium DIY Box', cat: 'kits', price: 799,  old: null, rating: 4.9, reviews: 118, emoji: '🌵', bg: '#d9f5e3', tag: 'new',
      desc: 'Build a tiny desk garden with a glass jar, succulents mix, pebbles and decor figurines.', points: ['Glass jar included', 'Soil & pebbles', 'Care guide'] }
  ];

  const FREE_SHIP = 999;
  const fmt = n => '₹' + n.toLocaleString('en-IN');
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const safeGet = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const safeSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

  /* ---------- State ---------- */
  let cart = safeGet('rr_cart', []);       // [{id, qty}]
  let wish = safeGet('rr_wish', []);       // [id]
  let coupon = safeGet('rr_coupon', false);
  let state = { filter: 'all', search: '', sort: 'featured' };

  /* ---------- Elements ---------- */
  const grid = $('#productGrid');
  const emptyState = $('#emptyState');
  const overlay = $('#overlay');
  const cartDrawer = $('#cartDrawer');
  const wishDrawer = $('#wishDrawer');
  const toastEl = $('#toast');

  /* ---------- Helpers ---------- */
  const getProduct = id => PRODUCTS.find(p => p.id === id);
  const stars = r => '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r));
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

  /* ---------- Render products ---------- */
  function renderProducts() {
    let list = PRODUCTS.filter(p =>
      (state.filter === 'all' || p.cat === state.filter) &&
      (p.name + ' ' + p.cat).toLowerCase().includes(state.search.toLowerCase())
    );
    if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
    if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
    if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);

    grid.innerHTML = list.map((p, i) => `
      <article class="product" style="animation-delay:${i * 50}ms">
        <div class="p-img" style="--bg:${p.bg}" data-quick="${p.id}">
          ${p.tag ? `<span class="tag ${p.tag}">${p.tag === 'sale' ? 'SALE' : 'NEW'}</span>` : ''}
          <button class="wish ${wish.includes(p.id) ? 'on' : ''}" data-wish="${p.id}" aria-label="Add to wishlist">♥</button>
          <span class="emoji">${p.emoji}</span>
          <span class="quick">Quick view</span>
        </div>
        <div class="p-body">
          <span class="p-cat">${labelFor(p.cat)}</span>
          <h3>${p.name}</h3>
          <div class="stars">${stars(p.rating)} <small>${p.rating} (${p.reviews})</small></div>
          <div class="p-foot">
            <span class="price">${fmt(p.price)}${p.old ? `<del>${fmt(p.old)}</del>` : ''}</span>
            <button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button>
          </div>
        </div>
      </article>`).join('');
    emptyState.classList.toggle('hidden', list.length > 0);
  }
  function labelFor(c) {
    return { painting: 'Painting', yarn: 'Yarn & Fibre', clay: 'Clay & Resin', paper: 'Paper Craft', kits: 'DIY Kit' }[c] || c;
  }

  /* ---------- Cart ---------- */
  function addToCart(id, qty = 1) {
    const item = cart.find(i => i.id === id);
    item ? item.qty += qty : cart.push({ id, qty });
    saveCart();
    toast(`🛒 ${getProduct(id).name} added to cart`);
  }
  function changeQty(id, d) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += d;
    if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
    saveCart();
  }
  function removeItem(id) { cart = cart.filter(i => i.id !== id); saveCart(); }
  function saveCart() { safeSet('rr_cart', cart); safeSet('rr_coupon', coupon); renderCart(); }

  function renderCart() {
    const box = $('#cartItems');
    const count = cart.reduce((s, i) => s + i.qty, 0);
    const countEl = $('#cartCount');
    countEl.textContent = count;
    bump(countEl);

    if (!cart.length) {
      box.innerHTML = `<div class="empty-cart"><span>🛍️</span><p>Your cart is feeling a little empty.</p><button class="btn btn-primary" data-close>Start crafting</button></div>`;
    } else {
      box.innerHTML = cart.map(i => {
        const p = getProduct(i.id);
        return `<div class="cart-item">
          <div class="ci-img" style="--bg:${p.bg}">${p.emoji}</div>
          <div class="ci-info">
            <h4>${p.name}</h4>
            <span class="price">${fmt(p.price * i.qty)}</span><br>
            <div class="qty">
              <button data-dec="${p.id}" aria-label="Decrease">−</button>
              <span>${i.qty}</span>
              <button data-inc="${p.id}" aria-label="Increase">+</button>
            </div>
          </div>
          <button class="remove" data-remove="${p.id}" aria-label="Remove">🗑️</button>
        </div>`;
      }).join('');
    }

    const sub = cart.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
    const disc = coupon ? Math.round(sub * 0.1) : 0;
    const total = sub - disc;
    $('#subTotal').textContent = fmt(sub);
    $('#discRow').classList.toggle('hidden', !coupon);
    $('#discAmt').textContent = '-' + fmt(disc);
    $('#grandTotal').textContent = fmt(total);

    const left = FREE_SHIP - total;
    $('#shipMsg').textContent = !cart.length ? `Free shipping above ${fmt(FREE_SHIP)}`
      : left > 0 ? `Add ${fmt(left)} more for free shipping 🚚` : '🎉 You unlocked free shipping!';
    $('#shipBar').style.width = Math.min(100, (total / FREE_SHIP) * 100) + '%';
  }

  /* ---------- Wishlist ---------- */
  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter(w => w !== id) : [...wish, id];
    safeSet('rr_wish', wish);
    toast(wish.includes(id) ? '♥ Saved to wishlist' : 'Removed from wishlist');
    renderWish();
    $$(`[data-wish="${id}"]`).forEach(b => b.classList.toggle('on', wish.includes(id)));
  }
  function renderWish() {
    const c = $('#wishCount');
    c.textContent = wish.length; bump(c);
    const box = $('#wishItems');
    if (!wish.length) {
      box.innerHTML = `<div class="empty-cart"><span>💝</span><p>Tap the heart on anything you love.</p></div>`;
      return;
    }
    box.innerHTML = wish.map(id => {
      const p = getProduct(id);
      return `<div class="cart-item">
        <div class="ci-img" style="--bg:${p.bg}">${p.emoji}</div>
        <div class="ci-info"><h4>${p.name}</h4><span class="price">${fmt(p.price)}</span><br>
          <button class="btn btn-small" data-add="${p.id}" style="margin-top:6px;padding:6px 14px">Add to cart</button></div>
        <button class="remove" data-wish="${p.id}" aria-label="Remove">✕</button>
      </div>`;
    }).join('');
  }

  /* ---------- Drawers & modals ---------- */
  function openDrawer(d) { closeAll(); d.classList.add('open'); overlay.classList.add('show'); document.body.style.overflow = 'hidden'; }
  function closeAll() {
    $$('.drawer').forEach(d => d.classList.remove('open'));
    $$('.modal').forEach(m => m.classList.remove('open'));
    overlay.classList.remove('show');
    document.body.style.overflow = '';
  }
  function openModal(m) {
    $$('.drawer').forEach(d => d.classList.remove('open'));
    overlay.classList.remove('show');
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function quickView(id) {
    const p = getProduct(id);
    $('#quickBox').innerHTML = `
      <button class="close modal-x" data-close-modal aria-label="Close">✕</button>
      <div class="q-img" style="--bg:${p.bg}">${p.emoji}</div>
      <div class="q-info">
        <span class="p-cat">${labelFor(p.cat)}</span>
        <h2>${p.name}</h2>
        <div class="stars">${stars(p.rating)} <small>${p.rating} (${p.reviews} reviews)</small></div>
        <span class="price">${fmt(p.price)}${p.old ? `<del>${fmt(p.old)}</del>` : ''}</span>
        <p>${p.desc}</p>
        <ul>${p.points.map(x => `<li>${x}</li>`).join('')}</ul>
        <button class="btn btn-primary full" data-add="${p.id}" data-close-modal>Add to cart</button>
      </div>`;
    openModal($('#quickModal'));
  }

  /* ---------- Checkout ---------- */
  function checkout() {
    if (!cart.length) return toast('Your cart is empty 🛍️');
    const sub = cart.reduce((s, i) => s + getProduct(i.id).price * i.qty, 0);
    const total = sub - (coupon ? Math.round(sub * 0.1) : 0);
    $('#checkoutContent').innerHTML = `
      <h2>Almost there! 🎉</h2>
      <p style="color:var(--muted)">Pay <strong>${fmt(total)}</strong> – demo checkout, no real payment.</p>
      <form id="checkoutForm" class="form-grid" novalidate>
        <input type="text" id="coName" placeholder="Full name" required />
        <input type="email" id="coEmail" placeholder="Email address" required />
        <textarea id="coAddr" rows="3" placeholder="Delivery address" required></textarea>
        <small id="coErr" style="color:#e0245e"></small>
        <button type="submit" class="btn btn-primary full">Place order</button>
      </form>`;
    openModal($('#checkoutModal'));
    $('#checkoutForm').addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#coName').value.trim(), email = $('#coEmail').value.trim(), addr = $('#coAddr').value.trim();
      if (!name || !addr || !/^\S+@\S+\.\S+$/.test(email)) {
        $('#coErr').textContent = 'Please fill in your name, a valid email and your address.';
        return;
      }
      const no = 'RR' + Math.floor(100000 + Math.random() * 900000);
      $('#checkoutContent').innerHTML = `
        <div class="success-emoji">🎊</div>
        <h2>Thank you, ${name.split(' ')[0]}!</h2>
        <p>Your order is confirmed. We've emailed the details to ${email}.</p>
        <span class="order-no">Order #${no}</span><br><br>
        <button class="btn btn-primary" data-close-modal>Keep crafting</button>`;
      cart = []; coupon = false; saveCart();
      confetti();
    });
  }

  function confetti() {
    const colors = ['#ff6b9d', '#ffc94d', '#2ec4b6', '#7c5cff', '#ff8a5c'];
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2 + Math.random() * 2.5 + 's';
      c.style.animationDelay = Math.random() * .6 + 's';
      c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 5500);
    }
  }

  /* ---------- Event delegation ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) { addToCart(+add.dataset.add); }

    const w = t.closest('[data-wish]');
    if (w) { e.stopPropagation(); toggleWish(+w.dataset.wish); return; }

    const q = t.closest('[data-quick]');
    if (q && !add) quickView(+q.dataset.quick);

    if (t.closest('[data-inc]')) changeQty(+t.closest('[data-inc]').dataset.inc, 1);
    if (t.closest('[data-dec]')) changeQty(+t.closest('[data-dec]').dataset.dec, -1);
    if (t.closest('[data-remove]')) removeItem(+t.closest('[data-remove]').dataset.remove);

    if (t.closest('[data-close]') || t === overlay) closeAll();
    if (t.closest('[data-close-modal]') || t.classList.contains('modal')) closeAll();

    const book = t.closest('[data-book]');
    if (book) toast(`📅 Seat reserved for "${book.dataset.book}"! Check your email.`);

    const cat = t.closest('[data-cat]');
    if (cat) { setFilter(cat.dataset.cat); document.getElementById('shop').scrollIntoView({ behavior: 'smooth' }); }
    const catLink = t.closest('[data-cat-link]');
    if (catLink) setFilter(catLink.dataset.catLink);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });

  $('#cartToggle').addEventListener('click', () => openDrawer(cartDrawer));
  $('#wishlistToggle').addEventListener('click', () => { renderWish(); openDrawer(wishDrawer); });
  $('#checkoutBtn').addEventListener('click', checkout);

  $('#applyCoupon').addEventListener('click', () => {
    const code = $('#couponInput').value.trim().toUpperCase();
    if (code === 'CRAFTY10') { coupon = true; saveCart(); toast('🎉 CRAFTY10 applied – 10% off!'); }
    else toast('❌ Invalid coupon code');
  });

  /* ---------- Filters / search / sort ---------- */
  function setFilter(f) {
    state.filter = f;
    $$('.chip').forEach(c => c.classList.toggle('active', c.dataset.filter === f));
    renderProducts();
  }
  $('#filters').addEventListener('click', e => {
    const c = e.target.closest('.chip');
    if (c) setFilter(c.dataset.filter);
  });
  $('#searchInput').addEventListener('input', e => { state.search = e.target.value; renderProducts(); });
  $('#sortSelect').addEventListener('change', e => { state.sort = e.target.value; renderProducts(); });

  /* ---------- Header / nav ---------- */
  const header = $('#header'), toTop = $('#toTop');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
    toTop.classList.toggle('show', window.scrollY > 600);
  }, { passive: true });
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const ham = $('#hamburger'), nav = $('#navLinks');
  ham.addEventListener('click', () => { ham.classList.toggle('open'); nav.classList.toggle('open'); });
  nav.addEventListener('click', e => { if (e.target.tagName === 'A') { ham.classList.remove('open'); nav.classList.remove('open'); } });

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('show'); io.unobserve(en.target); } });
  }, { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 5) * 80 + 'ms'; io.observe(el); });

  /* ---------- Hero counters ---------- */
  const counters = $$('[data-count]');
  const cio = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = parseFloat(el.dataset.count), dec = el.dataset.decimal ? 1 : 0;
      const start = performance.now(), dur = 1600;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1), val = end * (1 - Math.pow(1 - p, 3));
        el.textContent = dec ? val.toFixed(1) : Math.floor(val).toLocaleString('en-IN') + (end >= 100 && p === 1 ? '+' : '');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      cio.unobserve(el);
    });
  });
  counters.forEach(c => cio.observe(c));

  /* ---------- Hero parallax ---------- */
  const heroArt = $('.hero-art');
  if (heroArt && window.matchMedia('(pointer:fine)').matches) {
    document.addEventListener('mousemove', e => {
      const x = (e.clientX / innerWidth - .5), y = (e.clientY / innerHeight - .5);
      $$('.art-card', heroArt).forEach((c, i) => {
        const f = (i + 1) * 6;
        c.style.translate = `${x * f}px ${y * f}px`;
      });
    });
  }

  /* ---------- Countdown (resets 5 days ahead if expired) ---------- */
  let deadline = safeGet('rr_deadline', 0);
  if (!deadline || deadline < Date.now()) { deadline = Date.now() + 5 * 864e5; safeSet('rr_deadline', deadline); }
  const pad = n => String(n).padStart(2, '0');
  function tickCountdown() {
    const d = Math.max(0, deadline - Date.now());
    $('#cdD').textContent = pad(Math.floor(d / 864e5));
    $('#cdH').textContent = pad(Math.floor(d % 864e5 / 36e5));
    $('#cdM').textContent = pad(Math.floor(d % 36e5 / 6e4));
    $('#cdS').textContent = pad(Math.floor(d % 6e4 / 1e3));
  }
  tickCountdown(); setInterval(tickCountdown, 1000);

  /* ---------- Testimonial slider ---------- */
  const slides = $('#slides'), dotsBox = $('#dots'), n = $$('.slide').length;
  let cur = 0, auto;
  dotsBox.innerHTML = Array.from({ length: n }, (_, i) => `<button aria-label="Slide ${i + 1}" data-i="${i}"></button>`).join('');
  function go(i) {
    cur = (i + n) % n;
    slides.style.transform = `translateX(-${cur * 100}%)`;
    $$('button', dotsBox).forEach((d, j) => d.classList.toggle('active', j === cur));
  }
  function startAuto() { clearInterval(auto); auto = setInterval(() => go(cur + 1), 5000); }
  dotsBox.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { go(+b.dataset.i); startAuto(); } });
  go(0); startAuto();

  /* ---------- Newsletter ---------- */
  $('#newsForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#newsEmail').value.trim(), msg = $('#newsMsg');
    if (/^\S+@\S+\.\S+$/.test(v)) {
      msg.textContent = '🎉 Welcome to the Crafty Club! Check your inbox.';
      msg.style.color = '#7bd3c1'; e.target.reset(); confetti();
    } else {
      msg.textContent = 'Please enter a valid email address.';
      msg.style.color = '#ff8fa3';
    }
  });

  /* ---------- Init ---------- */
  $('#year').textContent = new Date().getFullYear();
  renderProducts();
  renderCart();
  renderWish();
})();
