---
id: overlay-lower-third
name: Overlay on the host - lower-third / name or key-term label
category: overlay
kind: overlay
use_when: the host appears for the first time ("I'm Mark, I'm a CPA"); a guest speaks for the first time; he coins or defines a key term ("this is called the cash conversion cycle", "the rule of 40", "we call it the 1 % rule"); a place or date slug over a talking-head intro
avoid_when: his face is too close/low for a clear zone under or beside it; a list of several items (use overlay-side-panel-list); the label would repeat what is already on screen; captions/subtitles were not asked for
assets: correct spelling of the name, real role/company (or the exact term he says); measured head and shoulder position for the shot (top of head, chin, shoulder line, face box per camera angle)
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Frame.io Insider - "How to Make Lower Third Titles That Don't Suck" - https://blog.frame.io/2017/12/04/create-lower-thirds-titles-that-dont-suck/ - n/a - lower thirds don't have to sit in the bottom third: position them by what is behind; keep the eyeline in the upper third; don't cover the mouth in close-ups; don't sit too close to the frame edge; simple sans-serif; read every word twice; ask if the animation adds anything.
- School of Motion - "A Hard-Hitting Guide to Sports Lower Thirds" - https://schoolofmotion.com/blog/sports-lower-thirds - n/a - the job is to convey information clearly; build for names of any length; a simple fade is often the best on/off; hold at least 3-6 s.
- HBO Max brand - "Motion" - https://brand.hbomax.com/motion - n/a - lower thirds use either "Darken Behind" (more prominence) or "Transparent" (less); attribution can fade, cut or mask on; scale and spacing stay consistent through the animation.
- Material Design (M1) - "Duration & easing" - https://m1.material.io/motion/duration-easing.html - n/a - entering ~225 ms decelerate (0,0,0.2,1), exiting ~195 ms accelerate (0.4,0,1,1).

## Look (1920x1080, 25 fps)
- Layout: measure the host first. Default for a centred medium shot: block left-aligned at x 120, name baseline y 900, role baseline y 948 (block height ~110 px, width auto, max 720 px). If the host is offset left, mirror to the right side (right-aligned at x 1800). The block must stay >= 40 px from the head, face and hands on every camera angle it spans; it never crosses the mouth line.
- Elements: (1) optional darken behind: a soft gradient rectangle from background-dark 50 % to 0 %, 900x260 px, anchored to the frame corner (no hard edge), (2) optional accent rule: 3 px x 48 px vertical bar 16 px left of the text, height = name cap height + role line, (3) name (live text), (4) role / definition (live text).
- Type: name 52 px Semibold, tracking -10; role 30 px Regular at 80 % opacity, 10 px below. Key-term variant: term 48 px Semibold + definition 28 px Regular, max 7 words. Sentence case only, no tracked caps, no kicker.
- Colour roles: text = primary on media; role = secondary; accent rule = accent; darken = background-dark. No surface box by default; if the shot is bright and busy, a plain surface rectangle (radius 4 px, padding 28/16 px, 90 % opacity) behind the block.
- Depth: 2D, locked to frame. Text shadow: distance 0, softness 20 px, opacity 30 %. No glow, no motion blur.

## Motion (beat by beat, frames at 25 fps)
- Beat table (N = the spoken name or term):
  - Pre-roll: the overlay comp starts at N-14 with the darken gradient already at 40 % (so the comp's frame 1 is not empty) and finishes fading to 100 % by N-4.
  - N-12 -> N-6: accent rule grows from 0 -> 48 px height (bottom up), 6 f.
  - N (>= 0.45 s after the container started): name reveals with a mask wipe: text slides up 100 % of its line height inside a mask, 7 f.
  - N+6: role line reveals the same way, 7 f (or simple fade 6 f in the key-term variant).
  - Hold: >= 4 s (100 f) or until both lines can be read twice; across a camera-angle cut it stays only if the zone is clear on both angles.
  - Exit: text fades 5 f (no move), rule shrinks 5 f, darken fades 6 f, all ending before the next graphic or the next cut.
- Easing: rule and text wipes ease-out (start key out 15 % / end key in 85 %); exits accelerate (start key out 85 % / end key in 15 %).
- Stagger: container -> name >= 12 f; name -> role 6 f.
- Camera: none; the overlay is locked to frame. Never scale or move it with a punch-in.

## Why it looks premium (and the AI-slop version to avoid)
- DO measure the shot and place the label in the real empty zone, clear of head, mouth and hands.
- DO keep two type levels, high contrast, simple sans-serif, sentence case.
- DO use a soft darken or nothing - the footage stays the hero.
- DO time the name to the moment it is said and keep it long enough to read twice.
- DON'T use the template look: a coloured pill/bar sliding in with a swoosh, a logo bug, tracked all-caps "CEO & FOUNDER".
- DON'T bounce, typewrite or glitch the name.
- DON'T stack the label on the bottom edge (< 60 px from the edge) or over his chest logo/hands.
- DON'T show the same label every time he appears.

## 3 variants (so two uses in one video never look the same)
- Variant A - Name + role: as above with the accent rule and darken.
- Variant B - Key term + definition: term in primary, definition in secondary, no rule; whole block fades + rises 10 px over 8 f.
- Variant C - Side label at chest height: for a wide shot with open space beside him, the block sits beside his shoulder (x = shoulder + 80 px, baseline at shoulder line), no darken, text shadow only.

## SFX
- Usually none.
- Optional: one very soft, short UI tick on the name reveal, 15+ dB under the voice.
- Never pops, no swooshes.
