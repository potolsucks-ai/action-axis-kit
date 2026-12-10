---
id: photo-stack-collage
name: Real photo stack / collage of real photos
category: real
kind: full
use_when: host lists real moments, places or people - "I've lived in Lisbon, Bali and Dubai", "the first office was a garage", "we did 40 events that year", "my dad, my brother and I", "these were the early days", "every one of these founders dropped out"
avoid_when: there are no real photos (never fill with AI or generic stock people presented as real); a single photo carries the beat (use a full-frame Ken Burns on that photo); he is making an abstract point
assets: 2-6 real photos (the host's own, press photos, licensed editorial stock of the real place/person), at least 1600 px on the long side; caption facts (place, year) only if he says them
real_media: required
---

## References (2-4, REAL and VERIFIED - open each link)
- Wikipedia - "Ken Burns effect" - https://en.wikipedia.org/wiki/Ken_Burns_effect - n/a - slowly zoom in on the subject of interest and pan from one subject to another; zooming out from one person to reveal the next moves the story on.
- PremiumBeat - "Replicating a Vox Motion Graphic" - https://www.premiumbeat.com/blog/replicating-vox-motion-graphic/ - n/a - a 3D camera that tracks backward across the cut with a blur that peaks on the edit point; a subtle lens treatment on photo edges (chromatic aberration on an edge-only feathered mask).
- Bart_VFX - "The Only Movement You Need To Learn | After Effects" - https://www.youtube.com/watch?v=I3nEgsPc0mQ - timestamp not verified - real photos scattered around a word, half nudged left and half right with short eased moves; a controller null starts the next move before the last one ends.
- Apple - "Marketing Resources and Identity Guidelines" - https://developer.apple.com/app-store/marketing/guidelines/ - n/a - keep correct relative scale when several real products/images are shown together (the same discipline applies to a photo set: consistent sizes, not random).

## Look (1920x1080, 25 fps)
- Layout: a loose grid, not a random pile. 3 photos: widths 620 / 560 / 620 px on a 3-column grid with 40 px gutters, vertical offsets of 0 / +60 / -30 px, margins >= 120 px. 4-6 photos: 2 rows, each photo 520-700 px wide, gutters 32-48 px. One photo (the one he names last or the most important) is 15-20 % larger.
- Elements: (1) stage (background, or a heavily defocused version of the hero photo at 25 % brightness), (2) photo layers with a thin border (surface colour, 10 px) or no border, radius 6 px, (3) one soft shadow per photo, (4) optional live captions (place / year) below each photo, (5) 3D camera.
- Type: caption 28 px Medium + 24 px Regular secondary (e.g. "Lisbon" / "2019"), left-aligned to the photo's left edge, 16 px below it. Max 3 words per line.
- Colour roles: stage = background; photo border = surface; caption = text on background; secondary = muted text. Photos keep their real colour, lightly matched (same white balance and contrast) so the set feels like one collection.
- Depth: 2.5D. Photos at z = 0 / -150 / +80 (small differences), rotations 0 deg or at most +-2 deg (no scrapbook tilts). 3D camera 50 mm. Shadow distance 16 px, softness 50 px, opacity 25 %.

## Motion (beat by beat, frames at 25 fps)
- Beat table (P1, P2... = frame he names each item):
  - f0: photo 1 is already visible (frame 1 has content) at 100 % opacity, 30 px low, settling.
  - f0-f14: photo 1 settles 30 -> 0 px, ease-out; inside its frame the image scales 104 -> 100 % over 60 f (slow inner Ken Burns).
  - P2: photo 2 enters: opacity 0 -> 100 % + 30 px rise + scale 96 -> 100 %, 12 f; the camera slides 0 -> 80 px toward it over 30 f so the frame stays balanced.
  - P3...: same, each on its spoken name. Captions arrive >= 12 f after their photo lands, 6 f fade + 12 px rise.
  - Last/hero photo: camera pushes toward it 100 -> 125 % over 25 f, others dim to 60 %.
  - Hold >= 2 s after the last caption.
  - Exit: camera keeps moving and pushes through/past the hero photo (25 f) into the next scene, or hard cut on the next A-roll line.
- Easing: photo entrances ease-out (start key out 15 % / end key in 85 %), 12 f; camera moves symmetric 60/75 so they overlap; inner Ken Burns linear or 33/33; exit push accelerate (out 85 % / in 15 %).
- Stagger: by speech, min 10 f between photos; each camera move starts before the previous one ends (overlap, no dead stop).
- Camera: always moving: slow pan across the set, tiny push on each new photo. No spin, no tilt > 3 deg.

## Why it looks premium (and the AI-slop version to avoid)
- DO use real photos of the real people/places, colour-matched to each other.
- DO keep a hidden grid: consistent sizes, gutters, one hero.
- DO move slowly inside each photo (Ken Burns) and let the camera glide from subject to subject as he names them.
- DO caption only with facts he says, small and quiet.
- DON'T throw polaroids at random angles with tape, paper texture and stamps.
- DON'T use AI-generated faces or generic stock people as if they were the real people.
- DON'T reveal all photos at once or on a metronome beat.
- DON'T add white glow borders, film-burn transitions on every photo, or heavy vignettes.

## 3 variants (so two uses in one video never look the same)
- Variant A - Grid build: 3-6 photos build on a loose grid, camera glides, hero push.
- Variant B - Stack: photos land on top of each other in the centre (each 900x600, offset 24 px down-right from the last, rotation 0 / +1 / -1 deg); the previous photo dims to 70 % as the new one lands; good for a fast "and then, and then" sequence.
- Variant C - Film strip pan: photos side by side in one row (each 640x430, gutter 40 px) wider than the frame; the camera pans left -> right through them, holding 20 f on each named one.

## SFX
- Each photo: soft paper/air slide, low, at the landing frame (not a pop, not a camera shutter unless he talks about taking the photo).
- Hero push: soft low whoosh.
- Optional: a light room-tone bed under the whole stack. Never pops.
