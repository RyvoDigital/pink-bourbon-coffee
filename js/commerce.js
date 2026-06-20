/* =====================================================================
   PINK BOURBON — commerce (Shop + Product). MOCKUP ONLY.
   Nothing here is wired to a live service: the cart is in-memory, the
   SumUp-style checkout is fully inert (validates visually, then shows
   "Order confirmed." — NO network request, NO data sent, NO payment).
   Real flow at finalization = SumUp Hosted Checkout redirect.
   ===================================================================== */
(function () {
  'use strict';
  var TOUCH = window.matchMedia('(hover:none),(pointer:coarse)').matches;
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cart = []; // {id, name, img, price, opts, qty}
  function fmt(n) { return '€' + (Math.round(n * 100) / 100).toFixed(2); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function count() { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  function subtotal() { return cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0); }
  function badges() { document.querySelectorAll('.nav__cart .badge').forEach(function (b) { b.textContent = count(); }); }

  /* ---------- injected chrome: drawer + checkout ---------- */
  function inject() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="cart-overlay" data-cart-overlay></div>' +
      '<aside class="cartdrawer" data-cartdrawer aria-label="Cart" aria-hidden="true">' +
        '<div class="cartdrawer__head"><h3 class="font-logo" style="font-family:var(--font);font-weight:900">Your cart</h3>' +
          '<button class="cartdrawer__close" data-cart-close aria-label="Close cart">&times;</button></div>' +
        '<div class="cartdrawer__items" data-cart-items></div>' +
        '<div class="cartdrawer__foot">' +
          '<div class="cart__row"><span>Subtotal</span><span data-cart-subtotal>€0.00</span></div>' +
          '<button class="btn" style="width:100%" data-checkout-open>Checkout <span class="arr">&rarr;</span></button>' +
          '<p style="font-size:.72rem;opacity:.5;margin-top:.7rem;text-align:center">Mockup — no real payment is processed.</p>' +
        '</div>' +
      '</aside>' +
      '<div class="checkout-overlay beat-dark" data-checkout aria-hidden="true">' +
        '<div class="wrap" style="padding-block:clamp(2rem,5vw,4rem)">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2rem">' +
            '<span class="dateline">Secure checkout</span>' +
            '<button class="cartdrawer__close" data-checkout-close aria-label="Close checkout">&times;</button></div>' +
          '<div data-checkout-body></div>' +
        '</div>' +
      '</div>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  }

  /* ---------- cart ops ---------- */
  function add(item) {
    var ex = cart.find(function (c) { return c.id === item.id && c.opts === item.opts; });
    if (ex) ex.qty += item.qty; else cart.push(item);
    render(); badges(); openDrawer();
  }
  function removeAt(i) { cart.splice(i, 1); render(); badges(); }

  function render() {
    var box = document.querySelector('[data-cart-items]');
    var sub = document.querySelector('[data-cart-subtotal]');
    var coBtn = document.querySelector('[data-checkout-open]');
    if (!box) return;
    if (!cart.length) {
      box.innerHTML = '<p class="cart__empty">Your cart is empty.</p>';
      if (coBtn) coBtn.setAttribute('disabled', '');
    } else {
      box.innerHTML = cart.map(function (i, idx) {
        return '<div class="cartline">' +
          '<div class="cartline__img">' + (i.img ? '<img src="' + esc(i.img) + '" alt="">' : '') + '</div>' +
          '<div><div class="cartline__name">' + esc(i.name) + '</div>' +
            (i.opts ? '<div class="cartline__opt">' + esc(i.opts) + '</div>' : '') +
            '<div class="cartline__rm" data-rm="' + idx + '">Remove</div></div>' +
          '<div class="cartline__price">' + esc(i.qty) + ' &times; ' + fmt(i.price) + '</div>' +
        '</div>';
      }).join('');
      if (coBtn) coBtn.removeAttribute('disabled');
    }
    if (sub) sub.textContent = fmt(subtotal());
  }

  /* ---------- drawer + checkout open/close ---------- */
  function openDrawer() { document.querySelector('[data-cartdrawer]').classList.add('is-open');
    document.querySelector('[data-cart-overlay]').classList.add('is-open'); }
  function closeDrawer() { document.querySelector('[data-cartdrawer]').classList.remove('is-open');
    document.querySelector('[data-cart-overlay]').classList.remove('is-open'); }
  function openCheckout() { if (!cart.length) return; renderCheckout();
    document.querySelector('[data-checkout]').classList.add('is-open'); closeDrawer();
    document.body.style.overflow = 'hidden'; }
  function closeCheckout() { document.querySelector('[data-checkout]').classList.remove('is-open');
    document.body.style.overflow = ''; }

  function renderCheckout() {
    var body = document.querySelector('[data-checkout-body]');
    var lines = cart.map(function (i) {
      return '<div class="summary__line"><span>' + esc(i.name) +
        (i.opts ? ' <small style="opacity:.6">' + esc(i.opts) + '</small>' : '') + ' &times;' + i.qty +
        '</span><span>' + fmt(i.price * i.qty) + '</span></div>';
    }).join('');
    body.innerHTML =
      '<div class="checkout-grid">' +
        '<form data-checkout-form novalidate>' +
          '<h2 class="h3" style="margin-bottom:1rem">Contact &amp; shipping</h2>' +
          '<div class="form-grid">' +
            '<div class="field"><label>Full name</label><input required name="name"></div>' +
            '<div class="field"><label>Email</label><input required type="email" name="email"></div>' +
            '<div class="field field--full"><label>Address</label><input required name="addr"></div>' +
            '<div class="field"><label>City</label><input required name="city"></div>' +
            '<div class="field"><label>Postcode</label><input required name="zip"></div>' +
          '</div>' +
          '<div class="paybox"><div class="paywallet">' +
            '<button type="button" class="pay-apple" data-wallet>&#63743; Pay</button>' +
            '<button type="button" class="pay-google" data-wallet>G&nbsp;Pay</button></div>' +
            '<div class="pay-divider">— OR PAY BY CARD —</div>' +
            '<div class="form-grid">' +
              '<div class="field field--full"><label>Card number</label><input inputmode="numeric" placeholder="4242 4242 4242 4242"></div>' +
              '<div class="field"><label>Expiry</label><input placeholder="MM / YY"></div>' +
              '<div class="field"><label>CVC</label><input placeholder="123"></div>' +
            '</div></div>' +
          '<button class="btn" type="submit" style="width:100%;margin-top:1.2rem">Pay ' + fmt(subtotal()) + '</button>' +
          '<p style="font-size:.72rem;opacity:.55;margin-top:.8rem">Mockup only — real flow = SumUp Hosted Checkout redirect at finalization. No data is sent and no payment is processed.</p>' +
        '</form>' +
        '<aside class="summary"><h3 style="margin-bottom:1rem">Order summary</h3>' + lines +
          '<div class="summary__total"><span>Total</span><span>' + fmt(subtotal()) + '</span></div></aside>' +
      '</div>';
  }

  // INERT confirmation — no network, no data leaves the page
  function confirmOrder() {
    var body = document.querySelector('[data-checkout-body]');
    body.innerHTML = '<div class="checkout-done"><span class="pb-ico"><svg><use href="#pb"></use></svg></span>' +
      '<h2 class="h2">Order confirmed<span style="color:var(--coral)">.</span></h2>' +
      '<p class="lead measure" style="margin:1rem auto 0">Thank you. This is a mockup — no payment was processed and no data was sent.</p>' +
      '<button class="btn btn--ghost" data-checkout-close style="margin-top:1.6rem">Close</button></div>';
    cart.length = 0; render(); badges();
  }
  function payValidate(form) {
    var bad = [];
    form.querySelectorAll('[required]').forEach(function (el) {
      var f = el.closest('.field');
      if (!el.value.trim()) { bad.push(el); if (f) f.classList.add('field--invalid'); }
      else if (f) f.classList.remove('field--invalid');
    });
    if (bad.length) { bad[0].focus(); return; }
    confirmOrder(); // validated → inert confirmation
  }

  /* ---------- page widgets ---------- */
  function gatherOpts() {
    var g = document.querySelector('.segment[data-seg="grind"] .is-active');
    var s = document.querySelector('.segment[data-seg="size"] .is-active');
    var q = document.querySelector('[data-qty-input]');
    return {
      grind: g ? g.textContent.trim() : '', size: s ? s.textContent.trim() : '',
      price: s && s.dataset.price ? parseFloat(s.dataset.price) : null,
      qty: q ? Math.max(1, parseInt(q.value, 10) || 1) : 1
    };
  }
  function filters() {
    var chips = document.querySelectorAll('[data-filter]');
    if (!chips.length) return;
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        ch.classList.add('is-active');
        var cat = ch.getAttribute('data-filter');
        document.querySelectorAll('.pcard[data-cat]').forEach(function (card) {
          card.style.display = (cat === 'all' || card.getAttribute('data-cat') === cat) ? '' : 'none';
        });
      });
    });
  }
  function steppers() {
    document.querySelectorAll('[data-qty]').forEach(function (q) {
      var input = q.querySelector('[data-qty-input]');
      q.querySelector('[data-qty-dec]').addEventListener('click', function () {
        input.value = Math.max(1, (parseInt(input.value, 10) || 1) - 1); });
      q.querySelector('[data-qty-inc]').addEventListener('click', function () {
        input.value = (parseInt(input.value, 10) || 1) + 1; });
    });
  }
  function segments() {
    document.querySelectorAll('.segment').forEach(function (seg) {
      seg.querySelectorAll('button').forEach(function (b) {
        b.addEventListener('click', function () {
          seg.querySelectorAll('button').forEach(function (x) { x.classList.remove('is-active'); });
          b.classList.add('is-active');
          if (seg.dataset.seg === 'size' && b.dataset.price) {
            var pe = document.querySelector('[data-price]');
            if (pe) pe.textContent = fmt(parseFloat(b.dataset.price));
          }
        });
      });
    });
  }
  function tilt() {
    if (TOUCH || REDUCED) return;
    document.querySelectorAll('[data-tilt]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - 0.5) * -10;
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
        el.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- global click/submit delegation ---------- */
  function wire() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-add],[data-rm],[data-cart-close],[data-cart-overlay],' +
        '[data-checkout-open],[data-checkout-close],[data-wallet],.nav__cart');
      if (!t) return;
      if (t.matches('.nav__cart')) { e.preventDefault(); openDrawer(); return; }
      if (t.hasAttribute('data-add')) {
        e.preventDefault();
        var d = t.dataset;
        var item = { id: d.id, name: d.name, img: d.img || '', price: parseFloat(d.price) || 0, opts: '', qty: 1 };
        if ('product' in d) { var g = gatherOpts();
          if (g.price != null) item.price = g.price;
          item.opts = [g.grind, g.size].filter(Boolean).join(' · '); item.qty = g.qty; }
        add(item); return;
      }
      if (t.hasAttribute('data-rm')) { removeAt(parseInt(t.getAttribute('data-rm'), 10)); return; }
      if (t.hasAttribute('data-cart-close') || t.hasAttribute('data-cart-overlay')) { closeDrawer(); return; }
      if (t.hasAttribute('data-checkout-open')) { openCheckout(); return; }
      if (t.hasAttribute('data-checkout-close')) { closeCheckout(); return; }
      if (t.hasAttribute('data-wallet')) { confirmOrder(); return; } // wallet pay → inert confirm
    });
    document.addEventListener('submit', function (e) {
      if (e.target.matches('[data-checkout-form]')) { e.preventDefault(); payValidate(e.target); }
    });
  }

  function init() { inject(); render(); badges(); wire(); filters(); steppers(); segments(); tilt(); }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
