# Higgsfield asset generation log

Brand: Pink Bourbon Espresso Bar. Spend discipline: candidate → approve → finalize.
Balance at start of build: 1200 credits (plus plan).

| Asset | Model | Settings | Seed | Job ID | Credits | Status |
|---|---|---|---|---|---|---|
| hero-cherry v1 (rejected) | seedance_2_0 | 720p/std, start+end=seed | cherry-01.jpg | 27c32a24-…-65325dcc1659 | 22.5 | rejected — too orange/documentary, busy framing |
| hero-cherry v2 (rejected) | seedance_2_0 | 1080p/high, ref image | cherry-01.jpg | 6c15ab16-…-da1230c9338d | 45 | rejected — baked text "FRO8478" (caused by literal #hex in prompt) |
| hero-cherry (nsfw, not charged) | seedance_2_0 | 1080p/high | cherry-01.jpg | aac1a734-…-dce6b2eef86a→retry | 0 | false-positive nsfw flag, no charge; reworded & retried |
| **hero-cherry v3 (APPROVED)** | seedance_2_0 | 1080p/high/5s/16:9, ref image (role=image) | cherry-01.jpg (media 9954a2b7…) | c4ff1f85-2142-4adf-b219-6d8d6d9a8744 | 45 | ✅ approved — pink/salmon-blush, clean, no text |
| **burst cherry→bean (APPROVED)** | seedance_2_0 | 1080p/high/5s/16:9, start=cherry end=bean-02 +ref bean-01 | hero-cherry.jpg (f785d09a), bean-02 (a7debbcf), bean-01 (d485263b) | 92e1b605-bbf7-4f4e-80e0-7e8fe45e88d6 | 45 | ✅ approved — cherries cascade into roasted beans, settles to bean-02; no text |

| **bag-coral cutout (remove_background)** | image_background_remover | transparent PNG, no prompt | bag-coral.png (media 9b7317cc…) | c51ec239-f636-46ff-ac33-0955e71ed41e | ~0 (plus plan) | ✅ approved — clean 2-bag cutout, corners alpha 0 | assets/img/packaging/bag-coral-cut.png |

**Total spent: 157.5 credits (background-removal was free on plus). Balance ≈ 1042.5.**

## Burst deliverables (section 2 signature — frame-scrub canvas)
- 121 high-quality WebP frames (1920w, cwebp q88 m6) → `assets/img/burst/frame-000…120.webp` (13 MB total, desktop-only, preloaded).
- `assets/img/posters/burst-settled.jpg` (mobile / reduced-motion / Save-Data static fallback) + `burst-start.jpg`.
- Controller: `js/three-hero.js` → `window.initBurst()` (pinned ScrollTrigger scrub). Three.js CDN removed (unused).
- Seamless loop NOT needed (one-way transition, plays forward on scroll).

## Final hero deliverables (post-processed from v3, no extra credits)
- Loop: built as a seamless **boomerang** (forward+reverse, ~10.08s) per client choice — the
  push-in→ease-back reads as a calm "breathing" motion; loop seam is mathematically invisible.
- `assets/video/hero-cherry.webm`        1920x1080 VP9, 366 KB  (desktop)
- `assets/video/hero-cherry.mp4`         1920x1080 h264, 1.7 MB (Safari/iOS autoplay fallback)
- `assets/video/hero-cherry-mobile.webm` 608x1080  VP9, 156 KB  (portrait-native crop of approved clip)
- `assets/video/hero-cherry-mobile.mp4`  608x1080  h264, 576 KB (mobile fallback)
- `assets/img/posters/hero-cherry.jpg` + `hero-cherry-mobile.jpg` (poster / Save-Data / reduced-motion stills)

Seed media_id on Higgsfield: 9954a2b7-18c7-45d1-8434-3debe67018e8 (cherry-01.jpg).

## Remaining assets — generate LAST (placeholder-first), per approved strategy
- pour.webm (+mobile), catering.webm (+mobile), products/*.png — built once each section's layout is set.
- Lesson learned for future prompts: NO literal hex codes in prompt (renders as on-screen text);
  describe color in words. Keep wording botanical/clinical to avoid false-positive nsfw flags.
- Mobile portrait: deriving a 9:16 crop from an approved 16:9 (full height, width-cropped) preserves
  the vertical composition + color with zero credits and no letterboxing — good default unless a
  wider native-portrait composition is specifically wanted.
