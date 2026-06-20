# TWEAKS — polish notes

Running log of client/owner polish notes for the Pink Bourbon mockup.
Status: ☐ open · ☑ done · ◐ in progress

| # | Note | Area | Status | Resolution |
|---|------|------|--------|------------|
| 1 | Give the hero masthead a bit more side margin | Home / hero | ☑ done | `.hero__inner` `padding-inline:clamp(1.25rem,5vw,4.5rem)` (css/style.css) |
| 2 | Bean burst (section 2) rendered black — frames not drawing | Home / burst | ☑ done | Canvas backing store stayed default 300×150: `resize()` measured `pin.clientHeight`/`section.clientWidth` which read 0 before/while ScrollTrigger pinned → early-returned. Fixed: size canvas to `window.innerWidth/innerHeight`; plus `target`/`drawn` split so each frame repaints on load. Verified via headless: canvas 1440×813, painted pixel rgb(106,72,54). (js/three-hero.js) |
| 3 | Burst pin regressed §4 rack / §6 steps / §8 reveal | Home / pins | ☑ done | Pinned ScrollTriggers were created out of document order (§4 rack before §2 burst) so the burst's +220% pin-spacer invalidated downstream start/end → collisions. Fixed: create pins in DOM order (burst→rack→walk→end), add `refreshPriority` 5→1 top-down, refresh on `window load`. Verified via headless: starts now monotonic & non-overlapping (burst 813–2602, rack 4512–5569, steps 7362+, end 9255). Also removed double-centering on `.edition` (CSS `translate` + GSAP `xPercent/yPercent`). (js/lenis-gsap.js, js/three-hero.js) |

| 4 | Hero→burst read as two stacked cherry sections (ugly restart) | Home / §1→§2 | ☑ done | Hero bg set to #000; hero video fades opacity→0 on scroll-out so it dissolves to black as the burst pin engages; burst canvas starts opacity 0 and fades in once pinned → one continuous cherry→bean film. (css/style.css, js/lenis-gsap.js, js/three-hero.js) |
| 5 | Build out burst pin choreography (slot-machine titles) | Home / §2 | ☑ done | Burst pin extended +220%→+320%; frames scrub to settled beans over first half, then hold while a vertical slot-machine title sequence runs: "From a cherry." → "To a bean." → "To your cup." (current line prominent, neighbours ghosted ±). Mobile/fallback = static stacked lines. (index.html, css/style.css, js/three-hero.js) |

| 6 | Drop looped hero video → static cherry still | Home / §1 | ☑ done | Hero `<video>` replaced with `<img class="hero__still">` (+ portrait `<source>` for mobile) in a `.hero__drift` wrapper (slow CSS ken-burns). Text intro (masthead/dateline/rotating line) + drift keep it alive. `heroIntro()` video logic removed. (index.html, css, js/lenis-gsap.js) |
| 7 | Burst headline & slot-machine overlapped (ghost bled behind headline) | Home / §2 | ☑ done | Re-choreographed to strictly sequential phases on the one pin: morph+headline (in/hold/OUT, fully cleared by p0.44) → GAP (p0.44–0.58, dark beans) → slot container fades in & runs (p0.58→1.0). Verified via headless opacity sampling: headline and slot are never both >0 (p0.50 = both 0.00). (js/three-hero.js, css) |

