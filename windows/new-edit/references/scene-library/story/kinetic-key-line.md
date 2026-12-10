---
id: kinetic-key-line
name: Kinetic key line (the one sentence that matters)
category: story
kind: full
use_when: the host says the one sentence the whole section hangs on, usually a turn or a verdict. "Starting a business isn't for everyone. But everyone should know how to make money on their own terms", "The problem was never the money, it was the system", "Most people don't have an income problem, they have a spending problem", "If you remember one thing from this video, remember this", "And that's the whole trick: ...". Use it at most 2-3 times in a 15-minute video.
avoid_when: the line is just an ordinary sentence (captions or nothing); the line contains a number that is the point (big-number-counter); the line names a real thing that can be shown (show the thing instead); the host is visibly emotional on camera and the face carries the moment (stay on A-roll); more than 22 words.
assets: none (the exact transcript words with word-level times). The host's A-roll for the picture-in-picture panel.
real_media: none
---

## References (2-4, REAL and VERIFIED - open each link)
- Ali Abdaal - "The 9-5 Trap, Explained" - https://www.youtube.com/watch?v=vghv2DLGvVg - 12:57-13:03 - the model for this recipe. The host cuts to an off-white stage, his live A-roll sits in a small rounded panel on the right, and the line is set in a large serif, left-aligned, word by word on his voice ("Starting a business isn't for everyone. But everyone should at least know how to make money on their own terms."). The incoming word shows in light grey for a few frames and then darkens. Words already said step down to a muted grey, so only the current clause is at full strength. The last clause, "make money on their own terms", is in the accent colour. The first frame (12:57.6) is the stage plus the panel only, with no text yet.
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 2:21-2:23 - the key word as an overlay on the existing scene. The loop diagram drops to about 30 % opacity and one huge word, "IF" in quote marks, lands over it for about one second. It is not a new card; it is a punch on top of the current picture.
- Art of the Title - "Stranger Things" (Imaginary Forces interview) - https://www.artofthetitle.com/title/stranger-things/ - no timestamp - the type behaviour. An early "locking in" move where letters snapped into place felt too rigid and was dropped for a slower drift into place. Dan Perri's advice is quoted: the type should "move fluidly across the screen" with no jitters. The designers also say "a typeface is like an actor".
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - line breaks must follow meaning (connected ideas together, no stranded small words). Hierarchy comes from one or two of scale, weight, colour, placement or motion, never all of them. Text must not be on screen too briefly to read.

## Look (1920x1080, 25 fps)
- Layout: the text column is x 140-1240, its top line starting at y 300. It is vertically centred on the block's final height, never on the first line. The host panel is x 1440-1800, y 300-760 (360 x 460, corner radius 18 px), on the right third and vertically aligned with the text block. Everything from x 1240 to x 1440 is empty air. The bottom band, y 900-1080, stays empty.
- Elements:
  1. Stage: a flat light surface (or dark, per the client kit), plus a very faint paper grain at 4 % opacity.
  2. Host panel: the live A-roll, scaled so his head is centred in the panel, with a 1 px border in text colour at 10 % and a soft shadow (distance 12, softness 40, 12 % opacity).
  3. One text layer per sentence.
  4. Optional: one hairline rule, 2 px, 120 px long, in the accent colour, 36 px above the first line. Use it only in variant C.
- Type:
  - Editorial serif, regular weight. 72 px for lines of up to 12 words, 64 px for 13-22 words. Leading 1.12 x size. Tracking -10.
  - Maximum 26 characters per line, with breaks set by meaning (for example "Starting a business / isn't for everyone. But / everyone should at least / know how to make money / on their own terms").
  - The emphasis clause (2-5 words) is in the accent colour, set inside the same layer by character range. At most one emphasis per line set. No bold and accent together; pick one.
  - Commas and full stops are removed for clients who ban punctuation in animated text. Then each clause gets its own line, so the line break does the pause.
- Colour roles: background = stage surface; text = text-primary; already-said words = text-secondary (about 45 % contrast); incoming word = text-tertiary for its first 4 frames; emphasis clause = accent. No alert colour.
- Depth: 2D. The only shadow is on the host panel. No blur and no glow.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut from the A-roll. W1..Wn = the audio onset of each word (transcript word times snapped to the real audio onset, not Whisper word ends).

