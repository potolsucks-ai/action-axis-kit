---
id: chapter-title
name: Chapter or section title
category: story
kind: full
use_when: the host moves into a new named part of the video. "Part two: what the banks don't tell you", "Okay, mistake number three", "So let's talk about taxes", "Now, the second way ...", "Chapter 1: the setup", "Let's go back to 2015". Used 3-8 times in a long video, always with the same family so it reads as a system, but with small changes per chapter (see variants).
avoid_when: the "chapter" is a single sentence aside (kinetic-key-line or nothing); the video is under 6 minutes (chapter cards slow short videos down); the editor's own hook or own chapter system already exists (never replace the editor's hook); the section starts with something the host shows (start on the thing; the title can be an overlay - variant C).
assets: chapter number and title words exactly as spoken (or from the client's chapter list); optionally one real image or B-roll clip that belongs to that chapter (a place, a year's archival photo, the product).
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Magnates Media - "The INSANE Truth About OpenAI" - https://www.youtube.com/watch?v=dsDcQmJHwQc - 2:55-3:00 - the chapter beat. "PART 2 / ELON MUSK" is held for about 3 seconds with a slow push, then the whole card fades down to black over about 1 second (2:58). The new chapter opens on its first year title, "2015", at 3:00. The beat is: hold, a short breath of black, then the story restarts. Copy the structure, not the look: the green glow on the type goes against house rules.
- Art of the Title - "Stranger Things" (Imaginary Forces) - https://www.artofthetitle.com/title/stranger-things/ - no timestamp - title type that drifts into place slowly instead of snapping ("locking in" felt "too rigid"). Restraint: "simple is sometimes the hardest".
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 9:47-9:49 - a light, numeral-led section opener. Large serif numerals ("1 2 3") sit on white tiles with a soft shadow on the off-white stage, with the host's live panel on the right. The first tile fades and rises in at 9:47 and all three are settled by 9:48. The section is introduced by its number, in the same serif as the rest of the video.
- School of Motion - "Spice up your title design with these After Effects tips for video editors" - https://schoolofmotion.com/blog/title-design-tips-after-effects-tips-for-video-editors - no video - keep a title under about 1/3 of the frame width, build hierarchy with size first and then weight, and use a matte-reveal bar instead of a plain fade.

## Look (1920x1080, 25 fps)
- Layout: lower-left editorial lockup on a full-frame image or a plain stage.
  - Numeral: left edge x 160, cap top at y 560.
  - Title: starts at x 160, baseline y 820. Title width at most 1100 px (about 57 % of the frame; the School of Motion one-third guide is for titles over live action, so variant C uses 640 px).
  - Hairline: 2 px, 96 px long, accent colour, at y 720 between numeral and title.
  - Background image or clip: full frame, darkened with a corner scrim (black 0 -> 60 % from top-right to bottom-left, 900 px feather), never blurred.
  - The upper-right two thirds stay free for the image to breathe.
- Elements:
  1. Background: the chapter's real image or B-roll, or the plain stage if there is none.
  2. Corner scrim.
  3. Chapter numeral layer.
  4. Hairline accent rule.
  5. Title text layer.
  6. Optional subline (the question this chapter answers), one line.
- Type:
  - Numeral: editorial serif, 220 px, regular, old-style or lining figures per the kit, text-primary at 90 %. Write "2" or "02", not "PART 2" in tracked caps. Spell it "Part two" only if the host says it, and then in serif 48 px italic above the title instead of a numeral.
  - Title: editorial serif, 96 px, tracking -15, sentence case, maximum 5 words on one line or 2 lines of 3-4 words.
  - Subline: sans, 32 px regular, text-secondary, maximum 9 words.
  - No commas or full stops in the title.
