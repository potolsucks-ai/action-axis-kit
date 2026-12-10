---
id: app-ui-zoom-callout
name: App / software UI with zoom-in callout
category: real
kind: full
use_when: host names a feature, button, setting or number inside a real app - "so you click Export here", "this toggle is the whole trick", "look at the cost column", "I typed this prompt", "in Notion I keep one page called...", "the setting is buried under Advanced"
avoid_when: the recording is already zoomed by the host (never zoom a zoomed recording); he only names the app without anything specific to point at (use a short full-UI shot or a product logo moment instead); the UI is unreadable even at 200 % (ask for a clean 4K capture)
assets: real screen recording (preferred, 4K or at least 2x the final crop) or a real full-resolution screenshot of the exact screen; the timestamp of the spoken word; never a redrawn or generic UI
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Screen Studio - product page "Screen Studio" - https://screen.studio - timestamp n/a (web page) - the premium screen-recording look: zoom lands on the click, raw cursor path smoothed into a "steady glide", a "quiet circle or ripple" on clicks, recording inset on a background with padding and an adjustable soft shadow, webcam never covers the cursor.
- dnyxstudios (Danny) - "apple shape morphing in after effects (full breakdown)" - https://www.youtube.com/watch?v=K6ok5xiwX8Q - timestamp not verified - content is track-matted to its container, element moves are 6 frames at 29.97 fps on a strong symmetric ease (cubic-bezier 0.71,0,0.29,1), a chain of camera nulls so the shot never stops moving.
- Sharp Motion (transcript) - "How to Create Viral Apple-Style UI Animations in After Effects" - https://sozai.app/transcript/create-viral-apple-style-ui-animations-after-effects-masterclass/index.md - n/a - camera keys about 1 s apart zooming to the text box then back to full view; cursor click = scale down over 4 frames then back; elements staggered 3 frames.
- Material Design (M1) - "Duration & easing" - https://m1.material.io/motion/duration-easing.html - n/a - entering elements ease-out cubic-bezier(0,0,0.2,1), ~225 ms; exiting ~195 ms; longer travel = longer duration.

## Look (1920x1080, 25 fps)
- Layout: stage fills the frame. Real recording sits in a window 1600x900 (scale so a 1920 capture = 83.3 %), centred: x 160-1760, y 90-990, corner radius 16 px. 160 px side padding, 90 px top/bottom. Nothing else on the stage: no title bar text, no logo, no labels at rest.
- Callout zone: after the zoom the target element is centred inside the middle 60 % of frame (x 384-1536, y 216-864). Optional label sits beside the element (never on it), 32 px gap, on the side with more empty UI.
- Elements: (1) stage solid, (2) window = recording precomp with rounded-rect alpha matte, (3) shadow layer under the window, (4) dim layer = dark solid with an inverted rounded-rect mask cut around the target, (5) border = rounded-rect stroke 3 px around the target with 8 px padding, radius = element radius + 8 px, (6) optional live label, (7) camera null that parents 2-6.
- Type: label only, 36 px Medium, sentence case, max 5 words, 1 line. Rule for the zoom amount: zoom until the key UI text is at least 28 px cap height on screen.
- Colour roles: stage = background (light neutral or the client's dark); window = the real UI untouched; dim = background-dark at 55 % opacity; border = accent; label = text on surface.
- Depth: 2D. One soft shadow under the window only: distance 20 px, softness 60 px, opacity 25 %, straight down. No reflections, no glow, no device frame (a desktop app is shown as a window, not on a laptop render).

## Motion (beat by beat, frames at 25 fps)
- Beat table (W = frame the host says the feature name):
  - f0: stage + window already fully visible at 100 % opacity (frame 1 is never empty); camera null at 100 %, slow drift 100 -> 102 % over the whole wide hold.
  - W-6 -> W+12: camera null scales 100 -> 175 % (range 150-200 %) and positions so the target sits at frame centre, 18 f.
  - W+2 -> W+8: dim layer opacity 0 -> 55 %, 6 f.
  - W+4 -> W+12: border Trim Paths end 0 -> 100 % (or opacity 0 -> 100 over 5 f if the element is small), 8 f.
  - W+16 (>= 0.45 s after the border container): label fades 0 -> 100 % and rises 16 px, 6 f.
  - Hold while he talks about it, minimum 50 f (2 s) after the label lands.
  - Release: label + border fade out 4 f; dim 55 -> 0 % 6 f; camera 175 -> 100 % over 15 f, or hard cut if the next shot is A-roll.
- Easing: camera zoom = symmetric strong ease (both keys speed 0, start key out 70 % / end key in 70 %, the dnyx curve). Dim and label entrances = ease-out (start key out 15 % / end key in 85 %). Exits = accelerate away (start key out 85 % / end key in 15 %).
- Stagger: zoom starts 6 f before the word so the element is readable as he says it; dim 2 f after the word; border 4 f after; label 12 f after the border starts. Several targets: one at a time, 1 per spoken item, never two borders at once.
- Camera: the only camera move is the zoom; between zooms keep the 2 % drift so it never looks frozen. No whip zooms, no rotation.
- Cursor: keep the real cursor if it helps; if it jitters, hide it rather than fake it. A click (if shown) = cursor scale 100 -> 85 -> 100 % over 4 f plus a ring radius 24 -> 40 px, opacity 60 -> 0 % over 8 f.
- Recording timing: if the recording runs slower than his speech, freeze-frame; never speed up or time-lapse; never slow it down.

## Why it looks premium (and the AI-slop version to avoid)
- DO show the real app, the exact screen he is describing, at the moment he says it (Screen Studio zooms on "the moments that matter").
- DO keep the whole picture calm: one window, one soft shadow, generous padding; the UI itself is the design.
- DO zoom in to make the target readable, then dim the rest - the eye goes where the contrast is.
- DO land the zoom on the spoken word, with a smooth symmetric camera ease, not a linear scale.
- DO show multiple targets one by one, each with its own zoom.
- DON'T redraw the UI as flat cards or icons, or use a stock "dashboard" image.
- DON'T put a tilted laptop/3D device around a desktop app, add glows, or animate the border with a running "marching ants" dash.
- DON'T use hand-drawn circles, arrows, big solid highlight blocks or masked highlight strokes that do not sit exactly on the real element.
- DON'T zoom on a fixed rhythm or zoom on nothing; no zoom = no reason.
- DON'T speed-ramp the recording to fit the line.

## 3 variants (so two uses in one video never look the same)
- Variant A - Window zoom: as above (stage + window, camera zoom, dim + border).
- Variant B - Full-bleed: recording fills 1920x1080 with no window; zoom 100 -> 160 % straight into the element, dim 45 %, no border, the label sits on a plain surface rectangle (radius 8 px) beside the element. Use when the UI is dense.
- Variant C - Lift-out: no camera zoom. A crop of the target element duplicates on top, scales 100 -> 118 % and moves 60 % of the way toward frame centre over 12 f (ease-out), gets the soft shadow; the rest dims to 45 % and blurs 0 -> 6 px (Gaussian, not motion blur). Good for several items shown one by one.

## SFX
- Zoom: one soft whoosh, short (8-12 f), its peak 2 f before the camera reaches the target.
- Border draw: a single quiet UI tick at W+4.
- Click (if shown): a real soft mouse/trackpad click on the click frame.
- Release: no sound, or a very soft reverse air. Never pops.
