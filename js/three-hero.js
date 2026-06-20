/* =====================================================================
   PINK BOURBON — Cherry→Bean burst (SIGNATURE, section 2)
   Scroll-scrubbed frame sequence on <canvas> (the video-to-frames technique),
   not a particle sim. 121 high-quality WebP frames in assets/img/burst/.
   Desktop: pinned + scrubbed canvas. Mobile / reduced-motion / Save-Data:
   static settled-beans still + fade (no canvas, no frame download).
   Exposes window.initBurst(), called from the boot sequence (lenis-gsap.js)
   AFTER ScrollTrigger is registered and Lenis is running.
   ===================================================================== */
(function () {
  'use strict';
  var started = false;

  window.initBurst = function () {
    if (started) return; started = true;

    var section = document.querySelector('[data-burst]');
    if (!section) return;

    var PB = window.PB || {};
    var REDUCED = PB.REDUCED, SAVE = PB.SAVE_DATA;
    var mobile = window.matchMedia('(max-width:860px)').matches;
    var canvas = section.querySelector('.burst__canvas');
    var copy = section.querySelectorAll('[data-burst-copy]');

    function showFallback() {
      section.classList.add('is-fallback');
      copy.forEach(function (c) { c.style.opacity = 1; c.style.transform = 'none'; });
    }

    // Mobile / reduced-motion / Save-Data / no-GSAP → static settled beans
    if (REDUCED || SAVE || mobile || !canvas ||
        typeof gsap === 'undefined' || !window.ScrollTrigger) {
      showFallback();
      return;
    }

    var FRAMES = 121, PAD = 3;
    var images = new Array(FRAMES);
    var ctx = canvas.getContext('2d', { alpha: false });
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pin = section.querySelector('.burst__pin');
    var target = 0;   // frame we WANT shown (set by scroll)
    var drawn = -1;    // frame currently painted
    var revealed = false; // canvas hidden behind the poster until the first paint

    function path(i) {
      var s = '' + i; while (s.length < PAD) s = '0' + s;
      return 'assets/img/burst/frame-' + s + '.webp';
    }

    // paint frame i if its image is ready; returns true if painted
    function paint(i) {
      var img = images[i];
      if (!img || !img.complete || !img.naturalWidth) return false;
      var cw = canvas.width, ch = canvas.height;
      var ir = img.naturalWidth / img.naturalHeight, cr = cw / ch;
      var dw, dh, dx, dy;
      if (cr > ir) { dw = cw; dh = cw / ir; dx = 0; dy = (ch - dh) / 2; }
      else { dh = ch; dw = ch * ir; dy = 0; dx = (cw - dw) / 2; }
      ctx.drawImage(img, dx, dy, dw, dh);
      drawn = i;
      // frame 0 == the cherry poster behind, so revealing the canvas is seamless
      if (!revealed) { revealed = true; canvas.style.opacity = 1; }
      return true;
    }

    // set the desired frame and try to paint it now
    function setFrame(i) {
      i = Math.max(0, Math.min(FRAMES - 1, i));
      target = i;
      paint(i);
    }

    function resize() {
      // size to the viewport (the pinned section fills it) — never depends on
      // element measurement that can read 0 before/while pinning
      var w = window.innerWidth, h = window.innerHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      drawn = -1;             // backing store cleared by resize → force repaint
      paint(target);
    }

    function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

    // preload frames; when a frame arrives, repaint if it's the one we want
    for (var i = 0; i < FRAMES; i++) {
      (function (i) {
        var im = new Image();
        im.decoding = 'async';
        im.onload = function () { if (i === target && drawn !== i) paint(i); };
        im.src = path(i);
        images[i] = im;
      })(i);
    }

    window.addEventListener('resize', debounce(function () { resize(); ScrollTrigger.refresh(); }, 150));
    resize();
    setFrame(0);
    // belt-and-suspenders: re-measure after layout/pin settles
    requestAnimationFrame(function () { resize(); });

    // slot-machine titles (D): current line prominent, neighbours ghosted above/below
    var slot = section.querySelector('[data-burst-slot]');
    var slotLines = section.querySelectorAll('[data-burst-slot] .slot-line');
    function updateSlot(p) {
      var LH = (slotLines[0] && slotLines[0].offsetHeight) || 56;
      for (var k = 0; k < slotLines.length; k++) {
        var d = k - p, ad = Math.abs(d), op;
        if (ad <= 1) op = 0.16 + (1 - ad) * 0.84;        // 1 at centre → 0.16 ghost at ±1
        else if (ad < 1.8) op = 0.16 * (1 - (ad - 1) / 0.8); // ghost fades out by ±1.8
        else op = 0;
        gsap.set(slotLines[k], { y: d * LH, opacity: op, scale: 1 - Math.min(0.18, ad * 0.14) });
      }
    }

    // exit targets the CONTAINER (+ cue), never the individual hero elements —
    // the on-load intro owns the children's opacity, the scrub owns the container's,
    // so the two animations can't fight over the same property.
    var heroExit = section.querySelectorAll('.burst__hero, .hero__cue');
    if (slot) { gsap.set(slot, { opacity: 0 }); updateSlot(0); }  // container hidden; lines pre-positioned

    /* ONE pin, ONE continuous scrub starting right at the hero. Strictly
       sequential phases — NO temporal overlap between any two text layers:
       0.00–0.09  "we are coffee" masthead exits (canvas still shows frame 0)
       0.10–0.46  cherry→bean morph scrubs
       0.18–0.50  "Every Pink Bourbon begins as a cherry" (in · hold · OUT, cleared by 0.50)
       0.50–0.60  GAP (just the dark settled beans)
       0.60→1.00  slot-machine titles, then release into §3 */
    var obj = { f: 0 }, slotP = { i: 0 };
    var tl = gsap.timeline({
      scrollTrigger: { trigger: section, start: 'top top', end: '+=340%', pin: pin, scrub: 1,
        refreshPriority: 4, invalidateOnRefresh: true, onRefresh: function () { resize(); } }
    });
    // first frame decoded → positions are final, recalc all pinned triggers
    if (images[0]) images[0].addEventListener('load', function () { ScrollTrigger.refresh(); }, { once: true });

    // PHASE 0 — hero state exits as scroll begins (container opacity, untouched by intro)
    if (heroExit.length) tl.to(heroExit, { opacity: 0, y: -30, filter: 'blur(6px)',
      duration: 0.09, ease: 'power2.in', immediateRender: false }, 0);
    // PHASE 1 — morph: cherry → settled beans
    tl.to(obj, { f: FRAMES - 1, ease: 'none', duration: 0.36,
      onUpdate: function () { setFrame(Math.round(obj.f)); } }, 0.10);
    // PHASE 1 headline (reveals, holds, then FULLY clears by 0.50)
    tl.fromTo(copy, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.08, stagger: 0.03 }, 0.18);
    tl.to(copy, { opacity: 0, y: -20, duration: 0.08 }, 0.42);
    // GAP 0.50–0.60 — nothing on screen but the dark settled beans
    // PHASE 2 — slot machine (only after the headline is gone): fade container in, then run
    if (slotLines.length) {
      tl.to(slot, { opacity: 1, duration: 0.05 }, 0.60);
      tl.to(slotP, { i: slotLines.length - 1, ease: 'none', duration: 0.38,
        onUpdate: function () { updateSlot(slotP.i); } }, 0.60);
    }
  };
})();
