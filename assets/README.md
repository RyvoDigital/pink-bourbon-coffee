# Pink Bourbon — real brand assets (extracted from the brand book)

Drop this `assets/` folder into the repo root. Paths match the build prompt's manifest.

## icon/  (the PB swirl mark — REAL, never regenerate)
- `pb-mark.svg`          → primary, scalable, uses `fill: currentColor` so you can theme it (coral/wine/white)
- `pb-mark.png`          → coral raster (512px) fallback
- `pb-mark-white.png`    → white, for dark sections
- `pb-mark-dark.png`     → wine, for light sections

## logo/  (the wordmark — REAL)
- `pink-bourbon-coral.png` → full vertical lockup, coral (for dark backgrounds)
- `pink-bourbon-dark.png`  → stacked lockup, wine (for light backgrounds)
  NOTE: the brand's logo font is **Paytone One** (a Google Font). For crisp, scalable
  nav/footer use, prefer setting "pink bourbon" in live Paytone One text and pairing it
  with `pb-mark.svg`, using these PNGs as the reference. True vector wordmark should be
  exported from the source file by the client's designer for production.

## cherries/  → cherry-01.jpg (ON THE BRANCH — hero seed), cherry-02.jpg (pile)
## beans/     → bean-01..04 (01 = scattered-on-white, best for particle cutouts)
## packaging/ → bag-coral.png (PRODUCT seed), bag-black.png, cup-kraft.png
## space/     → kiosk-refs.jpg (newsstand refs), materials.jpg, street.jpg (urban/cosmopolitan)
## cafe/      → pour.jpg (POUR seed), cup-minimal, cup-leaves, portafilters, menu-cups, process, beans-cups

## Higgsfield seeds (import these via media_import_url before generating):
- hero-cherry.webm  ← cherries/cherry-01.jpg
- pour.webm         ← cafe/pour.jpg
- catering.webm     ← (no real event photo — generate, or supply a real one)
- products/*.png    ← packaging/bag-coral.png

These are raster photos lifted from the PDF (mockup quality). For final production,
request original high-res photography + vector logo/icon from the client.