| Frame | What happens |
|---|---|
| 0 | Stage and host panel are on screen at full opacity (no empty frame). The panel is already moving: Scale 97 -> 100 % and Position y +16 -> 0 over 20 frames, out influence 0 at speed, in influence 84 %. |
| W1 - 2 | Sentence 1 starts its TextEvo by words, aligned to the transcript: each word goes Opacity 0 -> 100 over 5 frames and Position y +28 -> 0 over 10 frames (ease in 70 / out 85). The word colour goes text-tertiary -> text-primary over frames 2-8 of that word. Words reveal left to right only. |
| each new clause | The previous clause steps down from text-primary to text-secondary over 8 frames (linear), starting on the first word of the new clause. |
| emphasis words | The emphasis clause runs the same word reveal but rises from y +36. It lands already in the accent colour, with no colour flash. |
| last word + 0 | A camera null over the text column (not the panel) drifts Scale 100 -> 102.5 % from frame 0 to the end, linear. This keeps the frame alive while the line is read. |
| last word + 30 minimum | Hold. Use the larger of 30 frames or (word count x 4) frames. The School of Motion "not on screen too briefly" rule. |
| exit | Cut on the next sentence start: either a hard cut back to A-roll, or an 8-frame exit where the text column moves Position y 0 -> -24 with Opacity 100 -> 0 (out influence 70, in 0, accelerating away) while the panel scales 100 -> 112 % towards a match-cut with the full-frame A-roll. |

- Easing: the panel and the column use a whip-in (key 1 out influence 0 at speed, key 2 in influence 84 %). Words use TextEvo ease in 70 / out 85. Never linear, except the slow camera drift and the colour step-downs.
- Stagger: word times only. Never a fixed per-word delay. If two words land within 3 frames, give the second +2 frames.
- Camera: the drift above. No rotation, no 3D, no shake.
- No motion blur on the comp or any layer (TextEvo switches it on, so switch it off again).

## Why it looks premium (and the AI-slop version to avoid)
- DO: let the host's voice set the timing, word by word. The line reads like it is being said, not displayed (Ali 12:57).
- DO: dim words already said and keep only the current clause at full strength, so the eye always knows where "now" is.
- DO: give one clause the accent colour, and only one. It is the payoff (Ali's "make money on their own terms").
- DO: break lines on meaning and keep 20-26 characters per line, in a large serif with tight leading (School of Motion).
- DO: keep the host present in a panel, so it still feels like his sentence and not a slide.
- DON'T: centred white bold sans on a dark gradient with every word scaling up from 0 % (the default "AI quote card").
- DON'T: typewriter, per-letter or random/centre-out reveals, or words appearing on a fixed timer.
- DON'T: several highlights, an underline, a box and a colour change all on one line.
- DON'T: stamp the text in with a bounce or overshoot. The type drifts into place (Art of the Title, Stranger Things).

## 3 variants (so two uses in one video never look the same)
- Variant A, "read-along panel" (above): serif left, live host panel right, words dim as the line moves on.
- Variant B, "punch over the scene" (Vox 2:22): no new stage. The current full-screen graphic or B-roll drops to 30 % opacity over 6 frames, and only the 1-3 key words land over it at 160-200 px, centred on the true frame centre. They enter with Scale 92 -> 100 % and Opacity 0 -> 100 over 8 frames (in influence 84). Hold 20-30 frames, then the words leave over 6 frames and the scene returns to 100 %.
- Variant C, "full-bleed line": no host panel. The text column is x 240-1680, 84 px serif, the hairline accent rule above it, and the dark stage. The sentence builds by clause, not by word (each clause rises 40 px from the right, Position x +36 -> 0). It ends with a slow 30-frame push to 104 %. Use it for the single most important line of the video.

## SFX
- Frame 0: a very soft air whoosh (short, -24 dB under the voice), or nothing if the cut lands on a beat of the music.
- Emphasis clause first word: one soft low hit or a felt-piano note, -20 dB. Only on variant C or on the most important line of the video.
- Word reveals: no sound. Never a tick per word, and never pop sounds.
