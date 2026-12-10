---
id: product-showcase
name: Product showcase (real product shot)
category: real
kind: full
use_when: host names a real physical or digital product - "I use the Sony A7 IV", "this is the notebook I write in", "the M4 MacBook changed my workflow", "our supplement has three ingredients", "the book that changed my thinking is...", "the product they sold was a $29 water filter"
avoid_when: no real product image exists (never a generic icon or AI product); he mentions a software feature (use app-ui-zoom-callout); a brand only, no product (show the real store/site instead)
assets: official product photo on a clean background (brand press kit, retailer listing) or the client's own studio shot, at least 2000 px; cut-out with alpha if possible; the real price/spec only if he says it
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Apple - "Marketing Resources and Identity Guidelines" - https://developer.apple.com/app-store/marketing/guidelines/ - n/a - straight-on product shots preferred, no extreme angles; show the product as is (no added cases, reflections, shadows or graphics coming out of the screen); keep correct relative scale between products; put copy beside the product image, not on top of it.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - timestamp not verified - a real object (watch/clock) enters on a short scale move with a soft drop shadow; small moves, peak speed early, the next move starts before the last ends.
- dnyxstudios (Danny) - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - timestamp not verified - camera never stops: a chain of nulls zooms in/out roughly every second on a strong symmetric ease.
- Material Design (M1) - "Duration & easing" - https://m1.material.io/motion/duration-easing.html - n/a - longer travel needs a longer duration; entering = decelerate.

## Look (1920x1080, 25 fps)
- Layout: product centred on the vertical axis at x 960 or on a third line (x 640) with its label on the other side. Product occupies 45-60 % of frame height (480-650 px). Ground line (where it sits) at y ~ 820. Label block left-aligned at x 1150 (if product at x 640), name baseline y 500.
- Elements: (1) stage: a seamless background with a very soft radial lift behind the product (background role, centre 8-10 % lighter), (2) product cut-out (real photo), (3) contact shadow: an ellipse (product width x 0.8, height 30 px), Gaussian blur 30 px, opacity 35 %, multiply; plus a soft drop shadow opacity 15 %, (4) product name (live text), (5) one detail line (live text: a spec or price he says), (6) optional real brand logo 40 px tall, (7) 3D camera.
- Type: name 72 px Semibold, tracking -20; detail line 32 px Regular secondary; max 6 words each, sentence case. No spec tables, no icons.
- Colour roles: stage = background (light neutral for dark products, dark neutral for light products); name = primary text; detail = secondary text; one accent only if a number is said.
- Depth: 2.5D. Product layer at z = 0, text at z = -100, camera 50 mm; a slow orbit look is faked by a 3 deg Y rotation of a camera null (never rotate the flat photo itself beyond 3 deg - it reveals it is flat).

## Motion (beat by beat, frames at 25 fps)
- Beat table (N = frame he names the product):
  - f0: product visible at 100 % opacity, scale 108 %, 30 px low (frame 1 shows the product), contact shadow already under it.
  - f0-f20: product settles 108 -> 100 % and 30 -> 0 px, ease-out; shadow scales with it.
  - N (>= f12): name fades in + rises 16 px, 7 f.
  - N+10: detail line fades in + rises 12 px, 6 f; logo at N+14.
  - Whole shot: camera null push 100 -> 105 % and Y-orbit 0 -> 3 deg (linear or 33/33).
  - Detail callout (optional, only for a feature he names): camera pushes 100 -> 160 % to that part of the product over 18 f; a 2 px accent line 80 px long + 28 px label sits beside it, never on the product.
  - Hold >= 2.5 s.
  - Exit: text fades out 5 f; product continues the push and the scene cuts on the next line, or product slides 40 px down + fades over 6 f.
- Easing: settle = ease-out (start key out 15 % / end key in 85 %) 20 f; text ease-out 6-7 f; callout push symmetric 70/70; exits accelerate (out 85 % / in 15 %).
- Stagger: product first, name >= 12 f later, detail 10 f after the name.
- Camera: constant slow push + 3 deg orbit; never a 360 spin of a flat image.

## Why it looks premium (and the AI-slop version to avoid)
- DO use the real product photo, clean cut-out, lit like the brand's own shot.
- DO ground it: a soft contact shadow and a gentle background lift - the product sits on something.
- DO keep one product, one name, one detail line, lots of space.
- DO keep text beside the product, never over it.
- DON'T use an icon, an emoji or an AI-rendered product.
- DON'T spin a flat PNG in 3D, add mirror reflections, lens flares or glow outlines.
- DON'T surround it with floating spec badges, stars and price tags.
- DON'T use extreme perspective or a dramatic tilt.

## 3 variants (so two uses in one video never look the same)
- Variant A - Hero centre: product centred, name + detail below it (centred, name baseline y 900), slow push.
- Variant B - Product left, label right: as in the layout above, with the 3 deg orbit.
- Variant C - In-use: a real photo/clip of the product in use full-frame (B-roll), the name sits bottom-left as a quiet label (48 px Semibold + 28 px Regular) after 12 f; slow push 100 -> 106 %.

## SFX
- Settle: soft low whoosh + a very light low thud on landing (felt more than heard, 15+ dB under voice).
- Name: nothing or a quiet tick.
- Detail push: soft air whoosh. Never pops.