- Colour roles: background image = desaturated 25 % and darkened; scrim = black; numeral and title = text-primary (light on dark image); rule = accent; subline = text-secondary.
- Depth: 2.5D allowed. Image at z 0, text group at z -300, camera 50 mm, a very slow dolly. No drop shadows on text and no glow.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut (on the host's chapter phrase, or on a breath before it). C = the spoken chapter words.

| Frame | What happens |
|---|---|
| 0 | Background image and scrim are visible. The camera is already moving: dolly z -100 over the whole card, linear, so the image slowly grows (about 100 -> 105 %). Content on frame 1. |
| 0-12 | Numeral reveals through a matte: a rectangle matte layer slides up (Position y +220 -> 0 over 16 frames), and the numeral inside it rises y +60 -> 0 over 18 frames. Whip-in, in influence 84 %. It is a slot reveal, not a fade. |
| 8 | Hairline draws: Trim Paths 0 -> 100 % over 12 frames, 0/84. |
| C | Title reveals by words on the spoken words (TextEvo): Opacity 0 -> 100 over 6 frames, Position x +32 -> 0 over 16 frames, ease in 70 / out 85. If the host says no title words (silent card), the title reveals as one line on frame 10 with Position y +30 -> 0 over 20 frames. |
| C end + 6 | Subline fades in: Opacity 0 -> 100 over 10 frames, Position y +10 -> 0. |
| hold | Hold 50-75 frames in total from frame 0 (2-3 s). Magnates holds about 3 s. |
| exit, option 1 | Fade the whole card to black over 20 frames (out influence 60), hold 4 frames of black, cut to the chapter's first shot. This is the "breath" (Magnates 2:58). |
| exit, option 2 | Cut on the host's first word of the chapter. The text group leaves first (Position y 0 -> -20, Opacity -> 0 over 8 frames, accelerating), 4 frames before the cut. |

- Easing: the slot reveal and rule use the whip-in with an 84 % landing. Title words use 70/85. Exits accelerate (out 60-70, in 0).
- Stagger: numeral, then rule +8 frames, then title on the voice, then subline. Fixed order.
- Camera: a slow constant dolly (linear) so the hold is never dead still.
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: give each chapter real imagery that belongs to it (the year's archive photo, the place, the real product). The title labels a picture; it is not the picture.
- DO: a fixed system: the same position, type and move every chapter, so the viewer learns it, with only the image and numeral changing.
- DO: hold long enough to breathe (2-3 s) and use the fade-to-black beat for big section changes (Magnates).
- DO: let the type drift in slowly through a slot or matte, never snap or bounce (Stranger Things).
- DON'T: "PART 2" in wide-tracked caps with glowing lines either side, a glow on the type, and a centred emblem kicker. This is the exact look the agency's clients rejected as "looks like Claude".
- DON'T: a gradient background with a big number in a circle or pill.
- DON'T: the same chapter card dropped in with no image at 6 places in a video, at the same length every time.
- DON'T: a chapter card at the start of a short video before any value is given (open on the A-roll).

## 3 variants (so two uses in one video never look the same)
- Variant A, "image + lower-left lockup" (above).
- Variant B, "light stage, numeral tiles" (Ali 9:47): when the host announces how many parts are coming ("three things"), show N white tiles (240 x 300, radius 14 px, soft shadow 10 % / softness 40) with serif numerals at 150 px, centred in the left two thirds, and the host panel on the right. Tiles enter left to right on the count word, each Opacity 0 -> 100 over 6 frames and Position y +30 -> 0 over 16 frames, 4 frames apart. At each later chapter, show the tile row again with the current numeral in text-primary and the others at 35 % (a "you are here").
- Variant C, "overlay title on A-roll" (section changes in fast videos): the host stays on screen. The title (64 px serif, maximum 4 words) and numeral (120 px) sit in the empty side zone with a feathered corner scrim, never over the head. They enter through the slot reveal, hold 40 frames and leave by moving down 16 px and fading over 8 frames.

## SFX
- Frame 0: a low, soft whoosh or a deep air swell rising into the cut, -22 dB.
- Numeral slot reveal: a soft low hit, -20 dB (variant A only).
- Fade to black: let the music breathe or drop out for those 24 frames; no SFX.
- Never pop sounds and never a "swoosh + ding" pair.
