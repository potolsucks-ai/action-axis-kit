---
id: step-process
name: Step-by-step process / how-to
category: story
kind: full
use_when: the host explains an ordered method where each step leads to the next. "Step one, decide what you want. Step two, focus on it. Step three, course-correct", "First you open the account, then you fund it, then you pick the funds", "Here's exactly how to file it", "The process is: clarity, focus, accountability, consistency", "Do this, then this, then this".
avoid_when: the order does not matter (list-build); the steps loop back to the start (framework-diagram, loop variant); the steps are clicks in a real app (show the real app screen recording); one step only; more than 6 steps (group them into 3-4 phases).
assets: the step names exactly as spoken (and the host's reworded version if he restates them); for steps that involve a real tool or form: a real screenshot or photo for that step's detail beat.
real_media: optional
---

## References (2-4, REAL and VERIFIED - open each link)
- Ali Abdaal - "Brutally Honest Advice About Productivity in 26 Minutes" - https://www.youtube.com/watch?v=BNRfzI6E1Es - 20:50-20:59 - the model for this recipe. Four stacked rows (Clarity, Focus, Accountability, then Consistency) sit in the left two thirds with the host panel on the right. The current step's row is filled with the accent colour and the others are white. At 20:50 the fourth row is already filled and waiting with an arrow icon and no text; "Consistency" appears in it at 20:53 when he says it. Then (20:56) he restates the steps and the labels rewrite in place ("Decide what you want", "Focus on it", "Correct course"), and the arrows become check icons. At 20:59 the last row becomes "Do it for long enough". The steps are rewritten, not replaced by a new card.
- Vox - "Why can't prices just stay the same?" - https://www.youtube.com/watch?v=NLtnm_bRzPw - 1:32-2:06 - the camera travels the process. The whole path (four arrows) exists first (1:32). The camera then zooms in to about 2 x and moves from node to node in the order narrated ($ -> $$$ -> car -> washing machine -> chart). At 2:06 it pulls back to show the complete path. Copy this for variant B.
- Ali Abdaal - "The 9-5 Trap, Explained" - https://www.youtube.com/watch?v=vghv2DLGvVg - 13:27-13:29 - numbered markers: small filled accent circles with white numerals lead each item, and the key words in each line are in accent.
- School of Motion - "10 Tiny Typography Decisions" - https://schoolofmotion.com/blog/tiny-typography-decisions-motion-graphics - no video - "match the animation to the type": a stacked layout reveals row by row.

## Look (1920x1080, 25 fps)
- Layout: vertical step rail on the left two thirds, host panel optional on the right.
  - Rail: a 2 px vertical line at x 236 from the first marker centre to the last.
  - Markers: 56 px circles centred on x 236.
  - Step rows: x 300-1240. Row height 96 px, gap 28 px. For 4 steps the block is 460 px tall, centred on y 540.
  - Optional detail line: under the current step only, 32 px sans, starting at x 300.
  - Host panel: x 1440-1800, y 300-760.
  - Empty: x 1240-1440 and the bottom band y 960-1080.
- Elements:
  1. Stage.
  2. Rail line (trim path).
  3. N marker circles: shape, number text inside.
  4. N row fills (rounded rectangles, radius 14 px, only visible as a fill on the current row).
  5. N step text layers.
  6. Optional detail text.
  7. Optional host panel.
- Type:
  - Step text: editorial serif 48 px (or sans medium 44 px, per kit), maximum 5 words.
  - Marker numeral: sans semibold 26 px, tabular.
  - Detail line: sans 32 px regular, text-secondary, maximum 10 words.
- Colour roles:
  - Current step: row fill = accent at 100 % with text in the on-accent colour (Ali 20:50), or no fill with text-primary and an accent marker (variant C).
  - Future steps: row outline 1 px at text-primary 15 %, text-primary at 35 %.
  - Done steps: marker = accent outline with a check glyph, text = text-primary.
  - Rail: text-primary at 20 %, with the done part in accent.
- Depth: 2D. Rows have a very soft shadow (8 % opacity, softness 30, distance 6) only in variant A.

## Motion (beat by beat, frames at 25 fps)
Frame 0 = the cut. S1..Sn = the onset of each step name in the audio. R = the start of a restatement, if any.

| Frame | What happens |
|---|---|
| 0 | Stage, rail, all markers and all empty row outlines are visible: the path is known from frame 1. The group is already moving: Position x +30 -> 0 over 24 frames, 0/84. |
| S1 - 2 | Row 1 becomes current. The fill grows from the left (Scale X 0 -> 100 %, anchor left, 10 frames, 0/80). Its text reveals by words (Opacity 0 -> 100 over 5 frames, Position x +20 -> 0 over 12 frames, 70/85). The marker fills accent over 6 frames. |
| S2 - 4 | Row 1 hands over: its fill shrinks back to the left (8 frames) and its marker becomes a check (numeral fades out over 4 frames, check path draws over 8 frames). The rail's accent part grows from marker 1 to marker 2 (Trim Paths, 12 frames, 50/50). Row 2 becomes current exactly as row 1 did. |
| ... | Repeat for each step, strictly in order. |
| R (restatement) | Do not build a new card. Each row's text cross-rewrites in place on its spoken word: the old words move y 0 -> -16 and fade out over 6 frames while the new words rise y +16 -> 0 and fade in over 8 frames, starting 2 frames later. Icons swap arrow -> check the same way. |
| last step + 30 minimum | Hold. |
| exit | Cut to the next scene on a sentence end. Or zoom into the current row (Scale 100 -> 200 % on that row, 18 frames, 70/70) when the next scene is that step's detail (a real screenshot). |

- Easing: fills are 0/80 (fast start, soft landing). Group entrance is the whip-in with an 84 % landing. Rail progress is 50/50 (it is a travel, not an arrival). Rewrites are 70/85.
- Stagger: only the spoken onsets. The current state changes on the step word, never before.
- Camera: CAM null, Scale 100 -> 102 %, linear. For 5-6 steps, the camera also tracks down so the current step sits at y 480-600 (Position y moves of 60-90 px per step, 14 frames, 60/60).
- No motion blur.

## Why it looks premium (and the AI-slop version to avoid)
- DO: show the whole path first, then light it step by step. The viewer always sees where they are and how much is left.
- DO: one "current" state that travels (a filled row plus a progressing rail), instead of new elements stacking up.
- DO: when the host rephrases the steps, rewrite the labels in place (Ali 20:56). It feels designed for this video, not templated.
- DO: when a step is a real action (open the app, fill the form), cut to the real screen for that step, then return to the rail.
- DON'T: a horizontal row of 4 rounded boxes with chevron arrows between them, each popping in with a scale bounce.
- DON'T: "STEP 1" in a pill above each box, or a generic icon per step.
- DON'T: all steps visible and fully lit at once, with nothing that changes on the voice.
- DON'T: a dashed connector line marching forever.

## 3 variants (so two uses in one video never look the same)
- Variant A, "lit rows" (Ali 20:50): stacked rows; the current row is filled accent.
- Variant B, "camera on the path" (Vox 1:32-2:06): the steps sit on a horizontal or curved path drawn across a 3000 px wide comp. Each step is a real object or photo with a 36 px label under it. The camera starts zoomed in at 200 % on step 1 and moves to each next step on its word (Position move over 20 frames, 70/70). After the last step it pulls back to 100 % to show the full path (30 frames, 60/84).
- Variant C, "numbered lines, no boxes" (Ali 13:27): no fills. Accent numeral circles (48 px) and serif lines of 44 px, with key words in accent. Each line reveals by words; past lines step down to text-secondary. Use it for 3-step "rules" or questions.

## SFX
- Each step becoming current: a soft UI tick, -28 dB (variant A), or a soft whoosh following the camera move, -26 dB (variant B).
- Check-mark draw on a done step: a very light pencil tick, -30 dB, only if steps are 2+ seconds apart.
- Never pop sounds.
