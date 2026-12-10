---
id: dashboard-key-number
name: Dashboard / analytics screen with the key number highlighted
category: real
kind: full
use_when: host cites a real metric from a real dashboard - "Stripe showed $41,200 that month", "YouTube Studio says 2.3 million views", "our churn dropped to 3 %", "look at the conversion rate", "this is the revenue graph since January", "the ad spend was $900 and it returned..."
avoid_when: no real dashboard exists (use a data recipe from the data category, never a fake Stripe screen); he gives a general statistic from a study (use a source/article scene); the screenshot shows private customer data that cannot be blurred
assets: real full-resolution screenshot or recording of the dashboard (Stripe, YouTube Studio, Shopify, Google Analytics, ads manager); the exact number and date range he says; customer names/emails blurred
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Storytelling with Data (Cole Nussbaumer Knaflic) - "a Google example: preattentive attributes" - https://www.storytellingwithdata.com/blog/2011/10/google-example-preattentive-attributes - n/a - use colour, size and placement with intention so the eye lands on the one thing that matters; tie the highlighted data to its label with the same colour ("visual tie"); don't spread emphasis.
- Screen Studio - product page - https://screen.studio - n/a - zoom in on the moment that matters, recording inset with padding and a soft shadow.
- dnyxstudios (Danny) - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - timestamp not verified - Apple-style stats card: big number, progress line drawn on with Trim Paths, chain of camera nulls zooming so the shot never stops.
- Material Design (M1) - "Duration & easing" - https://m1.material.io/motion/duration-easing.html - n/a - longer travel = longer duration; growing/shrinking uses the standard ease-in-out.

## Look (1920x1080, 25 fps)
- Layout: real dashboard window 1600x900 centred (x 160-1760, y 90-990), radius 16 px, on the stage. After the zoom, the key number sits on the frame's left or right third line (x 640 or 1280), never dead centre unless alone.
- Elements: (1) stage, (2) dashboard window (real capture), (3) shadow, (4) dim layer (background-dark 55 %, inverted mask around the number's tile), (5) accent border 3 px around the tile (8 px padding, radius = tile radius + 8), (6) optional live "echo" of the number outside the tile: same value he says, 72-96 px Semibold, tabular figures, with the label 28 px Regular below it, placed in empty space beside the tile, (7) optional accent trace over the real chart line (a Trim Paths stroke traced on the real line, 4 px, sitting exactly on it), (8) camera null.
- Type: echo number 84 px Semibold, label 28 px Regular, sentence case. Never more than one echo per scene.
- Colour roles: stage = background; dashboard = real; dim = background-dark; border, chart trace and echo number = accent; label = secondary text. Everything that is not the key number stays the dashboard's own colours.
- Depth: 2D. Shadow distance 20 px, softness 60 px, opacity 25 %.

## Motion (beat by beat, frames at 25 fps)
- Beat table (N = frame he says the number):
  - f0: dashboard window visible at 100 % (frame 1 shows the real dashboard), camera 100 %, drift to 102 %.
  - N-10 -> N+10: camera pushes 100 -> 180 % to the tile, 20 f (longer travel = longer move).
  - N+2: dim 0 -> 55 % over 6 f.
  - N+4: border draws (Trim Paths 0 -> 100 %) over 8 f.
  - N+16 (>= 0.45 s after the border): echo number fades in + rises 16 px over 6 f. If it counts, it counts AFTER it has landed (start N+22, run 20 f, ease-out), no motion blur, final value matches the real screenshot exactly.
  - Chart variant: the accent trace draws along the real line over 25-40 f, ending on the point he names; a 10 px accent dot lands on that point 2 f after the trace ends.
  - Hold >= 2.5 s after everything has landed.
  - Exit: echo + border fade 4 f, dim off 6 f, camera back to 100 % over 15 f or hard cut.
- Easing: camera symmetric 70/70; dim/border/echo ease-out (start key out 15 % / end key in 85 %); counter ease-out (out 10 % / in 90 %) so the last digits settle slowly; exits accelerate (out 85 % / in 15 %).
- Stagger: push lands on the spoken number; dim 2 f after; border 4 f after; echo >= 12 f after the border.
- Camera: never still; 2 % drift during holds.

## Why it looks premium (and the AI-slop version to avoid)
- DO show the real dashboard, with its real typography and date range - it is proof, not decoration.
- DO make ONE number win: zoom, dim everything else, one accent colour.
- DO tie the accent: the border, the chart trace and the echo number share the accent colour (Knaflic's "visual tie").
- DO count only after the number has landed, and end exactly on the real value.
- DON'T build a fake glossy KPI card ("$41,200 Revenue +32 %") floating in space.
- DON'T highlight three numbers at once in three colours.
- DON'T draw your own chart line next to the real one; trace on top of it exactly or not at all.
- DON'T use motion blur, glows or particle bursts on the number.

## 3 variants (so two uses in one video never look the same)
- Variant A - Tile zoom: push into the KPI tile, dim + border, echo beside it.
- Variant B - Chart trace: wide on the chart, accent trace runs along the real line to the point he names, dot lands, small echo label beside the dot.
- Variant C - Before/after split: two real screenshots (two date ranges) side by side, 880x500 each, gutter 40 px; the old one dims to 60 % when he says the new number and the new one pushes 100 -> 112 %.

## SFX
- Push-in: soft whoosh peaking 2 f before landing.
- Border: quiet UI tick.
- Counter: very soft ticking texture under the count, fading out on the final value, or nothing. Never pops, no cash-register sounds.
