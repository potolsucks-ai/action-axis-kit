---
id: overlay-side-panel-list
name: Overlay on the host - side panel that builds a short list
category: overlay
kind: overlay
use_when: host lists 2-5 short items while staying on camera - "you need three things: cash, time and a buyer", "the four accounts are...", "step one, step two...", "it costs you in fees, taxes and time", "pick one: index funds, real estate or your business"
avoid_when: items are long sentences (> 6 words each); more than 5 items (use a full-screen scene); the host fills the frame or moves across it so there is no stable empty side; the items are real things that deserve a real visual (show the real thing)
assets: the exact item words from the transcript with their spoken frames; measured host position per camera angle (head top, face box, shoulder, hand range) across the whole span of the list
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- School of Motion - "Spice up your title design with these After Effects tips for video editors" - https://schoolofmotion.com/blog/title-design-tips-after-effects-tips-for-video-editors - n/a - type goes into the open area of the shot, small relative to the subject, with size/weight hierarchy; boxes only when there is no open space.
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - timestamp not verified - short moves (20-60 px), speed peaking early, words staggered 2 frames, one controller null moves the whole group so the next motion starts before the last ends.
- dnyxstudios (Danny) - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - timestamp not verified - elements matted to their container, 6-frame staggered position + opacity moves; the container resizes (Size + Roundness keys) to fit new content instead of popping a new box.
- Frame.io Insider - "How to Make Lower Third Titles That Don't Suck" - https://blog.frame.io/2017/12/04/create-lower-thirds-titles-that-dont-suck/ - n/a - place by what is behind; good contrast; keep it on long enough to read.

## Look (1920x1080, 25 fps)
- Layout: host on one side (typically centre-left); the panel lives in the empty side. Default (host left/centre-left): panel x 1180-1780 (600 px wide), top at y 300, grows downward. Item pitch 96 px (one-line items) or 140 px (two-line items). Keep >= 40 px from the head, face, shoulders and hand range on EVERY camera angle the list spans; if any angle fails, the list ends at that cut.
- Elements: (1) optional panel surface: a plain rectangle (surface 88 % or background-dark 55 %, radius 12 px, padding 40/32 px) whose height grows with each item - or no panel, text with a soft shadow if the background is calm, (2) optional heading (only if he says one: "three things"), (3) item markers: numerals (1, 2, 3) in the accent colour, (4) item text (live), (5) controller null.
- Type: heading 36 px Semibold primary; items 44 px Medium, max 4 words per line, max 2 lines; numerals 44 px Semibold accent, tabular, 56 px left column. Sentence case. No bullets with icons, no checkmark emojis.
- Colour roles: panel = surface (or background-dark on bright shots); items = primary text; numerals = accent; "done" items (when the next item arrives) = secondary text at 60 %.
- Depth: 2D, locked to frame. Panel shadow distance 12 px, softness 40 px, opacity 18 % (only if a panel is used). No glow, no motion blur.

## Motion (beat by beat, frames at 25 fps)
- Beat table (I1, I2... = frame he says each item):
  - Pre-roll: overlay comp starts at I1-16 with the panel at 40 % opacity and 24 px low (comp frame 1 not empty); panel settles to 100 % / 0 px by I1-6 (10 f). Heading (if any) fades in on its spoken words.
  - I1 (>= 0.45 s after the panel started): numeral 1 fades in, 4 f; item text fades 0 -> 100 % + rises 16 px, 6 f, starting 2 f after its numeral.
  - I2: the panel height grows by one pitch (96 px) over 8 f; item 2 enters like item 1 at I2; item 1 dims to 60 % over 6 f (optional, use when the items are a sequence).
  - I3...: same. If the panel would pass y 900 or the host zone, end the list at 3-4 items and use a full-screen scene instead.
  - Recap moment ("so that's cash, time and a buyer"): all items return to 100 % over 6 f.
  - Hold: >= 2 s after the last item, then exit before the next graphic.
  - Exit: items fade out bottom-up, 2 f stagger, 5 f each; panel fades + drops 16 px, 6 f, starting 4 f after the last item starts fading.
- Easing: entrances ease-out (start key out 15 % / end key in 85 %); panel height growth symmetric 60/80; exits accelerate (out 85 % / in 15 %).
- Stagger: entirely by speech; numeral -> text 2 f; never two items on the same frame.
- Camera: none; locked to frame. If the edit punches in on the host, re-check clearance on the punched-in frame; the panel never scales with the punch-in.

## Why it looks premium (and the AI-slop version to avoid)
- DO measure the host on every angle and give the panel a real grid: fixed left edge, fixed pitch, fixed padding.
- DO bring each item in exactly on its word, with the container growing to fit (not a new box per item).
- DO use numerals and words only - the spoken words, shortened to <= 4 per line.
- DO dim finished items when the list is a sequence, and bring them back for the recap.
- DON'T use a template "listicle" card with icons, emoji ticks, gradient headers and a tracked caps title.
- DON'T reveal all items at once or on a fixed beat.
- DON'T put the panel over his head, face or gesturing hand, or let it sit on the frame edge.
- DON'T animate each item with a different flashy entrance; one quiet move, repeated, is the rhythm.

## 3 variants (so two uses in one video never look the same)
- Variant A - Panel list: surface panel that grows, numerals + items.
- Variant B - Bare type list: no panel, text with a soft shadow directly on a calm background, larger items (52 px Semibold), pitch 110 px; works on clean studio backdrops.
- Variant C - Single slot: one item at a time in the same slot - each new item pushes the old one up and out (old: up 30 px + fade, 5 f; new: from 30 px below, 6 f, 2 f after); the numeral counts 1 -> 2 -> 3 in place. Use for 4-5 items or when space is short.

## SFX
- Each item: a very soft UI tick, 1 f before the item text, 15+ dB under the voice; ticks get quieter after the third item.
- Panel in/out: none or a faint air texture.
- Never pops.
