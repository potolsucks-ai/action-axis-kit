---
id: broll-type-overlay
name: B-roll with a type overlay
category: real
kind: full
use_when: host makes a short, quotable statement while real footage of the topic plays - "Tokyo, 2019. Everything changed.", "this is where the money is made", "three hours a day, every day", "the factory runs 24/7", "nobody talks about this part", a chapter title over a real establishing shot
avoid_when: the footage itself is the point and text would cover it (let it play clean); the line is long (more than ~10 words); the clip is busy everywhere (no open area for type); captions are not asked for - this is a designed title, not subtitles
assets: real B-roll of exactly what he says (moving footage preferred over photos), at least 1080p, with an open area (sky, wall, floor, shallow-focus background); the exact words from his line
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- School of Motion - "Spice up your title design with these After Effects tips for video editors" - https://schoolofmotion.com/blog/title-design-tips-after-effects-tips-for-video-editors - n/a - readability first; put type in an open area of the shot, small relative to the main subject; use boxes or shadows only when there is no open space; size/weight contrast for hierarchy; a type block much wider than 1/3 of the frame needs a reason; tracking animation is kept tiny (value 4).
- Frame.io Insider - "How to Make Lower Third Titles That Don't Suck" - https://blog.frame.io/2017/12/04/create-lower-thirds-titles-that-dont-suck/ - n/a - position type based on what is behind it; good contrast; keep it on long enough to read twice.
- PremiumBeat - "Replicating a Vox Motion Graphic" - https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/ - n/a - transitions between shots via a 3D camera moving backward through the cut with a blur peak on the edit point.
- HBO Max brand - "Motion" - https://brand.hbomax.com/motion - n/a - a "concurrent super" (text over footage) stays at least 1 s; scale and spacing stay consistent through the animation; supers can use "Darken Behind" for prominence.

## Look (1920x1080, 25 fps)
- Layout: find the open area first. Default safe positions: lower-left block (x 120, baseline y 880-940), or centred in an open sky/wall area. Type block width <= 640 px (1/3 frame) for one-liners, <= 960 px for a two-line statement. Keep >= 96 px from frame edges. Never over faces, product, or the action the clip is about.
- Elements: (1) B-roll clip (real), (2) optional local darken: a soft gradient from background-dark 45 % to 0 % behind the text side only (500-700 px wide), (3) line 1 (live text), (4) optional line 2 (smaller), (5) no boxes unless the area is busy; then a plain rectangle (surface 85 %, radius 4 px, padding 28/18 px).
- Type: statement 64-80 px Semibold, tracking -20, sentence case, max 6 words per line, max 2 lines, leading 1.05; secondary line 30 px Regular at 75 % opacity. One word may take the accent colour if it is the point of the line.
- Colour roles: text = primary on media (white or near-black by footage value); darken = background-dark; key word = accent; box (if needed) = surface.
- Depth: 2D type over footage. Text shadow only for legibility: distance 0, softness 24 px, opacity 30 %. No glow, no stroke.

## Motion (beat by beat, frames at 25 fps)
- Beat table (W1 = first word of the line):
  - f0: the B-roll is playing (frame 1 = footage); the clip already has a slow move (real camera move, or a 100 -> 105 % push over the shot).
  - f0-f10: local darken fades 0 -> 100 % (container first).
  - W1 (>= f12): line 1 reveals word by word on his speech: each word opacity 0 -> 100 % + 10 px rise over 5 f; or the whole line as one (fade + 14 px rise, 8 f) if he says it fast.
  - Line 2: starts >= 8 f after line 1 finishes.
  - Hold: until he finishes the line + 25 f, min 1 s after the last word (HBO's 1 s minimum), long enough to read twice.
  - Exit: text fades out 5 f (no movement) or cuts with the shot; darken 3 f after the text.
- Easing: word reveals ease-out (start key out 15 % / end key in 85 %); line rises ease-out; fade-out linear or accelerate (out 85 % / in 15 %).
- Stagger: word-by-word on the spoken syllable, never a fixed interval; a different reveal per use in the same video (word-by-word / whole line / mask wipe up).
- Camera: the footage moves; the text does not drift separately (it stays locked to frame) unless the shot is a locked-off tripod shot, then a 100 -> 103 % push applies to the footage only.

## Why it looks premium (and the AI-slop version to avoid)
- DO pick footage of exactly what he says, then put type in the shot's natural empty space.
- DO keep type small, confident and in two levels at most.
- DO reveal on his voice and leave it long enough to read.
- DO treat legibility locally (soft gradient on the text side), not with a full-frame dark overlay.
- DON'T slap huge centred all-caps text over the action with a thick stroke and glow.
- DON'T put text in a rounded pill or a tag shape, or add a small tracked "KICKER" above the line.
- DON'T use the same typewriter reveal on every title.
- DON'T use generic stock "business people" footage behind a specific claim.

## 3 variants (so two uses in one video never look the same)
- Variant A - Lower-left statement: two lines lower-left with the local darken, word-by-word reveal.
- Variant B - Centred in open space: a single line centred in a sky/wall area, whole-line fade + 14 px rise; secondary line 30 px under it.
- Variant C - Place/time slug: small 36 px Medium place + 28 px Regular year, bottom-left, mask-wipe up (text slides up 100 % of its height inside a mask, 8 f) - for "Tokyo, 2019" moments.

## SFX
- Usually none - the footage's own sound and music carry it.
- Optional: a soft low swell under a chapter-title statement, starting 15 f before W1.
- Never pops, no typewriter clicks.
