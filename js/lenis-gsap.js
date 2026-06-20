/* =====================================================================
   PINK BOURBON — boot: Lenis smooth scroll + GSAP/ScrollTrigger + globals
   Import order (in HTML): Lenis → GSAP → ScrollTrigger → [three.js] → this
   ===================================================================== */
(function () {
  'use strict';

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAVE_DATA = (navigator.connection && navigator.connection.saveData) === true;
  var TOUCH = window.matchMedia('(hover:none),(pointer:coarse)').matches;
  // expose for other scripts (three-hero, etc.)
  window.PB = { REDUCED: REDUCED, SAVE_DATA: SAVE_DATA, TOUCH: TOUCH, lenis: null };

  /* ---------- Lenis + GSAP ticker ---------- */
  function bootScroll() {
    if (typeof gsap !== 'undefined' && gsap.registerPlugin && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }
    if (typeof Lenis === 'undefined' || REDUCED) return; // native scroll fallback
    var lenis = new Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true
    });
    window.PB.lenis = lenis;
    function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- Preloader ---------- */
  function preloader(done) {
    var el = document.getElementById('preloader');
    if (!el) { done(); return; }
    // once per session
    if (sessionStorage.getItem('pb_loaded')) {
      el.parentNode && el.parentNode.removeChild(el);
      document.body.classList.remove('is-loading');
      done(); return;
    }
    document.body.classList.add('is-loading');
    window.PB.preloaderShown = true; // preloader is the intro on first load
    var mark = el.querySelector('.pl-mark');
    var count = el.querySelector('.pl-count');
    var start = performance.now();
    var DUR = REDUCED ? 250 : 1400;
    if (mark) { mark.style.transition = 'opacity .6s'; requestAnimationFrame(function () { mark.style.opacity = 1; }); }
    function tick(now) {
      var p = Math.min(1, (now - start) / DUR);
      if (count) count.textContent = Math.round(p * 100);
      if (p < 1) { requestAnimationFrame(tick); }
      else {
        sessionStorage.setItem('pb_loaded', '1');
        el.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)';
        el.style.transform = 'translateY(-100%)';
        document.body.classList.remove('is-loading');
        setTimeout(function () { el.parentNode && el.parentNode.removeChild(el); }, 850);
        done();
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Nav: scroll state + hamburger ---------- */
  function nav() {
    var n = document.querySelector('.nav');
    var burger = document.querySelector('.nav__burger');
    var menu = document.querySelector('.navmenu');
    if (n) {
      var onScroll = function () {
        if (window.scrollY > window.innerHeight * 0.85) n.classList.add('is-scrolled');
        else n.classList.remove('is-scrolled');
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = menu.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open);
        document.body.style.overflow = open ? 'hidden' : '';
        if (window.PB.lenis) { open ? window.PB.lenis.stop() : window.PB.lenis.start(); }
      });
      menu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          menu.classList.remove('is-open');
          document.body.style.overflow = '';
          if (window.PB.lenis) window.PB.lenis.start();
        });
      });
    }
  }

  /* ---------- Reveal utility ---------- */
  function reveals() {
    // expand reveal-groups FIRST: tag each child as a reveal element (staggered),
    // so they get observed below instead of being hidden-but-never-revealed.
    document.querySelectorAll('[data-reveal-group]').forEach(function (g) {
      Array.prototype.slice.call(g.children).forEach(function (k, i) {
        k.setAttribute('data-reveal', '');
        k.style.transitionDelay = (i * 0.07) + 's';
      });
    });
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (REDUCED || !('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('is-in'); }); return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) {
      // reveal anything already in view at load immediately; observe the rest
      if (e.getBoundingClientRect().top < window.innerHeight * 0.95) e.classList.add('is-in');
      else io.observe(e);
    });
  }

  /* ---------- Magnetic buttons (desktop) ---------- */
  function magnetic() {
    if (TOUCH || REDUCED) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      // item 7 — buttons/CTAs never move on hover (colour-fill only)
      if (el.classList.contains('btn') || el.classList.contains('nav__cart')) return;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = 'translate(' + x * 0.3 + 'px,' + y * 0.4 + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------- Custom cursor (desktop) ---------- */
  function cursor() {
    if (TOUCH || REDUCED) return;
    var c = document.createElement('div'); c.className = 'cursor'; document.body.appendChild(c);
    var x = 0, y = 0, cx = 0, cy = 0;
    document.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; });
    (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
      c.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop); })();
    document.querySelectorAll('a,button,[data-magnetic]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { c.classList.add('is-hover'); });
      el.addEventListener('mouseleave', function () { c.classList.remove('is-hover'); });
    });
  }

  /* ---------- Hero: rotating words ---------- */
  function heroRotator() {
    var rot = document.querySelector('.hero__rot .rotw');
    if (!rot) return;
    var spans = Array.prototype.slice.call(rot.querySelectorAll('span'));
    if (!spans.length) return;
    // size the box to the widest word
    var maxw = 0; spans.forEach(function (s) { maxw = Math.max(maxw, s.offsetWidth); });
    rot.style.minWidth = maxw + 'px';
    var i = 0; spans[0].classList.add('is-on');
    if (REDUCED) return;
    setInterval(function () {
      var cur = spans[i]; cur.classList.remove('is-on'); cur.classList.add('is-off');
      i = (i + 1) % spans.length;
      var nxt = spans[i];
      setTimeout(function () { spans.forEach(function (s) { if (s !== nxt) s.classList.remove('is-off'); });
        nxt.classList.remove('is-off'); nxt.classList.add('is-on'); }, 60);
    }, 2200);
  }

  /* ---------- Hero: frame-0 masthead intro (inside the merged burst pin) ---------- */
  /* The hero IS the first frame of the pinned burst. This only does the on-LOAD
     intro fade-in of the masthead/dateline/rotating line; the masthead EXIT is
     driven by the burst scrub (three-hero.js), so there is no separate hero pin. */
  function heroIntro() {
    var layer = document.querySelector('[data-hero-layer]');
    if (!layer) return;
    var media = document.querySelector('.burst__media');
    var dateline = layer.querySelector('.dateline');
    var mast = layer.querySelector('.hero__masthead');
    var rot = layer.querySelector('.hero__rot');
    // (the scroll cue's opacity is owned by the burst exit scrub, not the intro)

    if (typeof gsap === 'undefined' || REDUCED) {
      [dateline, mast, rot].forEach(function (e) { if (e) { e.style.opacity = 1; e.style.transform = 'none'; } });
      return;
    }
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, delay: 0.2 });
    if (media) tl.fromTo(media, { filter: 'brightness(.5)' }, { filter: 'brightness(1)', duration: 1.6, ease: 'power2.out' }, 0);
    if (dateline) tl.fromTo(dateline, { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 1 }, 0.2);
    if (mast) tl.fromTo(mast, { opacity: 0, y: 36, filter: 'blur(8px)' },
                              { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.3 }, 0.4);
    if (rot) tl.fromTo(rot, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1 }, 0.9);
  }

  /* ---------- Page transition wipe ---------- */
  function pageTransition() {
    var wipe = document.querySelector('.pagewipe');
    if (!wipe) return;
    function clearWipe() {
      if (typeof gsap !== 'undefined') gsap.set(wipe, { scaleY: 0 });
      else wipe.style.transform = 'scaleY(0)';
    }
    // FAILSAFE: the wipe must NEVER stay covering the page (e.g. if the retract
    // tween doesn't run) — force it clear shortly after load and on bfcache restore.
    setTimeout(clearWipe, 1400);
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) clearWipe(); });

    if (REDUCED || typeof gsap === 'undefined') { clearWipe(); return; }

    // intro retract — skip when the preloader already played the intro this load
    if (!window.PB.preloaderShown) {
      gsap.fromTo(wipe, { transformOrigin: 'top', scaleY: 1 },
                        { scaleY: 0, duration: .6, ease: 'power3.inOut' });
    } else {
      gsap.set(wipe, { scaleY: 0 });
    }

    // outgoing cover, then navigate (same-origin internal links only)
    document.querySelectorAll('a[href]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.target === '_blank' ||
          href.indexOf('http') === 0 || href.indexOf('mailto') === 0) return;
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // allow open-in-new-tab
        e.preventDefault();
        gsap.set(wipe, { transformOrigin: 'bottom', scaleY: 0 });
        gsap.to(wipe, { scaleY: 1, duration: .55, ease: 'power3.inOut',
          onComplete: function () { window.location.href = href; } });
      });
    });
  }

  /* ---------- SEC3: bean→bag clip reveal ---------- */
  function beanbag() {
    document.querySelectorAll('[data-beanbag]').forEach(function (el) {
      if (REDUCED || !('IntersectionObserver' in window)) { el.classList.add('is-in'); return; }
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { el.classList.add('is-in'); io.disconnect(); } });
      }, { threshold: 0.3 });
      io.observe(el);
    });
  }

  /* ---------- SEC4: newsstand rack — sticky 3D card-stack spread ---------- */
  function rack() {
    var sec = document.querySelector('[data-rack]');
    if (!sec || !window.ScrollTrigger) return;
    if (window.matchMedia('(max-width:860px)').matches || REDUCED) return; // mobile = CSS carousel
    var eds = sec.querySelectorAll('.edition');
    if (eds.length < 3) return;
    var pin = sec.querySelector('.rack__pin');
    var spread = Math.min(330, window.innerWidth * 0.27);
    // centering comes from CSS .edition { translate:-50% -50% }; GSAP only owns
    // rotation/scale/x so the two don't double-offset the cards.
    gsap.set(eds[0], { rotation: -5, zIndex: 1 });
    gsap.set(eds[1], { rotation: 0, zIndex: 3, scale: 1.05 });
    gsap.set(eds[2], { rotation: 5, zIndex: 2 });
    var tl = gsap.timeline({ scrollTrigger: {
      trigger: pin, start: 'top top', end: '+=130%', pin: true, scrub: 1, refreshPriority: 3 } });
    tl.to(eds[0], { x: -spread, rotation: -9, ease: 'power1.out' }, 0)
      .to(eds[2], { x: spread, rotation: 9, ease: 'power1.out' }, 0)
      .to(eds[1], { y: -10, ease: 'power1.out' }, 0);
  }

  /* ---------- SEC6: catering pinned walkthrough — active step ---------- */
  function walk() {
    var sec = document.querySelector('[data-walk]');
    if (!sec || !window.ScrollTrigger) return;
    if (window.matchMedia('(max-width:860px)').matches) return; // mobile = all visible
    var steps = sec.querySelectorAll('[data-step]');
    steps.forEach(function (st) {
      ScrollTrigger.create({
        trigger: st, start: 'top center', end: 'bottom center', refreshPriority: 2,
        onToggle: function (self) {
          if (self.isActive) {
            steps.forEach(function (s) { s.classList.remove('is-active'); });
            st.classList.add('is-active');
          }
        }
      });
    });
  }

  /* ---------- SEC7: count-up stats ---------- */
  function countUp() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;
    els.forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (REDUCED || !('IntersectionObserver' in window)) { el.textContent = target + suffix; return; }
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          io.disconnect();
          var start = performance.now(), dur = 1500;
          (function tick(now) {
            var p = Math.min(1, (now - start) / dur);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
            if (p < 1) requestAnimationFrame(tick);
          })(start);
        });
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  /* ---------- SEC8: ambient coffee-bean open/close loop ----------
     Self-playing on its OWN rAF timer (NOT ScrollTrigger). Gated by an
     IntersectionObserver so it only runs while in view (no CPU off-screen).
     Cycle: ~4s open→close (forward-then-reverse) → ~3s hold closed → repeat.
     prefers-reduced-motion → static whole bean, no loop. */
  function cbean() {
    var wrap = document.querySelector('[data-cbean]');
    if (!wrap) return;
    var glow = wrap.querySelector('.cbean__glow');
    var hl = wrap.querySelector('.cbean__half--l');
    var hr = wrap.querySelector('.cbean__half--r');
    if (!hl || !hr) return;

    function setOpen(o) {
      // split apart along the centre crease (+ a touch of rotation for life)
      var tx = o * 13, r = o * 7;
      hl.style.transform = 'translateX(' + (-tx) + 'px) rotate(' + (-r) + 'deg)';
      hr.style.transform = 'translateX(' + tx + 'px) rotate(' + r + 'deg)';
      if (glow) glow.style.opacity = (o * 0.9).toFixed(3);
    }

    if (REDUCED) { setOpen(0); return; } // static bean

    var PERIOD = 7000, PLAY = 4000, raf = null, startT = null, running = false;
    function frame(now) {
      if (startT === null) startT = now;
      var t = (now - startT) % PERIOD;
      // forward-then-reverse over PLAY ms (open at mid, closed by end), then hold
      var o = t < PLAY ? Math.sin(Math.PI * t / PLAY) : 0;
      setOpen(o);
      raf = requestAnimationFrame(frame);
    }
    function start() { if (running) return; running = true; startT = null; raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = null; setOpen(0); }

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.isIntersecting ? start() : stop(); });
      }, { threshold: 0.2 });
      io.observe(wrap);
    } else { start(); }
  }

  /* ---------- mock forms (footer newsletter, catering inquiry) ----------
     Validates visually, shows a success state, and SENDS NOTHING (no network,
     no submit). Mockup only. Checkout has its own inert handler in commerce.js. */
  function mockForms() {
    document.querySelectorAll('form[data-mock-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault(); // never submits
        var bad = [];
        f.querySelectorAll('input,select,textarea').forEach(function (el) {
          var box = el.closest('.field') || el;
          if (el.hasAttribute('required') && !el.value.trim()) { bad.push(el); box.classList.add('field--invalid'); }
          else box.classList.remove('field--invalid');
        });
        if (bad.length) { if (bad[0].focus) bad[0].focus(); return; }
        if (!f.querySelector('.form__success')) {
          var s = document.createElement('div'); s.className = 'form__success';
          s.innerHTML = '<span class="pb-ico" style="width:1.1em;color:var(--coral)"><svg><use href="#pb"></use></svg></span>' +
            (f.getAttribute('data-success') || 'Thank you — we’ll be in touch.');
          f.appendChild(s);
        }
        f.classList.add('is-sent');
      });
    });
  }

  /* ---------- init after fonts ---------- */
  function init() {
    bootScroll();
    nav(); reveals(); magnetic(); cursor();
    heroRotator(); heroIntro(); pageTransition(); mockForms();
    // IntersectionObserver-based (order-independent)
    beanbag(); countUp();
    // pinned / position-sensitive ScrollTriggers — create in DOCUMENT ORDER so
    // pin-spacing stacks correctly (§1 hero → §2 burst → §4 rack → §6 walk → §8 end).
    if (window.initBurst) window.initBurst();   // §2 pin
    rack();                                     // §4 pin
    walk();                                     // §6
    cbean();                                    // §8 ambient bean loop (rAF, not ScrollTrigger)
    if (window.ScrollTrigger) {
      ScrollTrigger.refresh();
      // re-resolve once everything (hero video, first burst frame, fonts) has loaded
      window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    preloader(function () {
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(init);
      else init();
    });
  });
})();