| 8 | Hero & burst were two separate moments (scroll gap + dissolve-to-black) | Home / §1+§2 | ☑ done | MERGED into one pinned section (`data-burst`, pins at scroll 0). Frame 0 = hero state (cherry poster + "we are coffee" masthead). One continuous scrub: masthead exits → cherry→bean morph → "begins as a cherry" → gap → slot titles → release. No second cherry, no black gap. Supersedes the batch-1 static-hero+gap approach (#6/#7). (index.html, css, js/three-hero.js, js/lenis-gsap.js) |
| 9 | "we are coffee" masthead touching screen edges again (regressed #1) | Home / §1+§2 | ☑ done | Restored side breathing room on the rebuilt hero container: `.burst__hero{padding-inline:clamp(1.25rem,5vw,4.5rem)}`. (css/style.css) |

| B2-3 | Slot titles centered over the bowl + jammed on left edge | Home / §2 | ☑ done | Desktop (≥769px): slot in left half, vertically centered, left-aligned; offset moved onto `.slot-line` `padding-left:clamp(2.5rem,8vw,7.5rem)` (absolute lines ignore the container's padding — that's why they were on the edge) → nudged right into the grey space. ≤768px centered. (css/style.css) |
| B2-4 | Bean→bag photo → transparent cutout | Home / §3 | ☑ done | Used Higgsfield `remove_background` on bag-coral.png → `assets/img/packaging/bag-coral-cut.png` (corners alpha 0, verified). §3 now shows the clean cutout on the section's own bg (no photo box), `drop-shadow(0 26px 32px …)`, size 74%→92% (+~24%). Free on plus plan. (index.html, css/style.css, logged in js/higgsfield-assets.md) |
| B2-4b | Grey panels w/ beans behind the bag cutout | Home / §3 | ☑ done | Investigated: cutout IS transparent (78% px alpha<10, opaque only on bags). Artifact was the two `.beanbag__bean` overlays (bean-01 = beans-on-near-white, multiply → grey rectangles on the sand). Removed both overlay `<img>`s → only the clean cutout + shadow renders. Verified via §3 preview render. (index.html) |
| B2-3b | Slot titles too small | Home / §2 | ☑ done | Desktop slot font `clamp(2rem,4.4vw,3.6rem)` → `clamp(2.5rem,5.5vw,4.5rem)` (+~25%). Position unchanged (left grey space desktop / centered mobile). Font-size only — no pin-geometry impact. (css/style.css) |
| B2-5 | Title scrolled away before card animation done | Home / §4 | ☑ done | Title + cards + button moved INSIDE the pin as a flex column (head→stage→foot). Verified onScreen=true at p0 & p1 on both 1440×900 and 1280×800. (index.html, css) |
| B2-6 | Cards overlapped button/subtitle at end | Home / §4 | ☑ done | Cards live in the flex `stage` (middle); button + "scroll the stand" hint in the `foot` below → cards can't reach them. Verified clearFoot=true & clearHint=true at end (p1) on both sizes. (index.html, css) |
| B2-7 | Buttons move/translate on hover | Global (all pages) | ☑ done | Removed `transform:translateY` from `.btn:hover` & `.nav__cart:hover` (now colour-fill only: `--bg-btn:var(--coral-deep)`); magnetic() skips `.btn`/`.nav__cart`. Shared CSS/JS → applies to all 5 pages. (css/style.css, js/lenis-gsap.js) |
| B2-8 | §7 "The Record / Seen at" too sparse | Home / §7 | ☑ done | Reduced section `padding-block` to `clamp(2.75rem,5vw,5rem)` (~half of the global section padding). (index.html) |

| H-A | §6 catering placeholder looked broken/empty | Home / §6 | ☑ done | Striped `data-asset=pending` box → branded **"Catering film / Footage coming soon"** card: wine radial bg, PB mark, white label, coral subtext, subtle shimmer sweep. Reads as intentional in-production. No media generated. (index.html, css `.media-soon`) |
| H-B | §8 scroll-triggered anim → ambient self-playing loop | Home / §8 | ☑ done | Replaced the ScrollTrigger bean-scatter→PB-mark with an SVG **coffee bean that splits open down its crease (warm glow) then closes** — `cbean()` on a rAF timer (4s open→close + 3s hold, looping), **IntersectionObserver-gated** (no CPU off-screen), **NOT** ScrollTrigger. `prefers-reduced-motion` → static whole bean. Built from the brand bean motif — no Higgsfield generation. Geometry re-verified (5 STs, pins fire). (index.html, css, js/lenis-gsap.js) |

| P3-1 | `[data-reveal-group]` children hidden forever (Shop grid empty) | Global / all pages | ☑ done | `reveals()` tagged group children with `data-reveal` (→opacity:0) AFTER the IntersectionObserver was set up, so they were hidden but never observed/revealed. Fixed: expand groups first, then observe ALL reveal elements, and reveal anything already in view immediately. Repaired Shop grid + Home's cup-menu/stats/clippings. (js/lenis-gsap.js) |

## Open questions to confirm with client
- Sand color: brief token `#E8DCC4` vs brand-book `#E5E7CA` (skews green). Currently `#E8DCC4`.
- Placeholder data pending confirmation: shop catalogue + prices, proof stats (50k+/120+/8),
  review quotes, catering packages, café hours.

<!-- Add new notes as rows above. Keep newest context with each so it's actionable later. -->
